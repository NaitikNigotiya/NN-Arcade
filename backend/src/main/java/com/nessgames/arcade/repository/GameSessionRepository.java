package com.nessgames.arcade.repository;

import com.nessgames.arcade.model.GameSession;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface GameSessionRepository extends JpaRepository<GameSession, Long> {
    List<GameSession> findByUserIdOrderByStartTimeDesc(Long userId);
    List<GameSession> findTop5ByUserIdAndCompletedTrueOrderByStartTimeDesc(Long userId);
}
