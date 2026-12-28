# Keepy Uppy

Don't let the balloon touch the ground.

- **Playing:** a balloon drifts down, and you run under it and bump it back up with your
  head. Every bump counts.
- **Moving:** the arrow keys, or A and D, and the up arrow, W or the space bar to hop. On
  a phone, tap the balloon: you run under it and hop.
- **Hold to bump harder.** Holding the hop key, or a finger, bends the knees for up to
  about half a second, and a bar on the grass fills up. Letting go hops: the longer the
  hold, the higher the hop and the harder the bump, so the balloon goes further. A quick
  tap is the same hop as ever.
- **It gets harder, and says so.** Every ten bumps is a new stage. A banner names it and
  says what is new, the balloon changes color and gets a little smaller, the air gets
  heavier and the wind picks up. A second balloon joins at the fourth stage, and a third
  at the eighth. The first stage is as it always was.
- **No bump is dead straight**, so standing still under the balloon is never enough.
- **Settings**, on every screen: balloons that sink slow, normal or fast, kept on that
  computer, and how to play. Slow sinks about half as fast as normal and fast more than
  half again as fast, and a change is felt at once.
- **"Back to the arcade"** is under every screen, the menu included.
- **A grown-up can adjust it for everyone**, on the arcade's page for grown-ups: how fast
  the balloons sink, and how many bumps make a stage, from 5 to 20. Where they have chosen
  a pace, that is the pace, whatever a player set, and Settings says so.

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
- **It saves the last stage reached and the best count**, once a game gets past its first
  stage. So "Continue from 20" picks up there, on that computer or another. A worse game
  never takes a place or a best away.
- **It says what a grown-up can adjust**, in `arcade.json`: the pace, "player's choice"
  until someone picks slow, normal or fast, and the bumps in a stage. It asks
  `jamma.settings()` as each game starts and never waits for the answer. A new pace is
  felt at once. A new number of bumps starts with the next game, so a stage never changes
  size under a player. The awards still go by the count: 10 bumps and 30. Settings links
  to `/grown-ups#keepy-uppy`, the arcade's page for it.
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
| `site/js/legs.js`     | The hop: a tap, or a hold that winds up a higher and harder one      |
| `site/js/stages.js`   | The stages: the air, the balloon's size and color, and what is new   |
| `site/js/yard.js`     | What moves: the balloons, the player, the wind, and the drawing      |
| `site/js/progress.js` | Reading a save back, and what to save after a game                   |
| `site/js/settings.js` | The pace and the bumps in a stage: a player's choice, or a grown-up's |
| `site/js/main.js`     | The screens, and everything said to the arcade                       |

## Run it

```sh
python3 -m http.server -d site 8080
npm test
```

## Release it

Set the version in `site/js/version.js`, and merge. Merging to `main` is the release:
when that file names a version that has no tag yet, GitHub Actions publishes
`ghcr.io/regal-beagle-dev/keepy-uppy:<version>` and then tags the commit it was built
from. A merge that leaves the version alone publishes nothing.
