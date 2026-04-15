package com.nessgames.arcade.controller;

import com.nessgames.arcade.dto.UserDto;
import com.nessgames.arcade.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/user")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping("/profile")
    public ResponseEntity<UserDto.ProfileResponse> getProfile(Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        return ResponseEntity.ok(userService.getProfile(userId));
    }

    @PutMapping("/profile")
    public ResponseEntity<UserDto.ProfileResponse> updateProfile(
            Authentication auth, @RequestBody UserDto.ProfileUpdateRequest req) {
        Long userId = (Long) auth.getPrincipal();
        return ResponseEntity.ok(userService.updateProfile(userId, req));
    }

    @GetMapping("/stats")
    public ResponseEntity<UserDto.StatsResponse> getStats(Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        return ResponseEntity.ok(userService.getStats(userId));
    }

    @GetMapping("/notifications")
    public ResponseEntity<UserDto.NotificationResponse> getNotifications(Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        return ResponseEntity.ok(userService.getNotifications(userId));
    }
}
