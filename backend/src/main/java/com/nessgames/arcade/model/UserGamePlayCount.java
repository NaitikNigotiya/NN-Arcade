package com.nessgames.arcade.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "user_game_play_counts")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class UserGamePlayCount {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long userId;

    @Column(nullable = false)
    private Long gameId;

    @Builder.Default
    private Integer playCount = 0;
}
