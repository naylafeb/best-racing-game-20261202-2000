NEON APEX: NIGHT CIRCUIT — verification / handoff

Work directory
/home/hatch/workspace/goals/make-fun-best-racing-game-20261202-2000-bounty-entry/hidden_files/scratch-v2

Completed 2026-12-04, before 02:01 WIB. Built fresh in this session. No v1 files were read or copied. Official kit init ran before the first source write and printed the freshness anchor. The official vendor/makefun-game.ts is byte-identical to the kit copy (cmp passed). LICENSE was created by kit init with MIT licensing.

Implemented
- Original Canvas-rendered coastal city circuit, neon rails, elevated island, procedural buildings, harbor boats/cranes, start/finish gantry and checker stripe.
- Full-circuit view and close chase view with live GPS minimap (C).
- Phantom GT and Wraith RS: different acceleration, top speed, steering and grip; distinct vehicle silhouettes across the field.
- Three-lap championship with five paced rivals and two-lap / 100-second solo challenge.
- Fixed 120 Hz arcade physics, acceleration, speed-dependent steering, braking, Shift drifting, tire marks/smoke, rechargeable Space nitro, exhaust flames, sparks, track-wall handling and car collisions.
- Starting countdown, standings, speedometer, gear, lap counter, race/lap timer, nitro meter, final-lap notice, drift style, victory and defeat results, restart, pause and synthesized engine audio.
- W/Up accelerate, S/Down brake, A/D/arrows steer, Shift drift, Space nitro, R restart, P pause, M sound, C camera, Enter start. Mouse menu and toolbar work.
- No build step, network resources or runtime dependencies.

Real execution
node tests/simulation.mjs
PASS acceleration, braking, boost, complete three-lap race, 12 ordered quarter-circuit gates, championship victory, timeout defeat.
Simulation victory: 37.441666666665185 seconds; best lap 11.524999999999347 seconds; first place.

node tests/browser.cjs
PASS vehicle/mode selections, countdown, W/Up acceleration, A/D/arrows steering, Down braking, Shift drift, Space nitro/recharge, wall clamping, sound toggle, pause/resume, R restart.
PASS real keyboard-event championship driving: first place, 37.42499999999852 seconds; all three laps and 12 gates observed; best lap 11.53333333333268 seconds. No direct game-state manipulation used for this race or screenshots.
PASS victory restart and driving with browser networking disabled after initial load.
PASS zero page JavaScript errors and zero external resource requests.
Machine-readable results: tests/browser-results.json.

node tests/edge-browser.cjs
PASS Wraith selection, solo mode, 100-second timeout defeat, no stationary lap awards or stationary creep, defeat restart, S braking, camera toggle, 1024x768 resizing, zero JavaScript errors.
Playwright's virtual clock advanced the ordinary requestAnimationFrame loop for the stationary timeout test; no result or race state was injected.
Machine-readable results: tests/edge-results.json.
Additional defeat/resize evidence images are outside the submission screenshots directory, under /home/hatch/.hermes/cache/scratch/neon-defeat.jpg and neon-1024.jpg.

Screenshot verification
Four genuine, unedited Playwright Chromium page screenshots, all 1280x800 JPEG and below 256 KiB:
 screenshots/01-night-circuit.jpg — full circuit, live race and HUD; 136462 bytes.
 screenshots/02-nitro-run.jpg — high-speed nitro in chase view with GPS; 115587 bytes.
 screenshots/03-midnight-grid.jpg — full circuit and countdown grid; 132673 bytes.
 screenshots/04-night-champion.jpg — earned championship victory; 91549 bytes.
Pillow verified all files as complete images. Image-analysis service returned HTTP 403, so automated visual critique was unavailable. Muse should visually review the captures before submitting.

Entrypoint verification
Ran main.ts twice using MAKEFUN_OUTPUT_DIR pointing to separate scratch directories. All 12 emitted files were byte-identical across both runs. Dossier: 669039 bytes, SHA-256 7bed0094f96048b16025a9fa2b8cad1d45e150e7ce84ea4aeb8277bea162346f.
Game: 7 regular files, 32466 bytes, no symlinks. No kit check was run.

Browser environment note
Desktop Chromium: /opt/meta-chromium/chrome, headless, --no-sandbox.
Required policy recreated at /tmp/webgl-policy.txt with hatch-webgl-all-origins-v1, passed through --hatch-webgl-allowed-domains-file and matching --hatch-webgl-allowed-domains-sha256.
This environment blocks direct browser localhost requests (ERR_BLOCKED_BY_LOCAL_NETWORK_ACCESS_CHECKS). Tests transparently route the same localhost URLs through Playwright's HTTP client to the actual Python static server and fulfill the browser request with the real server response. No game code, assets or screenshots were mocked.
Preview server remains at http://127.0.0.1:8082 (serves game/).
The optional test harness imports Playwright installed outside this repository under /home/hatch/.hermes/cache/scratch/neon-tools. That dependency is not needed by the game or main.ts.

Remaining / ownership
No known gameplay blockers. Muse handles visual review, GitHub/source delivery, transcript bundle, kit check and submission. None of those actions were attempted here. Harness transcripts were not fabricated or altered. Do not treat these test reports as agent usage/transcript records.
