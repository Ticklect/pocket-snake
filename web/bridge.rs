// Browser ABI only. Movement, input buffering, scoring, speed, collision,
// spawning and state transitions are all in the two shared .rt modules.
mod game;
mod pace;
use game::Game;
use std::cell::RefCell;
thread_local! {static GAME: RefCell<Game> = RefCell::new(Game::new(17));}

#[no_mangle]
pub extern "C" fn reset(seed: usize) {
    GAME.with(|g| *g.borrow_mut() = Game::new(seed));
}
#[no_mangle]
pub extern "C" fn input(key: usize) {
    GAME.with(|g| g.borrow_mut().input(key));
}
#[no_mangle]
pub extern "C" fn tick() {
    GAME.with(|g| g.borrow_mut().tick());
}
#[no_mangle]
pub extern "C" fn get(k: usize) -> usize {
    GAME.with(|g| {
        let g = g.borrow();
        match k {
            0 => game::WIDTH,
            1 => game::HEIGHT,
            2 => g.phase,
            3 => g.delay(),
            4 => g.score(),
            5 => g.dir,
            6 => g.food,
            7 => g.len,
            _ if k - 8 < g.len => g.body[k - 8],
            _ => game::CELLS,
        }
    })
}
