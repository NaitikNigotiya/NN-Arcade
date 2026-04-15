package com.nessgames.arcade.repository;

import com.nessgames.arcade.model.GameScore;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.time.LocalDateTime;
import java.util.List;

public interface GameScoreRepository extends JpaRepository<GameScore, Long> {
    List<GameScore> findByUserId(Long userId);

    @Query("SELECT gs FROM GameScore gs WHERE gs.gameId = :gameId ORDER BY gs.score DESC LIMIT 10")
    List<GameScore> findTop10ByGameIdOrderByScoreDesc(Long gameId);

    @Query("SELECT COUNT(gs) FROM GameScore gs WHERE gs.userId = :userId")
    long countByUserId(Long userId);

    @Query("SELECT COUNT(gs) FROM GameScore gs WHERE gs.userId = :userId AND gs.won = true")
    long countWinsByUserId(Long userId);

    @Query("SELECT MAX(gs.score) FROM GameScore gs WHERE gs.userId = :userId AND gs.gameId = :gameId")
    Integer findHighScoreByUserIdAndGameId(Long userId, Long gameId);

    @Query("SELECT gs FROM GameScore gs WHERE gs.userId = :userId AND gs.gameId = :gameId AND gs.playedAt > :since ORDER BY gs.playedAt DESC")
    List<GameScore> findRecentByUserIdAndGameId(Long userId, Long gameId, LocalDateTime since);

    @Query("SELECT SUM(gs.score) FROM GameScore gs WHERE gs.userId = :userId AND gs.playedAt >= :since")
    Integer sumScoreByUserIdSince(Long userId, LocalDateTime since);

    @Query("SELECT COUNT(gs) FROM GameScore gs WHERE gs.userId = :userId AND gs.playedAt >= :since")
    long countByUserIdSince(Long userId, LocalDateTime since);

    @Query("SELECT COUNT(gs) FROM GameScore gs WHERE gs.userId = :userId AND gs.won = true AND gs.playedAt >= :since")
    long countWinsByUserIdSince(Long userId, LocalDateTime since);
}
