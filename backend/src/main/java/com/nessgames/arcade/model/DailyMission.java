package com.nessgames.arcade.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;

@Entity
@Table(name = "daily_missions")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class DailyMission {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long userId;

    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    private MissionType missionType;

    private String description;

    @Column(name = "`target`", nullable = false)
    private Integer target;

    @Builder.Default
    private Integer progress = 0;

    @Builder.Default
    private Boolean completed = false;

    @Builder.Default
    private Boolean claimed = false;

    @Column(nullable = false)
    private Integer rewardCoins;

    @Column(name = "`date`", nullable = false)
    private LocalDate date;

    public enum MissionType {
        PLAY_GAMES,
        EARN_SCORE,
        WIN_GAMES
    }
}
