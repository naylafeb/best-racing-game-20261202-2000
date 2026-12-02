# Neon Apex Circuit

An original offline top-down night racer for the make.fun best-racing-game bounty. Drive the neon loop, manage speed through the corners, and cross the illuminated start/finish stripe three times.

## Run locally

```sh
node serve.ts
# open http://localhost:8080/game/
```

Controls: W/A/S/D or arrow keys; Space or click starts the race. The game is static, has no network requests, and supports deterministic `?shot=start`, `?shot=play`, and `?shot=end` renders for the included screenshots.
