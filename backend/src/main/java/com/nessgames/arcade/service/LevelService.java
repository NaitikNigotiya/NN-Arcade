package com.nessgames.arcade.service;

import com.nessgames.arcade.model.User;
import com.nessgames.arcade.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class LevelService {

    private final UserRepository userRepository;

    // Linear: level = xp / 100
    public int calculateLevel(int xp) {
        return xp / 100;
    }

    /**
     * Awards XP and checks for level-up. Returns true if leveled up.
     */
    public boolean awardXp(User user, int xpAmount) {
        int oldLevel = user.getLevel();
        user.setXp(user.getXp() + xpAmount);
        int newLevel = calculateLevel(user.getXp());
        user.setLevel(newLevel);

        if (newLevel > oldLevel) {
            // Level-up bonus: +50 coins per level gained
            int levelsGained = newLevel - oldLevel;
            user.setCoins(user.getCoins() + (levelsGained * 50));
            userRepository.save(user);
            return true;
        }

        userRepository.save(user);
        return false;
    }
}
