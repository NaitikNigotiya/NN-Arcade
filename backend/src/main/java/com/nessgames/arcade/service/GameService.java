package com.nessgames.arcade.service;

import com.nessgames.arcade.dto.GameDto;
import com.nessgames.arcade.model.*;
import com.nessgames.arcade.repository.*;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class GameService {

    private final GameRepository gameRepository;
    private final GameSessionRepository gameSessionRepository;
    private final GameScoreRepository gameScoreRepository;
    private final UserGameUnlockRepository unlockRepository;
    private final UserGamePlayCountRepository playCountRepository;
    private final UserRepository userRepository;
    private final ScoreValidationService scoreValidationService;
    private final LevelService levelService;
    private final MissionService missionService;

    public List<GameDto.GameInfo> getAllGames(Long userId) {
        User user = userRepository.findById(userId).orElseThrow();
        List<Game> games = gameRepository.findAll();
        List<UserGameUnlock> unlocks = unlockRepository.findByUserId(userId);

        return games.stream().map(game -> {
            boolean unlocked = !game.getIsLocked()
                    || unlocks.stream().anyMatch(u -> u.getGameId().equals(game.getId()))
                    || user.getLevel() >= game.getUnlockLevel();

            return GameDto.GameInfo.builder()
                    .id(game.getId())
                    .name(game.getName())
                    .description(game.getDescription())
                    .thumbnailUrl(game.getThumbnailUrl())
                    .slug(game.getSlug())
                    .unlockCost(game.getUnlockCost())
                    .unlockLevel(game.getUnlockLevel())
                    .isLocked(game.getIsLocked())
                    .isUnlocked(unlocked)
                    .build();
        }).collect(Collectors.toList());
    }

    @Transactional
    public void unlockGame(Long userId, Long gameId) {
        if (unlockRepository.existsByUserIdAndGameId(userId, gameId)) {
            throw new IllegalStateException("ALREADY_UNLOCKED");
        }

        Game game = gameRepository.findById(gameId).orElseThrow(() -> new IllegalArgumentException("GAME_NOT_FOUND"));
        User user = userRepository.findById(userId).orElseThrow();

        if (user.getCoins() < game.getUnlockCost()) {
            throw new IllegalStateException("INSUFFICIENT_COINS");
        }

        user.setCoins(user.getCoins() - game.getUnlockCost());
        userRepository.save(user);

        unlockRepository.save(UserGameUnlock.builder()
                .userId(userId).gameId(gameId).build());
    }

    public GameDto.SessionStartResponse startSession(Long userId, Long gameId) {
        Game game = gameRepository.findById(gameId)
                .orElseThrow(() -> new IllegalArgumentException("GAME_NOT_FOUND"));

        // Check unlock status
        User user = userRepository.findById(userId).orElseThrow();
        boolean unlocked = !game.getIsLocked()
                || unlockRepository.existsByUserIdAndGameId(userId, gameId)
                || user.getLevel() >= game.getUnlockLevel();

        if (!unlocked) {
            throw new IllegalStateException("GAME_LOCKED");
        }

        GameSession session = GameSession.builder()
                .userId(userId)
                .gameId(gameId)
                .startTime(LocalDateTime.now())
                .build();

        session = gameSessionRepository.save(session);

        return GameDto.SessionStartResponse.builder()
                .sessionId(session.getId())
                .startTime(session.getStartTime().toString())
                .build();
    }

    @Transactional
    public GameDto.SessionEndResponse endSession(Long userId, GameDto.SessionEndRequest req) {
        GameSession session = gameSessionRepository.findById(req.getSessionId())
                .orElseThrow(() -> new IllegalArgumentException("SESSION_NOT_FOUND"));

        if (!session.getUserId().equals(userId)) {
            throw new IllegalArgumentException("SESSION_MISMATCH");
        }
        if (session.getCompleted()) {
            throw new IllegalStateException("SESSION_ALREADY_COMPLETED");
        }

        Game game = gameRepository.findById(session.getGameId()).orElseThrow();
        User user = userRepository.findById(userId).orElseThrow();

        // Complete session
        session.setEndTime(LocalDateTime.now());
        session.setScore(req.getScore());
        session.setWon(req.getWon());
        session.setDurationSec((int) Duration.between(session.getStartTime(), session.getEndTime()).getSeconds());
        session.setCompleted(true);

        // Validate score
        scoreValidationService.validate(game, session, req.getScore());

        gameSessionRepository.save(session);

        // Save score
        GameScore score = GameScore.builder()
                .userId(userId)
                .gameId(game.getId())
                .score(req.getScore())
                .won(req.getWon())
                .gameDurationSec(session.getDurationSec())
                .build();
        gameScoreRepository.save(score);

        // Award coins
        int coinsEarned = Boolean.TRUE.equals(req.getWon()) ? 20 : 5;
        user.setCoins(user.getCoins() + coinsEarned);

        // Award XP
        int xpEarned = Boolean.TRUE.equals(req.getWon()) ? 30 : 10;
        boolean leveledUp = levelService.awardXp(user, xpEarned);

        // Update play count
        UserGamePlayCount playCount = playCountRepository.findByUserIdAndGameId(userId, game.getId())
                .orElse(UserGamePlayCount.builder().userId(userId).gameId(game.getId()).playCount(0).build());
        playCount.setPlayCount(playCount.getPlayCount() + 1);
        playCountRepository.save(playCount);

        // Check missions
        missionService.checkProgress(userId);

        return GameDto.SessionEndResponse.builder()
                .coinsEarned(coinsEarned)
                .totalCoins(user.getCoins())
                .xpEarned(xpEarned)
                .totalXp(user.getXp())
                .level(user.getLevel())
                .leveledUp(leveledUp)
                .build();
    }
}
