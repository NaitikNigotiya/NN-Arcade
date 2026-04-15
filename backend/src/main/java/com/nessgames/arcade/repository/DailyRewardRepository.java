package com.nessgames.arcade.repository;

import com.nessgames.arcade.model.DailyReward;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;

public interface DailyRewardRepository extends JpaRepository<DailyReward, Long> {
    boolean existsByUserIdAndClaimedAt(Long userId, LocalDate claimedAt);
}
