package com.nessgames.arcade.dto;

import lombok.*;
import java.util.List;
import java.util.Map;

public class GameDto {

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class GameInfo {
        private Long id;
        private String name;
        private String description;
        private String thumbnailUrl;
        private String slug;
        private Integer unlockCost;
        private Integer unlockLevel;
        private Boolean isLocked;
        private Boolean isUnlocked;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor
    public static class SessionStartRequest {
        private Long gameId;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class SessionStartResponse {
        private Long sessionId;
        private String startTime;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor
    public static class SessionEndRequest {
        private Long sessionId;
        private Integer score;
        private Boolean won;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class SessionEndResponse {
        private Integer coinsEarned;
        private Integer totalCoins;
        private Integer xpEarned;
        private Integer totalXp;
        private Integer level;
        private Boolean leveledUp;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class LeaderboardEntry {
        private Integer rank;
        private String username;
        private String avatar;
        private Integer score;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class LeaderboardResponse {
        private List<LeaderboardEntry> entries;
        private String type;
    }
}
