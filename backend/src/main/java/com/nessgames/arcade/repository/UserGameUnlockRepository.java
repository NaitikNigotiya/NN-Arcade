package com.nessgames.arcade.repository;

import com.nessgames.arcade.model.UserGameUnlock;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface UserGameUnlockRepository extends JpaRepository<UserGameUnlock, Long> {
    boolean existsByUserIdAndGameId(Long userId, Long gameId);
    List<UserGameUnlock> findByUserId(Long userId);
}
