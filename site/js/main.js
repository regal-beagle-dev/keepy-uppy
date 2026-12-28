import { readSave, saveAfter } from './progress.js';
import { bumpsAStage, isSet, keepPace, PACES, pace, paceFor, timesAsHeavy } from './settings.js';
import { air, news, stageAt, stageName } from './stages.js';
import { VERSION } from './version.js';
import { Yard } from './yard.js';

// The arcade's script. Outside the arcade it isn't there, and the game plays on without it:
// no menu, nobody playing, nothing recorded.
const { jamma } = await import('/jamma.js').catch(() => ({}));

const main = document.querySelector('main');
const find = (selector) => main.querySelector(selector);

// What a count gives a player for their avatar. The arcade shows the card.
const PRIZES = [
  { at: 10, item: 'hand.balloon' },
  { at: 30, item: 'head.party-hat' },
];

// A moment to see the balloon on the grass before the count comes up.
const BREATH_MS = 900;

// One game is one run: it starts when the balloon is let go and ends when one comes down.
let run;
let count;
let from;
let stage;
let began;
let saved = null;
let breath;
// How many bumps make a stage in the game being played. It is settled when a game starts,
// so a stage never changes size under a player.
let bumps;

// What a grown-up has set for this game in the arcade: a pace for everyone, and how many
// bumps make a stage. It is asked for again as each game starts, and never waited for: a
// game begins with what is known.
let grownUps = {};
function askTheGrownUps() {
  jamma?.settings?.().then((set) => {
    grownUps = set ?? {};
    // A pace that has just arrived is felt at once, like one picked in Settings.
    if (main.dataset.screen === 'play') yard.breathe(airNow());
  });
}

const yard = new Yard(find('.yard'), {
  bumped() {
    count += 1;
    const reached = stageAt(count, bumps);
    if (reached > stage) {
      run?.level(stageName(stage), 'passed');
      stage = reached;
      run?.level(stageName(stage), 'started');
      yard.breathe(airNow(), stage);
      yard.announce(`Stage ${stage}`, news(stage));
      // The same, for anything that can't see the yard.
      find('.news').textContent = `Stage ${stage}. ${news(stage)}`;
    }
    showCount();
  },
  down() {
    breath = setTimeout(finish, BREATH_MS);
  },
});

// The air at this stage, as heavy as a grown-up set it for everyone, or else as this
// computer has it set.
const airNow = () => air(stage, timesAsHeavy(paceFor(grownUps)));

function show(screen) {
  main.dataset.screen = screen;
  if (screen === 'play') yard.start();
  else {
    yard.stop();
    clearTimeout(breath);
  }
}

function play(startFrom) {
  from = startFrom;
  count = from;
  bumps = bumpsAStage(grownUps);
  askTheGrownUps();
  stage = stageAt(count, bumps);
  began = performance.now();
  run = jamma?.start({ version: VERSION });
  run?.level(stageName(stage), 'started');
  yard.begin(airNow(), stage);
  find('.news').textContent = '';
  showCount();
  show('play');
}

function showCount() {
  find('.count').textContent = count;
  find('.stage').textContent = stage;
  find('.best').textContent = Math.max(saved?.best ?? 0, count);
}

function finish() {
  const seconds = Math.round((performance.now() - began) / 1000);
  // Keeping a balloon up isn't won or lost: it is played, and the count is the score.
  run?.level(stageName(stage), 'failed');
  // Awarded before the finish, as the arcade asks, and once the balloon is down, so the
  // card never covers a game in play. An older jamma has no `award`.
  for (const prize of PRIZES) if (count >= prize.at) run?.award?.(prize.item);
  run?.finish({ outcome: 'completed', score: count, stats: { bumps: count - from, stage, seconds } });
  run = undefined;

  const best = saved?.best ?? 0;
  const keep = saveAfter(count, saved, bumps);
  // Only a game that got somewhere new is worth another save.
  if (keep && (keep.from !== saved?.from || keep.best !== saved?.best)) {
    jamma?.save(keep);
    saved = keep;
  }

  find('.result').textContent = count === 1 ? '1 bump' : `${count} bumps`;
  find('.tally').textContent =
    count > best && best > 0 ? 'That is a new best!' : saved ? `Your best is ${saved.best}.` : '';
  offerToPlay(find('.again'), find('.afresh'));
  show('over');
}

// "Continue" carries on from the last stage reached. "Start new" begins at nothing.
function offerToPlay(carryOn, startNew) {
  carryOn.hidden = !saved;
  if (saved) {
    carryOn.textContent = `Continue from ${saved.from}`;
    carryOn.onclick = () => play(saved.from);
  }
  startNew.onclick = () => play(0);
}

// The main menu: who is playing?
async function whoIsPlaying() {
  run = undefined;
  show('menu');

  const players = await jamma.players();
  find('.players').replaceChildren(
    ...players.map((player) => {
      const button = document.createElement('button');
      button.type = 'button';
      const drawn = jamma.avatar(player);
      if (drawn) button.append(drawn);
      button.append(player.nickname);
      button.addEventListener('click', () => startOrContinue(player));
      return button;
    }),
  );
  // An arcade with no players yet can still be played. The lobby asks whose game it was.
  find('.nobody').hidden = players.length > 0;
  find('.just-play').hidden = players.length > 0;
}

// Then "start new", and "continue" when they have a save.
async function startOrContinue(player) {
  if (player) await jamma.pick(player.id);
  yard.wear(await pictureOf(player));
  saved = readSave(await jamma.load());

  find('.who').textContent = player ? `Playing as ${player.nickname}` : '';
  offerToPlay(find('.continue'), find('.new'));
  show('start');
}

// The arcade draws the player. The yard only needs the picture as an image.
async function pictureOf(player) {
  const address = await jamma.avatarUrl(player);
  if (!address) return undefined;
  const picture = new Image();
  picture.src = address;
  try {
    await picture.decode();
    return picture;
  } catch {
    return undefined;
  }
}

// Settings: how fast the balloons sink and how to play. The game holds still while they
// are open. The way back to the arcade is under every screen, in the page itself.
const settings = document.querySelector('.settings');
settings.querySelector('.pace').append(
  ...PACES.map(({ pace: each, name }) => {
    const choice = document.createElement('label');
    const radio = document.createElement('input');
    radio.type = 'radio';
    radio.name = 'pace';
    radio.value = each;
    radio.checked = each === pace();
    radio.addEventListener('change', () => keepPace(each));
    choice.append(radio, name);
    return choice;
  }),
);
find('.gear').addEventListener('click', () => {
  yard.stop();
  // A kid who picks Slow and sees no change should know why.
  settings.querySelector('.set-for-all').hidden = !isSet(grownUps);
  settings.showModal();
});
settings.querySelector('.done').addEventListener('click', () => settings.close());
settings.addEventListener('close', () => {
  if (main.dataset.screen !== 'play') return;
  // A pace changed mid-game is felt at once.
  yard.breathe(airNow());
  yard.start();
});

if (jamma) {
  askTheGrownUps();
  settings.querySelector('.grown-ups').hidden = false;
  find('.just-play').addEventListener('click', () => startOrContinue(null));
  find('.stop').hidden = false;
  find('.stop').addEventListener('click', () => {
    jamma.stop();
    whoIsPlaying();
  });
  jamma.onIdle(whoIsPlaying);
  whoIsPlaying();
} else {
  offerToPlay(find('.continue'), find('.new'));
  show('start');
}
