package com.nessgames.arcade.controller;

import com.nessgames.arcade.dto.AuthDto;
import com.nessgames.arcade.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/signup")
    public ResponseEntity<AuthDto.AuthResponse> signup(@RequestBody AuthDto.SignupRequest req) {
        return ResponseEntity.ok(authService.signup(req));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthDto.AuthResponse> login(@RequestBody AuthDto.LoginRequest req) {
        return ResponseEntity.ok(authService.login(req));
    }

    @PostMapping("/login/phone")
    public ResponseEntity<AuthDto.AuthResponse> phoneLogin(@RequestBody AuthDto.PhoneLoginRequest req) {
        return ResponseEntity.ok(authService.phoneLogin(req));
    }
}
