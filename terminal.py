"""A terminal display and clock for the Linux Rattle executable. Q exits."""

import curses
import secrets
import subprocess
import sys
import time
from pathlib import Path

KEYS = {
    curses.KEY_UP: 0,
    curses.KEY_RIGHT: 1,
    curses.KEY_DOWN: 2,
    curses.KEY_LEFT: 3,
    ord("w"): 0,
    ord("d"): 1,
    ord("s"): 2,
    ord("a"): 3,
    32: 4,
    ord("p"): 4,
    ord("r"): 5,
}
LABEL = ["Space to start", "Playing", "Paused", "Game over", "Board cleared"]


def run(screen, proc):
    try:
        curses.curs_set(0)
    except curses.error:
        pass
    if curses.has_colors():
        for i, colour in enumerate(
            (
                curses.COLOR_GREEN,
                curses.COLOR_YELLOW,
                curses.COLOR_RED,
                curses.COLOR_CYAN,
            ),
            1,
        ):
            curses.init_pair(i, colour, curses.COLOR_BLACK)

    def draw(y, x, text, colour=4):
        attr = curses.color_pair(colour) if curses.has_colors() else 0
        screen.addstr(y, x, text, attr | curses.A_BOLD)

    def exchange(message):
        proc.stdin.write(message)
        proc.stdin.flush()
        reply = proc.stdout.readline()
        if not reply:
            raise RuntimeError("The game process stopped.")
        return list(map(int, reply.split()))

    state = exchange(bytes([8, secrets.randbelow(256)]))
    deadline = None
    best = 0
    while True:
        w, h, phase, delay, score, direction, food, *body = state
        best = max(score, best)
        now = time.monotonic()
        if phase != 1:
            deadline = None
        elif deadline is None:
            deadline = now + (delay + 150) / 1000
        rows, cols = screen.getmaxyx()
        screen.erase()
        if rows < h + 6 or cols < 2 * w + 4:
            if phase == 1:
                state = exchange(bytes([6]))
                continue
            if cols >= 3:
                screen.addnstr(0, 0, "Enlarge terminal or press Q", cols - 2)
        else:
            left, top = (cols - w * 2) // 2, (rows - h - 5) // 2
            draw(top, left, f"POCKET SNAKE       SCORE {score:03}   BEST {best:03}", 2)
            draw(top + 1, left, "━" * (2 * w))
            for y in range(h):
                draw(top + 2 + y, left - 1, "┃")
                draw(top + 2 + y, left + w * 2, "┃")
            if food < w * h:
                draw(top + 2 + food // w, left + 2 * (food % w), "● ", 3)
            for i, cell in enumerate(body):
                symbol = ["▲ ", "▶ ", "▼ ", "◀ "][direction] if not i else "██"
                draw(top + 2 + cell // w, left + 2 * (cell % w), symbol, 1 if i else 2)
            draw(top + 2 + h, left, "━" * (2 * w))
            draw(top + 3 + h, left, LABEL[phase], 2)
            draw(top + 4 + h, left, "Arrows/WASD  Space  R restart  Q quit")
        screen.refresh()
        screen.timeout(
            -1
            if deadline is None
            else max(0, int((deadline - time.monotonic()) * 1000))
        )
        key = screen.getch()
        if key in (ord("q"), ord("Q"), 27):
            return
        if key in KEYS:
            state = exchange(bytes([KEYS[key]]))
            if KEYS[key] >= 4:
                deadline = None
        if deadline is not None and time.monotonic() >= deadline:
            state = exchange(bytes([7]))
            deadline = time.monotonic() + state[3] / 1000


if __name__ == "__main__":
    binary = (
        Path(sys.argv[1]).resolve()
        if len(sys.argv) > 1
        else Path(__file__).parent / "build" / "snake_host"
    )
    with subprocess.Popen(
        [str(binary)], stdin=subprocess.PIPE, stdout=subprocess.PIPE
    ) as proc:
        try:
            curses.wrapper(run, proc)
        except KeyboardInterrupt:
            pass
        finally:
            proc.stdin.close()
            proc.wait(timeout=3)
