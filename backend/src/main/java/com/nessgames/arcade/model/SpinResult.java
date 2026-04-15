package com.nessgames.arcade.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "spin_results")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class SpinResult {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long userId;

    @Column(nullable = false)
    private Integer reward;

    @Builder.Default
    private LocalDateTime spunAt = LocalDateTime.now();
}
