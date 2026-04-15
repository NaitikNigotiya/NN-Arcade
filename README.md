# NessGames Arcade Hub

A full-stack mini-games arcade platform with 3 playable games, user accounts, leaderboards, and reward systems.

## 🎮 Features

- **3 Playable Games**: Tic Tac Toe, Snake, Memory Cards
- **6 Locked Games**: Unlock with coins or leveling up
- **JWT Authentication**: Email/password + simulated phone OTP
- **Reward System**: Daily login bonus, spin wheel, daily missions
- **Leaderboards**: Global (coins) + per-game (high scores)
- **Anti-Cheat**: Score caps, time validation, rate limiting
- **XP & Levels**: Linear progression with level-up bonuses
- **Profile System**: Avatar selection, stats tracking, favorite game

## 🚀 How to Run

### Prerequisites
- **Java 17+** (JDK)
- No database setup needed (uses H2 in-memory)

### Steps

1. **Navigate to the backend directory:**
   ```bash
   cd backend
   ```

2. **Run with Maven Wrapper:**
   ```bash
   # On Windows:
   mvnw.cmd spring-boot:run

   # On Mac/Linux:
   ./mvnw spring-boot:run
   ```

   Or if you have Maven installed:
   ```bash
   mvn spring-boot:run
   ```

3. **Open in browser:**
   ```
   http://localhost:8080
   ```

4. **Create an account** and start playing!

## 📁 Project Structure

```
nessgames/
├── backend/
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/nessgames/arcade/
│       │   ├── ArcadeApplication.java
│       │   ├── config/          # Security, CORS, data seeder
│       │   ├── controller/      # REST API endpoints
│       │   ├── dto/             # Request/response objects
│       │   ├── model/           # JPA entities
│       │   ├── repository/      # Data access
│       │   ├── security/        # JWT auth filter
│       │   └── service/         # Business logic
│       └── resources/
│           ├── application.properties
│           └── static/          # Frontend SPA
│               ├── index.html
│               ├── css/
│               └── js/
│                   ├── app.js       # SPA Router
│                   ├── api.js       # API client
│                   ├── pages/       # Page modules
│                   └── games/       # Game modules
```

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Register account |
| POST | `/api/auth/login` | Email/password login |
| POST | `/api/auth/login/phone` | Phone OTP login |
| GET | `/api/games` | List all games |
| POST | `/api/games/unlock/{id}` | Unlock a game |
| POST | `/api/games/session/start` | Start game session |
| POST | `/api/games/session/end` | End session + submit score |
| GET | `/api/leaderboard/global` | Global top 10 |
| GET | `/api/leaderboard/{gameId}` | Per-game top 10 |
| GET | `/api/user/profile` | User profile |
| PUT | `/api/user/profile` | Update profile |
| GET | `/api/user/stats` | User statistics |
| GET | `/api/user/notifications` | Notification flags |
| POST | `/api/rewards/daily` | Claim daily bonus |
| POST | `/api/rewards/spin` | Spin wheel |
| GET | `/api/rewards/missions` | Today's missions |

## 🎯 Game Rules

- **Tic Tac Toe**: Beat the AI, earn up to 100 points
- **Snake**: Eat food, avoid walls/yourself, 10 points per food
- **Memory Cards**: Match all pairs, score based on speed & moves

## 💰 Economy

- Win: +20 coins, +30 XP
- Lose: +5 coins, +10 XP
- Daily login: +50 coins
- Level up: +50 coin bonus
- Missions: 75-150 coins
- Spin wheel: 0-100 coins
