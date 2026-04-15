package com.nessgames.arcade.repository;

import com.nessgames.arcade.model.UserGamePlayCount;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.List;

public interface UserGamePlayCountRepository extends JpaRepository<UserGamePlayCount, Long> {
    Optional<UserGamePlayCount> findByUserIdAndGameId(Long userId, Long gameId);
    Optional<UserGamePlayCount> findTopByUserIdOrderByPlayCountDesc(Long userId);
    List<UserGamePlayCount> findByUserIdOrderByPlayCountDesc(Long userId);
}
