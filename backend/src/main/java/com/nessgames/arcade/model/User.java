package com.nessgames.arcade.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "app_users")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false, length = 30)
    private String username;

    @Column(unique = true)
    private String email;

    private String passwordHash;

    @Column(unique = true)
    private String phone;

    @Builder.Default
    private String avatar = "avatar_01";

    @Builder.Default
    private Integer coins = 0;

    @Builder.Default
    private Integer xp = 0;

    @Builder.Default
    @Column(name = "`level`")
    private Integer level = 0;

    private LocalDate lastLoginDate;
    private LocalDate lastSpinDate;

    @Builder.Default
    private Integer loginStreak = 0;

    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();
}
