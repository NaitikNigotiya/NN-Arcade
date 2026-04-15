package com.nessgames.arcade.dto;

import lombok.*;
import java.util.List;
import java.util.Map;

public class UserDto {

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class ProfileResponse {
        private Long id;
        private String username;
        private String email;
        private String avatar;
        private Integer coins;
        private Integer xp;
        private Integer level;
        private Integer loginStreak;
        private String createdAt;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor
    public static class ProfileUpdateRequest {
        private String username;
        private String avatar;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class StatsResponse {
        private Long totalGamesPlayed;
        private Long totalWins;
        private Integer totalCoinsEarned;
        private String favoriteGame;
        private Map<String, Integer> highScores;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class NotificationResponse {
        private Boolean dailyRewardAvailable;
        private Boolean spinAvailable;
        private List<String> missionsCompleted;
    }
}
