# Kinsppl Puzzle

An outdoor AR escape room for two, where the city is the room. Live at https://puzzle.kinsppl.com

Status: first playable test. Three puzzles on a sample route in Toronto (Berczy Park, the Flatiron Building, St. Lawrence Market).

- `index.html`: the screens and styles, from the Kinsppl design system
- `game.js`: the city, the three puzzles and the game steps (three.js)
- `link.js`: links two phones with a team code (PeerJS, through its free public server)
- `menu.js`: the Kins products menu behind the logo, copied from Kinsmusic
- `three.min.js`, `peerjs.min.js`: libraries, both MIT licensed

There is no build step. GitHub Pages serves the files from `main` as they are.

Not built yet: checking location, locking AR objects onto real buildings, saved games.
