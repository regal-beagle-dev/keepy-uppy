# Keepy Uppy

Don't let the balloon touch the ground.

- **Playing:** a balloon drifts down, and you run under it and bump it back up with your
  head. Every bump counts.
- **Moving:** the arrow keys, or A and D, and the up arrow, W or the space bar to hop. On
  a phone, tap the balloon: you run under it and hop.
- **It gets harder.** Every ten bumps is a new stage. The balloon sinks a little faster
  and the wind picks up. A second balloon joins at 30, and a third at 70.
- **No bump is dead straight**, so standing still under the balloon is never enough.
- **Settings**, on every screen: balloons that sink slow, normal or fast, kept on that
  computer, and how to play. Slow sinks about half as fast as normal and fast more than
  half again as fast, and a change is felt at once.
- **"Back to the arcade"** is under every screen, the menu included.

## In the arcade

At `/play/keepy-uppy/` it loads the arcade's script, `jamma`, from `/jamma.js`, and uses it
the way [the arcade's contract](https://github.com/regal-beagle-dev/arcade/blob/main/docs/api.md)
tells every game to:

- It opens on **"Who is playing?"**, with each player drawn beside their name, and picking
  one starts a session. Then it offers **Start new**, and **Continue** when that player has
  a save.
- **The player in the yard is the player's own avatar**, from `jamma.avatarUrl`.
- **One game is one run.** It starts when the balloon is let go and ends when one comes
  down. It reports each stage as it is reached, and finishes `completed`, with the count as
  the score: keeping a balloon up is played, not won or lost.
- **A count of 10 awards a balloon to hold, and 30 a party hat**, with `run.award`, once
  the balloon is down and before the run finishes. The arcade shows the card, and the
  dressing room says where they are won, from `arcade.json`.
- **It saves the last stage reached and the best count**, once a game gets to ten. So
  "Continue from 20" picks up there, on that computer or another. A worse game never takes
  a place or a best away.
- **Stop** ends the session and goes back to "Who is playing?". So does half an hour with
  no key press, click or tap.
- **It is light or dark with the rest of the arcade.** `jamma` puts the choice made on the
  lobby's shelf on the page, and the style sheet follows it, or the device when nobody has
  chosen. The yard itself stays a sunny day.

Anywhere else there is no `/jamma.js`. The game then skips the menu and plays as before,
with a stand-in doing the bumping, nobody playing and nothing recorded.

The image serves every file with `Cache-Control: no-cache`, so a browser checks before it
reuses one and a new release reaches everyone the next time they open the game.

## What is where

| Path                  | What it is                                                           |
| --------------------- | -------------------------------------------------------------------- |
| `site/js/balloon.js`  | A balloon: how it sinks, drifts, bounces, and what a bump does to it |
| `site/js/stages.js`   | The stages: how the air changes, and where a game carries on from    |
| `site/js/yard.js`     | What moves: the balloons, the player, the wind, and the drawing      |
| `site/js/progress.js` | Reading a save back, and what to save after a game                   |
| `site/js/settings.js` | How fast the balloons sink, as chosen on this computer               |
| `site/js/main.js`     | The screens, and everything said to the arcade                       |

## Run it

```sh
python3 -m http.server -d site 8080
npm test
```

## Release it

Set the version in `site/js/version.js`, merge, then push the same tag. GitHub Actions
checks the two match and publishes `ghcr.io/regal-beagle-dev/keepy-uppy:<tag>`.

```sh
git tag v1.1.1 && git push origin v1.1.1
```
