package com.nessgames.arcade.dto;

import lombok.*;
import java.util.List;

public class RewardDto {

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class DailyRewardResponse {
        private Integer coinsAwarded;
        private Integer totalCoins;
        private Integer loginStreak;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class SpinResponse {
        private Integer reward;
        private Integer totalCoins;
        private String message;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class MissionResponse {
        private Long id;
        private String missionType;
        private String description;
        private Integer target;
        private Integer progress;
        private Boolean completed;
        private Boolean claimed;
        private Integer rewardCoins;
    }
}
