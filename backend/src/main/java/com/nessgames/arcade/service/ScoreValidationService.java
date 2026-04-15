package com.nessgames.arcade.service;

import com.nessgames.arcade.model.Game;
import com.nessgames.arcade.model.GameScore;
import com.nessgames.arcade.model.GameSession;
import com.nessgames.arcade.repository.GameScoreRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ScoreValidationService {

    private final GameScoreRepository gameScoreRepository;

    public void validate(Game game, GameSession session, int score) {
        // 1. Negative score check
        if (score < 0) {
            throw new IllegalArgumentException("NEGATIVE_SCORE: Score cannot be negative");
        }

        // 2. Max score cap
        if (score > game.getMaxPossibleScore()) {
            throw new IllegalArgumentException("SCORE_TOO_HIGH: Score exceeds maximum of " + game.getMaxPossibleScore());
        }

        // 3. Duration validation - only enforce for high scores (anti-cheat)
        // Low scores from short games are legitimate (e.g., dying immediately in Snake)
        if (session.getEndTime() != null && session.getStartTime() != null) {
            long actualDuration = Duration.between(session.getStartTime(), session.getEndTime()).getSeconds();
            int highScoreThreshold = (int) (game.getMaxPossibleScore() * 0.2);
            if (actualDuration < game.getMinGameDurationSec() && score > highScoreThreshold) {
                throw new IllegalArgumentException("DURATION_TOO_SHORT: Suspicious score for game duration");
            }
        }

        // 4. Rate limiting: max 1 score per game per 5 seconds
        LocalDateTime fiveSecAgo = LocalDateTime.now().minusSeconds(5);
        List<GameScore> recentScores = gameScoreRepository.findRecentByUserIdAndGameId(
                session.getUserId(), game.getId(), fiveSecAgo);
        if (!recentScores.isEmpty()) {
            throw new IllegalArgumentException("RATE_LIMITED: Please wait before submitting another score");
        }
    }
}
