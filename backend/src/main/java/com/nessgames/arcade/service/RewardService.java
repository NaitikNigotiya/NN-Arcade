package com.nessgames.arcade.service;

import com.nessgames.arcade.dto.RewardDto;
import com.nessgames.arcade.model.*;
import com.nessgames.arcade.repository.*;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.Random;

@Service
@RequiredArgsConstructor
public class RewardService {

    private final UserRepository userRepository;
    private final DailyRewardRepository dailyRewardRepository;
    private final SpinResultRepository spinResultRepository;

    private final Random random = new Random();

    @Transactional
    public RewardDto.DailyRewardResponse claimDailyReward(Long userId) {
        LocalDate today = LocalDate.now();
        User user = userRepository.findById(userId).orElseThrow();

        if (dailyRewardRepository.existsByUserIdAndClaimedAt(userId, today)) {
            throw new IllegalStateException("REWARD_CLAIMED");
        }

        // Update login streak
        if (user.getLastLoginDate() != null && user.getLastLoginDate().equals(today.minusDays(1))) {
            user.setLoginStreak(user.getLoginStreak() + 1);
        } else if (user.getLastLoginDate() == null || !user.getLastLoginDate().equals(today)) {
            user.setLoginStreak(1);
        }
        user.setLastLoginDate(today);

        int coinsAwarded = 50;
        user.setCoins(user.getCoins() + coinsAwarded);
        userRepository.save(user);

        dailyRewardRepository.save(DailyReward.builder()
                .userId(userId).claimedAt(today).coins(coinsAwarded).build());

        return RewardDto.DailyRewardResponse.builder()
                .coinsAwarded(coinsAwarded)
                .totalCoins(user.getCoins())
                .loginStreak(user.getLoginStreak())
                .build();
    }

    @Transactional
    public RewardDto.SpinResponse spin(Long userId) {
        LocalDate today = LocalDate.now();
        User user = userRepository.findById(userId).orElseThrow();

        if (user.getLastSpinDate() != null && user.getLastSpinDate().equals(today)) {
            throw new IllegalStateException("SPIN_USED_TODAY");
        }

        // Weighted random: 5%->100, 20%->50, 45%->10, 30%->0
        int roll = random.nextInt(100);
        int reward;
        String message;
        if (roll < 5) {
            reward = 100;
            message = "🎉 Jackpot! 100 coins!";
        } else if (roll < 25) {
            reward = 50;
            message = "🎊 Great! 50 coins!";
        } else if (roll < 70) {
            reward = 10;
            message = "👍 Nice! 10 coins!";
        } else {
            reward = 0;
            message = "😅 Better luck next time!";
        }

        user.setLastSpinDate(today);
        user.setCoins(user.getCoins() + reward);
        userRepository.save(user);

        spinResultRepository.save(SpinResult.builder()
                .userId(userId).reward(reward).build());

        return RewardDto.SpinResponse.builder()
                .reward(reward)
                .totalCoins(user.getCoins())
                .message(message)
                .build();
    }
}
