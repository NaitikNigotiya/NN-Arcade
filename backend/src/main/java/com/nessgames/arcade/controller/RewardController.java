package com.nessgames.arcade.controller;

import com.nessgames.arcade.dto.RewardDto;
import com.nessgames.arcade.service.MissionService;
import com.nessgames.arcade.service.RewardService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/rewards")
@RequiredArgsConstructor
public class RewardController {

    private final RewardService rewardService;
    private final MissionService missionService;

    @PostMapping("/daily")
    public ResponseEntity<RewardDto.DailyRewardResponse> claimDaily(Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        return ResponseEntity.ok(rewardService.claimDailyReward(userId));
    }

    @PostMapping("/spin")
    public ResponseEntity<RewardDto.SpinResponse> spin(Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        return ResponseEntity.ok(rewardService.spin(userId));
    }

    @GetMapping("/missions")
    public ResponseEntity<List<RewardDto.MissionResponse>> getMissions(Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        return ResponseEntity.ok(missionService.getTodaysMissions(userId));
    }
}
