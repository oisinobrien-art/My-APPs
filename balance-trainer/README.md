# Balance Trainer

A phone-on-a-balance-board workout. Set your phone down, pick a session
length, and follow the moves as they appear — up, down, dip, steady — while
the app reads the phone's tilt to show you live feedback on how well you're
matching each move.

## How it works

1. Pick a session length (5 / 10 / 15 min) and tap **Start Session**.
2. Grant motion access when prompted (required on iOS).
3. Hold still for a 2-second calibration — this becomes your "steady" baseline.
4. Follow the on-screen move as it cycles through short combos like
   `down → up → down → steady` or `dip → dip → steady`. The card glows when
   your board's current tilt matches the move on screen.
5. At the end of the timer, see the percentage of moves you matched.

No build step — plain HTML/CSS/JS. Open `index.html` directly or serve the
folder statically (see the repo's GitHub Pages workflow).

## Browser support notes

- Tilt detection uses the `deviceorientation` API. iOS 13+ requires an
  explicit permission prompt, triggered on the Start button tap.
- On devices/browsers without orientation support (e.g. desktop), the app
  still runs as a visual metronome — live feedback is just disabled.
