package com.nessgames.arcade.service;

import com.nessgames.arcade.dto.AuthDto;
import com.nessgames.arcade.model.User;
import com.nessgames.arcade.repository.UserRepository;
import com.nessgames.arcade.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public AuthDto.AuthResponse signup(AuthDto.SignupRequest req) {
        if (userRepository.existsByEmail(req.getEmail())) {
            throw new IllegalStateException("DUPLICATE_EMAIL");
        }
        if (userRepository.existsByUsername(req.getUsername())) {
            throw new IllegalStateException("DUPLICATE_USERNAME");
        }

        User user = User.builder()
                .username(req.getUsername())
                .email(req.getEmail())
                .passwordHash(passwordEncoder.encode(req.getPassword()))
                .phone(req.getPhone())
                .build();

        user = userRepository.save(user);
        String token = jwtUtil.generateToken(user.getId(), user.getUsername());
        return AuthDto.AuthResponse.builder()
                .token(token).username(user.getUsername()).userId(user.getId()).build();
    }

    public AuthDto.AuthResponse login(AuthDto.LoginRequest req) {
        User user = userRepository.findByEmail(req.getEmail())
                .orElseThrow(() -> new IllegalArgumentException("INVALID_CREDENTIALS"));

        if (!passwordEncoder.matches(req.getPassword(), user.getPasswordHash())) {
            throw new IllegalArgumentException("INVALID_CREDENTIALS");
        }

        String token = jwtUtil.generateToken(user.getId(), user.getUsername());
        return AuthDto.AuthResponse.builder()
                .token(token).username(user.getUsername()).userId(user.getId()).build();
    }

    public AuthDto.AuthResponse phoneLogin(AuthDto.PhoneLoginRequest req) {
        // Simulated OTP: any 6-digit code is accepted
        if (req.getOtp() == null || req.getOtp().length() != 6) {
            throw new IllegalArgumentException("INVALID_OTP");
        }

        User user = userRepository.findByPhone(req.getPhone())
                .orElseThrow(() -> new IllegalArgumentException("PHONE_NOT_FOUND"));

        String token = jwtUtil.generateToken(user.getId(), user.getUsername());
        return AuthDto.AuthResponse.builder()
                .token(token).username(user.getUsername()).userId(user.getId()).build();
    }
}
