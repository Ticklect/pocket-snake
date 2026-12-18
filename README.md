[![Pocket Snake — press start to play in your browser](docs/pocket-snake.svg)](https://pocket-snake.leonlawrence304.chatgpt.site/)

<p align="center">
  <strong><a href="https://pocket-snake.leonlawrence304.chatgpt.site/">Play in your browser</a></strong>
  &nbsp; · &nbsp; <a href="https://github.com/Ticklect/pocket-snake/archive/refs/heads/main.zip">Download ZIP</a>
  &nbsp; · &nbsp; <a href="src/game.rt">Read the game code</a>
</p>

**Pocket Snake** is a pixel-art handheld that fits in a single 84 KB HTML file. You start 13 squares long on a 20 × 15 board. Eat **287 apples** to fill it. The first 18 speed you up.

**Play offline** by unzipping the download and opening [`Pocket-Snake.html`](Pocket-Snake.html) in your browser. The game includes its own art, sound and engine. Your best score and sound preference stay on your device when browser storage is available.

## Controls

| Action | Keyboard | Touch |
| --- | --- | --- |
| Turn | Arrow keys or WASD | Swipe or use the D-pad |
| Start, pause, resume or replay | Space | Tap the screen or the red button |
| Restart | R | Tap Reset |
| Toggle sound | M | Tap the sound button |

**Tight corner?** Queue two turns in quick succession. You can enter the square your tail leaves on the same move.

## How it works

The browser and Linux terminal share the [same rules](src/game.rt), written in [Rattle](https://github.com/anthropics/rattle)’s Rust dialect. A small [Rattle module](src/pace.rt) sets the pace, from 175 ms per move down to 85 ms.

The [build script](build.py) removes the dialect markers and speed contract from temporary copies, then uses `rustc` to compile the terminal engine and WebAssembly. Binaryen turns that WebAssembly into a JavaScript fallback. The [browser code](web/) draws the scenery, handles input and plays the sound effects.

## Build and test

On Linux, install Python 3, Rust via rustup, and Node.js with npm. The game itself needs only a browser.

```sh
git clone https://github.com/Ticklect/pocket-snake.git
cd pocket-snake
rustup target add wasm32-unknown-unknown
npm ci
npm run build
```

Open `build/Pocket-Snake.html` to play your build. The copy at the repository root matches the hosted game.

```sh
npx playwright install chromium
npm test
```

The [tests](tests/) check collisions, the last two apples and food placement across all 65,536 seeds. They compare 20,000 game states across the three engines and exercise keyboard and touch controls in Chromium. To use an existing Chromium installation, set `CHROME` to its absolute path and skip the browser download.

<details>
<summary><strong>Play in a Linux terminal</strong></summary>

With Python 3 and `rustc` installed, run these commands from the project directory.

```sh
python3 build.py --host-only
python3 terminal.py
```

Use the arrow keys or WASD to steer, Space to pause or resume, R to restart and Q to quit.

</details>

<details>
<summary><strong>Experimental native Rattle build</strong></summary>

The native Rattle target and AnTT proof check remain untested. The portable build above uses Rust and skips proof checking.

Follow the [Rattle compiler setup](https://github.com/anthropics/rattle/blob/3237c1496bb7566637d2bacf51c67d8c984d4e56/rattle/README.md) on x86-64 Linux. Copy `BUILD.bazel`, `src/`, `proofs/` and `terminal.py` into `rattle/examples/pocket_snake/` in that checkout. Run these commands from its `rattle/` directory.

```sh
bazel build //examples/pocket_snake:pocket_snake
python3 examples/pocket_snake/terminal.py bazel-bin/examples/pocket_snake/pocket_snake
```

The default target requests proof checking. The `pocket_snake_dev` target skips it.

</details>
