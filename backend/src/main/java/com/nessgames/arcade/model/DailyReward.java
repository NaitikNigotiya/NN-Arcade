package com.nessgames.arcade.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;

@Entity
@Table(name = "daily_rewards")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class DailyReward {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long userId;

    @Column(nullable = false)
    private LocalDate claimedAt;

    @Column(nullable = false)
    private Integer coins;
}
