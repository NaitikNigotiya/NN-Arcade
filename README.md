# NN Arcade — Serverless Mini-Games Hub
**Stack: Plain HTML / CSS / JS (ES Modules) → Vercel | Firebase Auth + Firestore + Cloud Functions**

A high-fidelity, high-aesthetic web-based mini-games gaming platform featuring casual games, secure reward systems, daily logins, streak bonuses, real-time leaderboards, and user customize portals. 

This repository has been fully modernized into a **zero-maintenance, zero-cost, and automatically scaling serverless architecture** utilizing:
- **Vercel** for lightning-fast edge static content delivery.
- **Firebase Auth** for secure Email/Password and Google OAuth credentials.
- **Cloud Firestore** for real-time document listener synchronization.
- **Firebase Cloud Functions** for secure, server-side anti-cheat logic and transactional reward mutations.

---

## 🎮 Playable Games List

Each game in `public/js/games/` is written in standard canvas or custom ES Module format:
1.  **Snake** (`snake.js`): Control eating apples, grow body trailing lines, dodge tail and walls.
2.  **Tic Tac Toe** (`tictactoe.js`): Tactically defeat the smart AI.
3.  **Memory Cards** (`memory.js`): Flip cards, match emoji pairs.
4.  **Flappy Bird** (`flappybird.js`): Physics-based gravity-flapping obstacle dodger.
5.  **Endless Runner** (`endlessrunner.js`): Double jump over incoming obstacles at progressive speed settings.
6.  **Car Dodger** (`cardodger.js`): Steer left/right avoiding incoming traffic.
7.  **Racing Game** (`racing.js`): Speed-trial curved track keeping vehicle on roads.
8.  **Drawing Game** (`drawing.js`): Sketch speed tracing accuracy evaluator.

---

## 📁 Repository Structure

```
nn-arcade/
│
├── public/                        ← Frontend served by Vercel
│   ├── index.html                 ← Auth entry (Email/Password & Google)
│   ├── dashboard.html             ← Main hub (Missions, coins, xp, calendar claims)
│   ├── game.html                  ← Full-screen canvas context frame
│   ├── leaderboard.html           ← Pedestals podium and rankings
│   ├── profile.html               ← customizable picker and session history
│   │
│   ├── css/                       /* HSL neon dark-themed styles */
│   │   ├── base.css, components.css, dashboard.css, game.css, leaderboard.css
│   │
│   └── js/                        /* Module handlers and native scripts */
│       ├── firebase-config.js, auth.js, dashboard.js, game-runner.js, ui.js, leaderboard.js, profile.js
│       └── games/                 /* 8 Game canvas engines */
│
├── functions/                     ← Cloud Functions (Node.js 18)
│   ├── package.json               /* Functions dependency declarations */
│   └── index.js                   /* Score submissions, daily claims, resets, triggers */
│
├── firestore.rules                ← Bulletproof Firestore Security Rules
├── firestore.indexes.json         ← Composite indices for logs queries
├── firebase.json                  ← CLI configuration mapping firestore & functions
└── vercel.json                    ← Vercel Friendly URL routing maps
```

---

## ⚡ Quick Start & Verification

### 1. Local Emulator Development (Offline testing)
We have configured full **Local Emulator support** inside `public/js/firebase-config.js` and `firebase.json`. 

When running on `localhost`, the frontend automatically redirects all Auth, Firestore, and Cloud Functions triggers to your local emulator instead of production!

1.  Ensure you have the Firebase CLI:
    ```bash
    npm install -g firebase-tools
    ```
2.  Start the Local Emulator Suite from the root directory:
    ```bash
    firebase emulators:start
    ```
3.  Launch a simple web server in the `public/` directory in a separate terminal:
    ```bash
    npx http-server public
    ```
4.  Open the local address (e.g., `http://localhost:8080`) in your browser.

### 2. Vercel Cloud Deployment
1.  Push your code to a GitHub repository.
2.  Import the repository into Vercel.
3.  Set the **Root Directory** to `public/` (leave the build command empty).
4.  Copy your live Firebase credentials into the `public/js/firebase-config.js` file (Option A in settings).
5.  Deploy!
