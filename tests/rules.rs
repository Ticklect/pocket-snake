// Run on the shared bodies with debug overflow and bounds checks enabled.
#[path = "../build/game.rs"]
mod game;
#[path = "../build/pace.rs"]
mod pace;
use game::*;
fn running() -> Game {
    let mut g = Game::new(17);
    g.input(START);
    g
}
#[test]
fn initial_and_pause_states_freeze_time() {
    let mut g = Game::new(0);
    let mut pos = g.body;
    for _ in 0..8 {
        g.tick();
    }
    assert_eq!((g.phase, g.body), (READY, pos));
    g.input(START);
    g.tick();
    pos = g.body;
    g.input(START);
    g.input(0);
    g.tick();
    assert_eq!((g.phase, g.body), (PAUSED, pos));
    g.input(START);
    g.tick();
    assert_eq!(g.body[0], pos[0] + 1);
    g.input(BLUR);
    g.input(BLUR);
    assert_eq!(g.phase, PAUSED);
}
#[test]
fn input_queue_accepts_two_corners_and_rejects_reversals() {
    let mut g = running();
    g.input(3);
    g.tick();
    assert_eq!(g.dir, 1);
    g.input(0);
    g.input(2);
    g.input(3);
    g.input(2);
    g.tick();
    assert_eq!(g.dir, 0);
    g.tick();
    assert_eq!(g.dir, 3);
    g.tick();
    assert_eq!(g.dir, 3);
    assert_eq!(g.phase, PLAYING);
}
#[test]
fn each_wall_is_solid() {
    for (head, dir) in [(5, 0), (39, 1), (281, 2), (40, 3)] {
        let mut g = running();
        g.dir = dir;
        g.body[0] = head;
        g.tick();
        assert_eq!((g.phase, g.body[0]), (LOST, head));
        g.input(START);
        assert_eq!((g.phase, g.score(), g.len), (PLAYING, 0, INITIAL));
    }
}
#[test]
fn collision_with_middle_stops_the_run() {
    let mut g = running();
    g.input(0);
    g.tick();
    g.input(3);
    g.tick();
    g.input(2);
    g.tick();
    assert_eq!(g.phase, LOST);
    let pos = g.body;
    g.tick();
    g.input(0);
    g.tick();
    assert_eq!((g.phase, g.body), (LOST, pos));
    g.input(RESTART);
    assert_eq!(g.body, Game::new(1).body);
}
#[test]
fn moving_into_the_departing_tail_is_legal() {
    let mut g = running();
    // A loop of 14 adjacent cells, head immediately below its tail.
    g.body[..14].copy_from_slice(&[61, 62, 63, 64, 65, 66, 67, 47, 46, 45, 44, 43, 42, 41]);
    g.len = 14;
    g.dir = 3;
    g.input(0);
    g.tick();
    assert_eq!((g.phase, g.body[0], g.len), (PLAYING, 41, 14));
}
#[test]
fn food_avoids_the_body_for_all_seeds() {
    for seed in 0..65536 {
        let mut g = Game::new(seed);
        g.input(START);
        let tail = g.body[INITIAL - 1];
        for _ in 0..4 {
            g.tick()
        }
        assert_eq!((g.score(), g.len, g.delay()), (1, INITIAL + 1, 170));
        assert!(g.food < CELLS && !g.body[..g.len].contains(&g.food));
        assert_ne!(tail, g.body[g.len - 1]);
        assert_eq!(g.body[g.len - 1], 105);
    }
}
#[test]
fn final_two_apples_fill_board_and_stop() {
    let mut g = running();
    // Serpentine path through the whole board, with the last two cells free.
    let cells = (0..HEIGHT)
        .flat_map(|y| {
            (0..WIDTH).map(move |x| y * WIDTH + if y % 2 == 0 { x } else { WIDTH - 1 - x })
        })
        .collect::<Vec<_>>();
    g.len = CELLS - 2;
    for i in 0..g.len {
        g.body[i] = cells[g.len - i - 1]
    }
    g.food = cells[CELLS - 2];
    g.tick();
    assert_eq!(g.food, cells[CELLS - 1]);
    g.tick();
    g.tick();
    assert_eq!(
        (g.phase, g.food, g.len, g.score()),
        (WON, CELLS, CELLS, CELLS - INITIAL)
    );
    g.input(START);
    assert_eq!(g.score(), 0);
}
#[test]
fn timing_is_bounded_and_monotone() {
    assert_eq!(pace::period(0), 175);
    for s in 0..CELLS {
        assert!((85..=175).contains(&pace::period(s)));
        assert!(pace::period(s) >= pace::period(s + 1));
    }
    assert_eq!(pace::period(usize::MAX), 85);
}
