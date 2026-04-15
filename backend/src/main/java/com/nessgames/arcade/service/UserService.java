package com.nessgames.arcade.service;

import com.nessgames.arcade.dto.UserDto;
import com.nessgames.arcade.model.*;
import com.nessgames.arcade.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final GameScoreRepository gameScoreRepository;
    private final GameRepository gameRepository;
    private final UserGamePlayCountRepository playCountRepository;
    private final DailyRewardRepository dailyRewardRepository;
    private final DailyMissionRepository missionRepository;

    public UserDto.ProfileResponse getProfile(Long userId) {
        User user = userRepository.findById(userId).orElseThrow();
        return UserDto.ProfileResponse.builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .avatar(user.getAvatar())
                .coins(user.getCoins())
                .xp(user.getXp())
                .level(user.getLevel())
                .loginStreak(user.getLoginStreak())
                .createdAt(user.getCreatedAt().toString())
                .build();
    }

    public UserDto.ProfileResponse updateProfile(Long userId, UserDto.ProfileUpdateRequest req) {
        User user = userRepository.findById(userId).orElseThrow();

        if (req.getUsername() != null && !req.getUsername().equals(user.getUsername())) {
            if (userRepository.existsByUsername(req.getUsername())) {
                throw new IllegalStateException("DUPLICATE_USERNAME");
            }
            user.setUsername(req.getUsername());
        }
        if (req.getAvatar() != null) {
            user.setAvatar(req.getAvatar());
        }

        userRepository.save(user);
        return getProfile(userId);
    }

    public UserDto.StatsResponse getStats(Long userId) {
        long totalGames = gameScoreRepository.countByUserId(userId);
        long totalWins = gameScoreRepository.countWinsByUserId(userId);
        User user = userRepository.findById(userId).orElseThrow();

        // High scores per game
        Map<String, Integer> highScores = new HashMap<>();
        List<Game> games = gameRepository.findAll();
        for (Game game : games) {
            Integer highScore = gameScoreRepository.findHighScoreByUserIdAndGameId(userId, game.getId());
            if (highScore != null) {
                highScores.put(game.getName(), highScore);
            }
        }

        // Favorite game
        String favoriteGame = null;
        Optional<UserGamePlayCount> topPlayed = playCountRepository.findTopByUserIdOrderByPlayCountDesc(userId);
        if (topPlayed.isPresent()) {
            Optional<Game> game = gameRepository.findById(topPlayed.get().getGameId());
            favoriteGame = game.map(Game::getName).orElse(null);
        }

        return UserDto.StatsResponse.builder()
                .totalGamesPlayed(totalGames)
                .totalWins(totalWins)
                .totalCoinsEarned(user.getCoins())
                .favoriteGame(favoriteGame)
                .highScores(highScores)
                .build();
    }

    public UserDto.NotificationResponse getNotifications(Long userId) {
        User user = userRepository.findById(userId).orElseThrow();
        LocalDate today = LocalDate.now();

        boolean dailyRewardAvailable = !dailyRewardRepository.existsByUserIdAndClaimedAt(userId, today);
        boolean spinAvailable = user.getLastSpinDate() == null || !user.getLastSpinDate().equals(today);

        List<String> missionsCompleted = new ArrayList<>();
        List<DailyMission> missions = missionRepository.findByUserIdAndDate(userId, today);
        for (DailyMission m : missions) {
            if (m.getCompleted()) {
                missionsCompleted.add(m.getMissionType().name());
            }
        }

        return UserDto.NotificationResponse.builder()
                .dailyRewardAvailable(dailyRewardAvailable)
                .spinAvailable(spinAvailable)
                .missionsCompleted(missionsCompleted)
                .build();
    }
}
