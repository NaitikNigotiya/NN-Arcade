package com.nessgames.arcade.service;

import com.nessgames.arcade.dto.GameDto;
import com.nessgames.arcade.model.GameScore;
import com.nessgames.arcade.model.User;
import com.nessgames.arcade.repository.GameScoreRepository;
import com.nessgames.arcade.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.atomic.AtomicInteger;

@Service
@RequiredArgsConstructor
public class LeaderboardService {

    private final UserRepository userRepository;
    private final GameScoreRepository gameScoreRepository;

    public GameDto.LeaderboardResponse getGlobalLeaderboard() {
        List<User> topUsers = userRepository.findTop10ByOrderByCoinsDesc();
        AtomicInteger rank = new AtomicInteger(1);

        List<GameDto.LeaderboardEntry> entries = topUsers.stream().map(user ->
            GameDto.LeaderboardEntry.builder()
                    .rank(rank.getAndIncrement())
                    .username(user.getUsername())
                    .avatar(user.getAvatar())
                    .score(user.getCoins())
                    .build()
        ).toList();

        return GameDto.LeaderboardResponse.builder()
                .entries(entries)
                .type("global")
                .build();
    }

    public GameDto.LeaderboardResponse getGameLeaderboard(Long gameId) {
        List<GameScore> topScores = gameScoreRepository.findTop10ByGameIdOrderByScoreDesc(gameId);
        AtomicInteger rank = new AtomicInteger(1);

        List<GameDto.LeaderboardEntry> entries = new ArrayList<>();
        for (GameScore gs : topScores) {
            User user = userRepository.findById(gs.getUserId()).orElse(null);
            if (user != null) {
                entries.add(GameDto.LeaderboardEntry.builder()
                        .rank(rank.getAndIncrement())
                        .username(user.getUsername())
                        .avatar(user.getAvatar())
                        .score(gs.getScore())
                        .build());
            }
        }

        return GameDto.LeaderboardResponse.builder()
                .entries(entries)
                .type("game")
                .build();
    }
}
