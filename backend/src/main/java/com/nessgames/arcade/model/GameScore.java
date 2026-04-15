package com.nessgames.arcade.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "game_scores")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class GameScore {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long userId;

    @Column(nullable = false)
    private Long gameId;

    @Column(nullable = false)
    private Integer score;

    @Column(nullable = false)
    private Boolean won;

    private Integer gameDurationSec;

    @Builder.Default
    private LocalDateTime playedAt = LocalDateTime.now();
}
