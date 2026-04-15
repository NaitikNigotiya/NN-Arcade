package com.nessgames.arcade.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "games")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Game {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String name;

    private String description;
    private String thumbnailUrl;

    @Builder.Default
    private Integer unlockCost = 0;

    @Builder.Default
    private Integer unlockLevel = 0;

    @Builder.Default
    private Boolean isLocked = false;

    @Builder.Default
    private Integer maxPossibleScore = 10000;

    @Builder.Default
    private Integer minGameDurationSec = 5;

    @Column(nullable = false)
    private String slug;
}
