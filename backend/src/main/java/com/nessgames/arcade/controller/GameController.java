package com.nessgames.arcade.controller;

import com.nessgames.arcade.dto.GameDto;
import com.nessgames.arcade.service.GameService;
import com.nessgames.arcade.service.LeaderboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class GameController {

    private final GameService gameService;
    private final LeaderboardService leaderboardService;

    @GetMapping("/games")
    public ResponseEntity<List<GameDto.GameInfo>> getGames(Authentication auth) {
        Long userId = (Long) auth.getPrincipal();
        return ResponseEntity.ok(gameService.getAllGames(userId));
    }

    @PostMapping("/games/unlock/{gameId}")
    public ResponseEntity<String> unlockGame(Authentication auth, @PathVariable Long gameId) {
        Long userId = (Long) auth.getPrincipal();
        gameService.unlockGame(userId, gameId);
        return ResponseEntity.ok("Game unlocked");
    }

    @PostMapping("/games/session/start")
    public ResponseEntity<GameDto.SessionStartResponse> startSession(
            Authentication auth, @RequestBody GameDto.SessionStartRequest req) {
        Long userId = (Long) auth.getPrincipal();
        return ResponseEntity.ok(gameService.startSession(userId, req.getGameId()));
    }

    @PostMapping("/games/session/end")
    public ResponseEntity<GameDto.SessionEndResponse> endSession(
            Authentication auth, @RequestBody GameDto.SessionEndRequest req) {
        Long userId = (Long) auth.getPrincipal();
        return ResponseEntity.ok(gameService.endSession(userId, req));
    }

    @GetMapping("/leaderboard/global")
    public ResponseEntity<GameDto.LeaderboardResponse> globalLeaderboard() {
        return ResponseEntity.ok(leaderboardService.getGlobalLeaderboard());
    }

    @GetMapping("/leaderboard/{gameId}")
    public ResponseEntity<GameDto.LeaderboardResponse> gameLeaderboard(@PathVariable Long gameId) {
        return ResponseEntity.ok(leaderboardService.getGameLeaderboard(gameId));
    }
}
