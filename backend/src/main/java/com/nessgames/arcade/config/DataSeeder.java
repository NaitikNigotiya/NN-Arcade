package com.nessgames.arcade.config;

import com.nessgames.arcade.model.Game;
import com.nessgames.arcade.repository.GameRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final GameRepository gameRepository;

    @Override
    public void run(String... args) {
        if (gameRepository.count() > 0) return;

        List<Game> games = List.of(
            Game.builder().name("Tic Tac Toe").slug("tic-tac-toe")
                .description("Classic 3x3 strategy game. Beat the AI!")
                .thumbnailUrl("/games/tictactoe.png")
                .isLocked(false).unlockCost(0).unlockLevel(0)
                .maxPossibleScore(100).minGameDurationSec(5).build(),

            Game.builder().name("Snake").slug("snake")
                .description("Guide the snake, eat food, grow longer!")
                .thumbnailUrl("/games/snake.png")
                .isLocked(false).unlockCost(0).unlockLevel(0)
                .maxPossibleScore(5000).minGameDurationSec(10).build(),

            Game.builder().name("Memory Cards").slug("memory-cards")
                .description("Flip and match pairs before time runs out!")
                .thumbnailUrl("/games/memory.png")
                .isLocked(false).unlockCost(0).unlockLevel(0)
                .maxPossibleScore(10000).minGameDurationSec(15).build(),

            Game.builder().name("Flappy Bird").slug("flappy-bird")
                .description("Tap to fly through the pipes!")
                .thumbnailUrl("/games/flappy.png")
                .isLocked(true).unlockCost(200).unlockLevel(3)
                .maxPossibleScore(999).minGameDurationSec(5).build(),

            Game.builder().name("Endless Runner").slug("endless-runner")
                .description("Run, jump, and dodge obstacles!")
                .thumbnailUrl("/games/runner.png")
                .isLocked(true).unlockCost(300).unlockLevel(5)
                .maxPossibleScore(50000).minGameDurationSec(10).build(),

            Game.builder().name("Car Dodger").slug("car-dodger")
                .description("Dodge traffic in this fast-paced driving game!")
                .thumbnailUrl("/games/car.png")
                .isLocked(true).unlockCost(250).unlockLevel(4)
                .maxPossibleScore(10000).minGameDurationSec(8).build(),

            Game.builder().name("Snake & Ladder").slug("snake-ladder")
                .description("Classic board game with a digital twist!")
                .thumbnailUrl("/games/snakeladder.png")
                .isLocked(true).unlockCost(150).unlockLevel(2)
                .maxPossibleScore(100).minGameDurationSec(30).build(),

            Game.builder().name("Racing Game").slug("racing")
                .description("Race against time on challenging tracks!")
                .thumbnailUrl("/games/racing.png")
                .isLocked(true).unlockCost(400).unlockLevel(7)
                .maxPossibleScore(20000).minGameDurationSec(15).build(),

            Game.builder().name("Drawing Game").slug("drawing")
                .description("Trace patterns and score points for accuracy!")
                .thumbnailUrl("/games/drawing.png")
                .isLocked(true).unlockCost(350).unlockLevel(6)
                .maxPossibleScore(10000).minGameDurationSec(20).build()
        );

        gameRepository.saveAll(games);
    }
}
