package com.nessgames.arcade.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "user_game_unlocks")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class UserGameUnlock {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long userId;

    @Column(nullable = false)
    private Long gameId;

    @Builder.Default
    private LocalDateTime unlockedAt = LocalDateTime.now();
}
