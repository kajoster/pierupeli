# Fart Game (Pierupeli)

A hand-drawn platform game for phones and computers. Fart to fly, collect Fart Coins, buy weapons and pets, and beat a new King in every level. It never ends, it only gets harder.

Play: https://pierupojat.fi/pierupeli/

- **Phone:** touch buttons. **Keyboard:** arrows or WASD to move and jump, F to fart, X to bonk, C to use your power.
- **Friends:** one player makes a world and shares the code or QR code. Up to 10 players fit in one world. The world closes when the player who made it leaves.

## Pierupoikien Pelihalli

The arcade page that links to this game and the others has its own repository, [Pelihalli](https://github.com/kajoster/Pelihalli): https://pierupojat.fi/. `pelihalli/` here only redirects the old address, so QR codes shared earlier keep working.

Pelihalli has copies of `js/art.js` and `js/bossart.js` for the characters on its floor.

## Changing the game

There is no build step. Prices, damage, outfits, pets, the list of Kings and how fast the game gets harder are in `js/data.js`. The game follows the players' weapons: `balance()` in `js/main.js` compares them with what is usual on the level and changes baddie health and coin rewards. Levels are in `js/levels.js`: level 1 follows the original drawings, and later levels are put together from small pieces, always the same way for the same level number. What each King does is in `js/boss.js`. Drawings are in `js/art.js` and `js/bossart.js`, sounds in `js/sound.js`, multiplayer in `js/net.js` and the game itself in `js/main.js`.

To try it on a computer, run `python3 -m http.server` in this folder and open the address it prints.

Multiplayer connects the players' devices directly to each other (WebRTC), using the free PeerJS service to find each other. If the direct route does not open, `js/vara.js` carries the same messages encrypted through a public message service (test: `node test/reitti.js`). Coins and purchases are saved only in the player's own browser.
