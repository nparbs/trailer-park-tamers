// Story scripts, keyed by name from the map data.

import { species, STARTERS, type SpeciesId } from '../data/species';
import { makeDrifter } from '../game/creature';
import { G, addItem, healParty, markSeen, recruit } from '../game/state';
import { music, sfx } from '../audio/sound';
import { pickFromParty, shop, storage } from '../ui/screens';
import { askNickname } from '../ui/nickname';
import { displayName } from '../game/creature';
import type { Overworld, Walker } from './Overworld';
import { BOXCAR_STOPS, rival2Team, rival3Team } from '../data/maps';
import { autosave } from '../net/sync';
import { tutor } from './tutor';

type Script = (ow: Overworld, n?: Walker) => Promise<void>;

const RIVAL_PICK: Record<string, SpeciesId> = { WILLIE: 'PETE', AMOS: 'WILLIE', PETE: 'AMOS' };

async function daleGivesDex(ow: Overworld) {
  const ui = ow.ui;
  await ui.talk(
    "UNCLE DALE: Not bad, not bad! Now listen up.",
    "There's folks all over Rail Yard Road and Grimsby with nowhere to go and nothin' to do.",
    "Walk through the weeds and they'll jump right out at ya. Knock 'em around a bit, then throw one of these over 'em.",
  );
  sfx('levelup');
  addItem('SACK', 5);
  await ui.say(`${G.name} got 5 BURLAP SACKS!`);
  await ui.say('UNCLE DALE: And this here is a STREETDEX. Write down every bum you meet. Knowledge is power, kid.');
  sfx('levelup');
  G.flags.dex = true;
  await ui.say(`${G.name} got the STREETDEX!`);
  await ui.talk(
    'UNCLE DALE: Last thing. Up in GRIMSBY there\'s a fella named BIG TONY. Runs the whole block out of a trap house.',
    "Beat him and you'll have real STREET CRED. Then we're in business.",
  );
}

/** Your cousin walks up to you and faces you. */
async function rivalApproach(ow: Overworld, rival: Walker | undefined) {
  const p = ow.player;
  if (!rival) return;
  const near = () => Math.abs(rival.x - p.x) + Math.abs(rival.y - p.y) <= 1;
  while (!near() && rival.x > p.x + 1) await ow.walk(rival, 'left', 1);
  while (!near() && rival.y > p.y) await ow.walk(rival, 'up', 1);
  while (!near() && rival.y < p.y) await ow.walk(rival, 'down', 1);
  ow.setFacing(rival, rival.x > p.x ? 'left' : rival.x < p.x ? 'right' : rival.y > p.y ? 'up' : 'down');
  ow.setFacing(p, rival.x > p.x ? 'right' : rival.x < p.x ? 'left' : rival.y > p.y ? 'down' : 'up');
}

/** After a win he storms off (right, down or up, whichever isn't blocked) and is gone. */
async function rivalLeaves(ow: Overworld, rival: Walker | undefined, id: string) {
  if (!rival) return;
  for (let i = 0; i < 6; i++) {
    const dirs = ['right', 'down', 'up'] as const;
    let moved = false;
    for (const d of dirs) {
      const [dx, dy] = d === 'right' ? [1, 0] : d === 'down' ? [0, 1] : [0, -1];
      if (!ow.blocked(rival.x + dx, rival.y + dy, rival)) {
        await ow.walk(rival, d, 1, 160);
        moved = true;
        break;
      }
    }
    if (!moved) break;
  }
  ow.removeNpc(id);
}

export const SCRIPTS: Record<string, Script> = {
  async mom(ow) {
    const ui = ow.ui;
    if (!G.flags.starter) {
      await ui.talk(
        `MOM: Oh, ${G.name}, you're up. It's 2 PM, hon.`,
        "Your Uncle Dale came by. Said he's got a 'business opportunity' for you.",
        "His trailer's the rusty one across the way. Don't let him sell you anything.",
      );
      return;
    }
    await ui.say('MOM: Your crew looks rough. Let me fix them up some Hamburger Helper.');
    ui.close();
    await healAnim(ow);
    G.respawn = { map: 'home', x: 4, y: 5 };
    await ui.say("MOM: There. Now get out there and make me proud. Or at least make rent.");
  },

  async need_starter(ow) {
    const ui = ow.ui;
    await ui.say('???: HOLD IT RIGHT THERE!');
    await ui.talk(
      "UNCLE DALE: Kid, you can't go out on Rail Yard Road alone! Folks out there'll take your shoes.",
      'Come by my trailer. The rusty one. I got something for ya.',
    );
    ui.close();
    await ow.walk(ow.player, 'down', 1);
    G.y = ow.player.y;
  },

  async dale(ow) {
    const ui = ow.ui;
    if (!G.flags.starter) {
      if (!G.flags.dale_met) {
        await ui.talk(
          `UNCLE DALE: ${G.name}! There you are! Listen. The scrap market dried up, so I got into a new line of work.`,
          'Folks around here got nothin\'. No house, no job, no plan.',
          "But they got FIGHT in 'em! Feed 'em, train 'em, and they'll brawl for ya.",
          'I rounded up three good ones. Pick one, and that\'s your crew.',
        );
        G.flags.dale_met = true;
      }
      await ui.say("UNCLE DALE: Go on. Talk to whichever one you like. Don't mind your cousin, he just showed up.");
      return;
    }
    if (!G.flags.dex) {
      await daleGivesDex(ow);
      return;
    }
    if (G.flags.badge1 && !G.bag.BOLT) {
      await ui.talk(
        "UNCLE DALE: You beat TONY?! I'm so proud I could cry. Or that's the gas leak again.",
        "Here. Every businessman needs a good pair of BOLT CUTTERS. Don't ask me where the bikes went.",
      );
      sfx('levelup');
      addItem('BOLT');
      await ui.say(`${G.name} got the BOLT CUTTERS!`);
      await ui.talk(
        'UNCLE DALE: Half the fences in this county are held up with zip ties. Find a weak spot, walk up to it and press A.',
        "Snip snip. Shortcuts, stashes, whatever's behind there. Finders keepers.",
      );
      return;
    }
    if (G.flags.badge1) {
      await ui.say("UNCLE DALE: Still got them BOLT CUTTERS? Good. Them zip-tied fences ain't gonna cut themselves.");
      return;
    }
    await ui.say("UNCLE DALE: Go get 'em, kid. If you see Tony, tell him the forty bucks is in the mail.");
  },

  async starter(ow, n) {
    const ui = ow.ui;
    const sp = n!.def!.id.replace('st_', '') as SpeciesId;
    if (!G.flags.dale_met) {
      await ui.say("This guy's just hanging out in Dale's trailer. Better talk to Dale first.");
      return;
    }
    const def = species(sp);
    const pic = ow.add.image(120, 52, 'pf_' + sp).setScrollFactor(0).setDepth(999);
    const bg = ow.add.graphics().setScrollFactor(0).setDepth(998);
    bg.fillStyle(0xf8f8f8).fillRoundedRect(84, 16, 72, 72, 6);
    bg.lineStyle(2, 0x283048).strokeRoundedRect(84, 16, 72, 72, 6);
    markSeen(sp);
    const yes = await ui.ask(`So you want ${def.name.toUpperCase()}, the ${def.types[0]} type?`);
    pic.destroy();
    bg.destroy();
    if (yes !== 0) return;
    const d = makeDrifter(sp, 5);
    d.caughtWith = 'DALE';
    recruit(d);
    G.flags.starter = true;
    G.flags['starter_' + sp] = true;
    ow.removeNpc(n!.def!.id);
    sfx('caught');
    await ui.say(`${def.name.toUpperCase()} joined ${G.name}'s crew!`);

    // The cousin grabs the one that beats yours.
    const rp = RIVAL_PICK[sp];
    const rival = ow.npc('rival');
    await ui.say(`${G.rival}: Then I'll take THIS guy!`);
    ow.removeNpc('st_' + rp);
    for (const s of STARTERS) ow.removeNpc('st_' + s);
    await ui.say(`${G.rival} grabbed ${species(rp).name.toUpperCase()}!`);
    await ui.say(`${G.rival}: Heh. Come on, cuz! Let's see whose bum is better!`);
    ui.close();
    if (rival) {
      // Walk over to the player.
      const p = ow.player;
      while (rival.x > p.x + 1) await ow.walk(rival, 'left', 1);
      while (rival.y > p.y) await ow.walk(rival, 'up', 1);
      while (rival.y < p.y) await ow.walk(rival, 'down', 1);
      ow.setFacing(rival, 'left');
      ow.setFacing(p, 'right');
    }
    const team = [makeDrifter(rp, 5)];
    const result = await ow.battle({
      enemy: team,
      wild: false,
      trainer: { cls: 'COUSIN', name: G.rival, team: [[rp, 5]], sight: 0, intro: [], lose: "WHAT?! I picked the wrong guy!", after: '', reward: 50 },
      trainerLook: 'rival',
      noBlackout: true,
    });
    if (result === 'lose') {
      healParty();
      await ui.say(`${G.rival}: HA! Told ya! ...Here, Dale, fix 'em up.`);
    } else {
      await ui.say(`${G.rival}: Whatever! I'm gonna go train at the dump. Smell ya later!`);
    }
    healParty();
    G.flags.rival1 = true;
    ui.close();
    if (rival) {
      while (rival.y < 6) await ow.walk(rival, 'down', 1, 160);
      ow.removeNpc('rival');
    }
    music('inside');
    await daleGivesDex(ow);
  },

  async rival_wait(ow) {
    await ow.ui.say(`${G.rival}: Hurry up and pick, cuz! I get whichever one's left!`);
  },

  async granny(ow) {
    const ui = ow.ui;
    if (!G.flags.granny_gift) {
      await ui.say("MEEMAW: Oh, you're going out, sugar? Take these burritos. They've been in the glovebox since Easter.");
      sfx('levelup');
      addItem('BURRITO', 3);
      G.flags.granny_gift = true;
      await ui.say(`${G.name} got 3 GAS STN BURRITOS!`);
      return;
    }
    await ui.say('MEEMAW: Back in my day, we only fought each other at weddings. And funerals. And Thanksgiving.');
  },

  async cletus(ow) {
    const ui = ow.ui;
    if (!G.flags.starter) {
      await ui.say("CLETUS: Heh. Dale's been out 'collecting' folks again. Somebody's gonna call somebody.");
      return;
    }
    if (!G.flags.cletus_gift) {
      await ui.say('CLETUS: Got yourself a crew, huh? If one of \'em gets WASTED or passes out, wave these under their nose.');
      sfx('levelup');
      addItem('SALTS', 2);
      G.flags.cletus_gift = true;
      await ui.say(`${G.name} got 2 SMELLING SALTS!`);
      return;
    }
    await ui.say("CLETUS: I'd come with ya, but my couch needs me. We have an understanding.");
  },

  async heal(ow) {
    const ui = ow.ui;
    await ui.say('SISTER AGNES: Welcome to St. Agnes. We feed the hungry and patch up the bruised.');
    const yes = await ui.ask('Shall I patch up your crew?');
    if (yes !== 0) {
      await ui.say('SISTER AGNES: Then God bless and good luck.');
      return;
    }
    await ui.say('SISTER AGNES: Hold still. This will sting.');
    ui.close();
    await healAnim(ow);
    G.respawn = { map: 'soup', x: 4, y: 3 };
    await ui.say('SISTER AGNES: There. Bless their hearts. Come back anytime. Please don\'t.');
  },

  async shop(ow) {
    const ui = ow.ui;
    await ui.say("CLERK: Welcome to GAS-N-GO. Don't touch the hot dogs.");
    const c = await ui.ask('What do you need?', ['BUY', 'NEVERMIND']);
    if (c !== 0) return;
    ui.close();
    const stock = G.flags.badge1
      ? (['SACK', 'TAPE', 'VAN', 'BURRITO', 'ENERGY', 'CASSEROLE', 'SALTS', 'DEFIB'] as const)
      : (['SACK', 'TAPE', 'BURRITO', 'ENERGY', 'SALTS', 'DEFIB'] as const);
    await shop(ow, ui, [...stock]);
    await ui.say('CLERK: Come again. Or don\'t. I get paid the same.');
  },

  async dealer(ow) {
    const ui = ow.ui;
    await ui.say("DEZ: Psst. Yo. You need somethin'? I got whatever helps your people feel better.");
    const c = await ui.ask('Buy something?', ['BUY', 'NAH']);
    if (c !== 0) return void (await ui.say("DEZ: Aight. I'll be here. I'm always here."));
    ui.close();
    const stock = G.flags.badge1 ? (['FORTY', 'LOKO', 'JOINT', 'SEED', 'PILLS'] as const) : (['FORTY', 'LOKO', 'JOINT', 'SEED'] as const);
    await shop(ow, ui, [...stock], "DEZ'S CORNER");
    await ui.say("DEZ: You ain't get that from me.");
  },

  async skateshop(ow) {
    const ui = ow.ui;
    await ui.say('CLERK: Welcome to Pawn & Skate. We buy gold, sell boards, and forget faces.');
    const c = await ui.ask('Buy something?', ['BUY', 'NAH']);
    if (c !== 0) return;
    ui.close();
    await shop(ow, ui, ['SKATEBOARD', 'TAPE', 'SALTS', 'ENERGY'], 'PAWN & SKATE');
    if (G.bag.SKATEBOARD) await ui.say('CLERK: Use the board from your BAG, or hit SELECT. Do NOT skate in my store.');
  },

  tutor: (ow, n) => tutor(ow, n!.def!.id),

  pot0: (ow) => pot(ow, 'pot0'),
  pot1: (ow) => pot(ow, 'pot1'),
  pot2: (ow) => pot(ow, 'pot2'),

  async storage(ow) {
    await storage(ow, ow.ui);
  },

  async cop(ow) {
    const ui = ow.ui;
    if (!G.flags.badge1) {
      await ui.talk(
        "OFFICER: Road's closed, kid. There's been an 'incident' down in THE BOTTOMS.",
        "Come back when you've got some STREET CRED. Or don't. I don't get paid enough for this.",
      );
    } else {
      await ui.talk(
        "OFFICER: You beat Big Tony? Huh. Didn't think anybody would.",
        "We pulled the tape. THE BOTTOMS are east, down this road. Watch your wallet. And your shoes. And your crew.",
      );
    }
  },

  async clinic(ow) {
    const ui = ow.ui;
    await ui.say("NURSE JOY-LESS: Bottoms Free Clinic. Take a number. The number is one. It's always one.");
    const yes = await ui.ask('Patch up your crew?');
    if (yes !== 0) return void (await ui.say("NURSE JOY-LESS: Suit yourself. Don't bleed on the chairs."));
    ui.close();
    await healAnim(ow);
    G.respawn = { map: 'clinic', x: 4, y: 3 };
    await ui.say("NURSE JOY-LESS: Done. Ice, rest, and stop getting in fights. ...You're not going to stop, are you.");
  },

  async bodega(ow) {
    const ui = ow.ui;
    await ui.say("DELI GUY: Lucky Star. What you need, boss? Don't touch the cat.");
    const c = await ui.ask('Buy something?', ['BUY', 'NAH']);
    if (c !== 0) return void (await ui.say('DELI GUY: Aight, boss.'));
    ui.close();
    await shop(ow, ui, ['SACK', 'TAPE', 'VAN', 'BURRITO', 'ENERGY', 'FORTY', 'LOKO', 'SALTS', 'DEFIB', 'SCRATCHER', 'FLASK'], 'LUCKY STAR DELI');
    await ui.say('DELI GUY: Hold stuff like the SCRATCHER or FLASK? Give it to one of your crew from your BAG.');
  },

  async tattoo(ow) {
    const ui = ow.ui;
    if (!G.flags.met_inky) {
      await ui.talk(
        "INKY: Welcome to the Ink Hole. I do names. Knuckles, necks, foreheads. Whatever's free.",
        'Want one of your crew to go by something new? I\'ll put it right on \'em. No charge. Practice makes perfect.',
      );
      G.flags.met_inky = true;
    }
    for (;;) {
      const i = await pickFromParty(ow, ui, { title: 'Who gets a new name?' });
      if (i < 0) return void (await ui.say('INKY: Come back when somebody needs a new identity.'));
      const d = G.party[i];
      const old = displayName(d).toUpperCase();
      const yes = await ui.ask(`Rename ${old}?`);
      if (yes !== 0) continue;
      if (askNickname(d)) {
        sfx('save');
        await ui.say(`INKY: Done. From now on, ${old} goes by ${displayName(d).toUpperCase()}. Spelled right this time, probably.`);
      } else {
        await ui.say("INKY: Changed your mind? Smart. Tattoos are forever. Mostly.");
      }
      return;
    }
  },

  async miss_dot(ow) {
    const ui = ow.ui;
    if (!G.flags.dot_gift) {
      await ui.talk(
        "MISS DOT: Sal's been trying to evict me for thirty-one years. I'm still here. Know why?",
        'Because I fight dirty. Here. My late husband made this in county lockup. He would want it to see some action.',
      );
      sfx('levelup');
      addItem('SHIV', 1);
      G.flags.dot_gift = true;
      await ui.say(`${G.name} got a TOOTHBRUSH SHIV!`);
      await ui.say("MISS DOT: Give it to one of your crew from your BAG. They'll hit harder holding it. Now go knock Sal down a peg.");
      return;
    }
    if (G.flags.badge2) {
      await ui.say("MISS DOT: You beat Sal? Hah! He came by to fix my sink for the first time in thirty years. Didn't fix it, but he came by.");
      return;
    }
    await ui.say("MISS DOT: Sal's place is the big one. Watch out for Ms. Pearl. She's nicer than me, but she hits harder.");
  },

  async after_sal(ow) {
    const ui = ow.ui;
    if (G.badges.includes('SECURITY DEPOSIT')) return;
    G.badges.push('SECURITY DEPOSIT');
    G.flags.badge2 = true;
    await ui.say("SAL: Fine. Here. The SECURITY DEPOSIT. Proof you survived a lease with me.");
    sfx('caught');
    await ui.say(`${G.name} got the SECURITY DEPOSIT!`);
    await ui.talk(
      "SAL: Everybody in the Bottoms'll back off you now. Don't let it go to your head. Heads are extra.",
      "SAL: And that bridge out east? It ain't out. DUKE'S boys just stripped the copper and put up a sign.",
      "SAL: I'll make a call. Duke owes me rent on that bridge anyway. Go see the RAIL YARD. Tell 'em Sal sent you. Then run.",
    );
  },

  async rival2(ow) {
    const ui = ow.ui;
    if (G.flags.rival2) return;
    const rival = ow.npc('rival2');
    ui.close();
    await ui.say(`${G.rival}: CUZ! Hold up!`);
    ui.close();
    await rivalApproach(ow, rival);
    await ui.talk(
      `${G.rival}: Heard you took down BIG TONY. Everybody's talkin' about it. NOBODY'S talkin' about me.`,
      "I been livin' under this bridge for a WEEK trainin'. My crew eats out of a dumpster now. They LOVE it.",
      "Let's go. Rematch. Right here.",
    );
    ui.close();
    const mine = (['WILLIE', 'AMOS', 'PETE'] as SpeciesId[]).find((sp) => G.flags['starter_' + sp]) ?? 'WILLIE';
    const theirs = RIVAL_PICK[mine];
    const evo = (species(theirs).evolves?.into ?? theirs) as SpeciesId;
    const team = rival2Team(evo);
    const result = await ow.battle({
      enemy: team.map(([sp, lv]) => makeDrifter(sp, lv)),
      wild: false,
      trainer: { cls: 'COUSIN', name: G.rival, team, sight: 0, intro: [], lose: "AGAIN?! I ate out of a DUMPSTER for this!", after: '', reward: 600 },
      trainerLook: 'rival',
    });
    if (result !== 'win') return;
    G.flags.rival2 = true;
    await ui.talk(
      `${G.rival}: ...Fine. You're good. Whatever.`,
      "Here. I won this off a scratcher. Then I lost. Then I kept the scratcher. It's lucky, I swear.",
    );
    sfx('levelup');
    addItem('SCRATCHER', 1);
    await ui.say(`${G.name} got a LUCKY SCRATCHER!`);
    await ui.say(`${G.rival}: Give it to one of your crew. Crits for days. Smell ya later, cuz!`);
    ui.close();
    await rivalLeaves(ow, rival, 'rival2');
  },

  async rival3(ow) {
    const ui = ow.ui;
    if (G.flags.rival3) return;
    const rival = ow.npc('rival3');
    ui.close();
    await ui.say(`${G.rival}: CUZ! Over here! Don't walk past me, I can SEE you!`);
    ui.close();
    await rivalApproach(ow, rival);
    await ui.talk(
      `${G.rival}: So you beat Sal. Big deal. I hopped a freight to get here. Got a splinter in a place I won't discuss.`,
      "I been hangin' with the hobos. They taught me everything. Mostly how to sleep standin' up.",
      "Duke's up the track. I'm gonna beat him FIRST. But I gotta get past you first. Which I will. Right now.",
    );
    ui.close();
    const mine = (['WILLIE', 'AMOS', 'PETE'] as SpeciesId[]).find((sp) => G.flags['starter_' + sp]) ?? 'WILLIE';
    const evo = (species(RIVAL_PICK[mine]).evolves?.into ?? RIVAL_PICK[mine]) as SpeciesId;
    const team = rival3Team(evo);
    const result = await ow.battle({
      enemy: team.map(([sp, lv]) => makeDrifter(sp, lv)),
      wild: false,
      trainer: { cls: 'COUSIN', name: G.rival, team, sight: 0, intro: [], lose: 'The hobos said I was ready! The hobos lie!', after: '', reward: 900 },
      trainerLook: 'rival',
    });
    if (result !== 'win') return;
    G.flags.rival3 = true;
    await ui.talk(
      `${G.rival}: Okay. OKAY. You win again. I'm startin' to think it's not luck.`,
      "Here. Choo-Choo gave me these. Said they hold anything together. Said that about his marriage, too.",
    );
    sfx('levelup');
    addItem('TAPE', 3);
    await ui.say(`${G.name} got 3 DUCT TAPE!`);
    await ui.say(`${G.rival}: Go get Duke. Tell him I'm comin' for his crown. His hubcap. Whatever. Smell ya later, cuz!`);
    ui.close();
    await rivalLeaves(ow, rival, 'rival3');
  },

  async bridge_guard(ow) {
    await ow.ui.talk(
      "DUKE'S GUY: Bridge is out. ...No, it's fine. It's just out for YOU.",
      "Nobody crosses into the rail yard unless they're somebody. Go get SAL'S say-so, then we'll talk.",
    );
  },

  async boxcar(ow) {
    const ui = ow.ui;
    const here = ow.map.id;
    const stops = BOXCAR_STOPS.filter((s) => s.map !== here && G.flags['stop_' + s.map]);
    if (!stops.length) {
      await ui.say("An empty boxcar with the door rolled open. It smells like old hay and older socks. The rails run east, out past THE BOTTOMS. Find where they go, and you can ride back.");
      return;
    }
    const c = await ui.ask('An empty boxcar with the door open. Hop in and ride?', [...stops.map((s) => s.name), 'STAY']);
    if (c >= stops.length) return;
    const to = stops[c];
    ui.close();
    sfx('door');
    await ui.say('You climbed in and sat on a pile of hay. Somewhere, a whistle blew. Clack-clack. Clack-clack...', 1600);
    ui.close();
    await ow.warpTo(to.map, to.x, to.y, 'left');
    autosave();
    await ui.say(`The boxcar shuddered to a stop. ${to.name}.`);
  },

  async stew(ow) {
    const ui = ow.ui;
    await ui.say("COOKIE: Pull up a crate. Stew's on. It's mostly beans. It's partly a boot. Your crew looks hungry.");
    const yes = await ui.ask('Have a bowl of hobo stew?');
    if (yes !== 0) return void (await ui.say("COOKIE: More for the boot."));
    ui.close();
    await healAnim(ow);
    G.respawn = { map: 'railyard', x: 12, y: 16 };
    await ui.say("COOKIE: There. Belly full, crew healed. If you get knocked flat out there, I'll drag ya back here.");
  },

  async after_duke(ow) {
    const ui = ow.ui;
    if (G.badges.includes('TETANUS SHOT')) return;
    G.badges.push('TETANUS SHOT');
    G.flags.badge3 = true;
    await ui.say('DUKE: Fine. Take it. The TETANUS SHOT. Everybody who survives my yard gets one.');
    sfx('caught');
    await ui.say(`${G.name} got the TETANUS SHOT!`);
    await ui.talk(
      "DUKE: And take this HAND TRUCK. My boys park dumpsters on wheels in front of anything worth stealing. Now you can steal it first.",
    );
    sfx('levelup');
    addItem('HANDTRUCK');
    await ui.say(`${G.name} got the HAND TRUCK!`);
    await ui.talk(
      "DUKE: Face a dumpster on wheels and press A. There's a couple in the rail yard and out here. Maybe more in town.",
      "DUKE: As for the road north... my boys just dozed it open. Forty feet of garbage, gone. Pushed it into the creek. HIGHWAY 9. Don't stand in the middle.",
      "DUKE: Cars don't brake out there. They don't even slow down. Mostly because there's nobody driving.",
    );
  },

  async dozer(ow, n) {
    const ui = ow.ui;
    if (n?.def?.id === 'dz_b') {
      await ui.talk(
        'DOZER GUY: We are moving the pile. One bucket at a time. Teaspoon, really. The dozer is out of gas.',
        "Beat Duke and he'll order us to push. Until then I'm on break. It's a long break. It has a pension.",
      );
      return;
    }
    await ui.talk(
      "DOZER GUY: Road's closed. It's under about forty feet of Duke's garbage.",
      "That's not a road, that's a landfill with ambition. Come back when the Junk King says so.",
    );
  },

  async motel_desk(ow) {
    const ui = ow.ui;
    await ui.say("NIGHT CLERK: SLEEP-EZ. Forty a night, two hundred a week. A few guests are on the forever plan. We don't talk about the forever plan.");
    const yes = await ui.ask('Rest up your crew?');
    if (yes !== 0) return void (await ui.say('NIGHT CLERK: Checkout is whenever. No refunds. No exceptions. No.'));
    ui.close();
    await healAnim(ow);
    G.respawn = { map: 'motel', x: 4, y: 3 };
    await ui.say("NIGHT CLERK: There. Your crew's rested. Mint's on the pillow. Do not eat the mint. The mint is watching.");
  },

  async truckstop_shop(ow) {
    const ui = ow.ui;
    await ui.say('CLERK: BIG RIG PLAZA. Fuel, showers, breakfast. Breakfast is the same at every hour. What do you need?');
    const c = await ui.ask('Buy something?', ['BUY', 'NAH']);
    if (c !== 0) return void (await ui.say('CLERK: Drive safe. Or whatever you do.'));
    ui.close();
    await shop(ow, ui, ['TAPE', 'VAN', 'BURRITO', 'ENERGY', 'CASSEROLE', 'SALTS', 'PILLS', 'DEFIB', 'FLASK', 'SCRATCHER', 'SHIV'], 'BIG RIG PLAZA');
    await ui.say('CLERK: Come again. We are open all night. We are always open. We have never closed. Please help.');
  },

  async bouncer(ow, n) {
    const ui = ow.ui;
    const b = n ?? ow.npc('bouncer');
    if (!G.bag.FAKEID) {
      await ui.talk(
        "BOUNCER: Pool's closed. Members and guests only.",
        "You a member? You a guest? You got ID? A library card? A coupon with a face on it?",
        "Come back when you're somebody. Or when you can fake being somebody. I'm not picky about the second one.",
      );
      return;
    }
    await ui.talk(
      'BOUNCER: ID.',
      "'GERALD. Age thirty-four. Height, six-foot-two.' ...You're not six-foot-two.",
      "'Organ donor.' ...Respect. 'Likes: long walks, short games.' ...Okay, that one is real.",
      'BOUNCER: Gerald. Welcome to the pool. Mind the drain. The drain minds you back.',
    );
    ui.close();
    if (b) {
      for (const d of ['up', 'down', 'left', 'right'] as const) {
        const [dx, dy] = d === 'right' ? [1, 0] : d === 'left' ? [-1, 0] : d === 'down' ? [0, 1] : [0, -1];
        if (!ow.blocked(b.x + dx, b.y + dy, b)) {
          await ow.walk(b, d, 1, 200);
          break;
        }
      }
      ow.removeNpc('bouncer');
    }
    G.flags.bouncer_pool = true;
  },

  async after_ace(ow) {
    const ui = ow.ui;
    if (G.badges.includes('LOADED DICE')) return;
    G.badges.push('LOADED DICE');
    G.flags.badge4 = true;
    await ui.say("ACE: ...Fine. The LOADED DICE. Weighted so they never roll a lie. They roll sevens. Always sevens.");
    sfx('caught');
    await ui.say(`${G.name} got the LOADED DICE!`);
    sfx('levelup');
    addItem('FAKEID');
    await ui.say(`${G.name} got the FAKE ID!`);
    await ui.talk(
      "ACE: That's my handiwork. Says you're thirty-four and your name is Gerald. Don't ask who Gerald is. Gerald owes me.",
      'ACE: Show it to any bouncer and he will step aside. Start with the one at the motel pool, out on the strip. Rare drifters in there, the kind who never come out. Because of the bouncer.',
    );
    await ui.say("That's as far as the map goes for now. Keep training. The rest of the county opens in a future update.");
  },

  async after_tony(ow) {
    const ui = ow.ui;
    if (G.badges.includes('CORNER CRED')) return;
    G.badges.push('CORNER CRED');
    G.flags.badge1 = true;
    await ui.say("BIG TONY: Here. This is CORNER CRED. Everybody on this block'll know your face now.");
    sfx('caught');
    await ui.say(`${G.name} got the CORNER CRED!`);
    await ui.talk(
      "BIG TONY: The GAS-N-GO'll sell you VAN KEYS now. Don't ask what the van is for. Everybody knows what the van is for.",
      "BIG TONY: And if you're looking for real trouble... the cops can't keep THE BOTTOMS taped off forever.",
      "BIG TONY: Oh, and swing by your Uncle Dale's. He's been bragging to everybody about you. Using MY bolt cutters, probably.",
    );
  },
};

async function healAnim(ow: Overworld) {
  music(null);
  sfx('heal');
  ow.cameras.main.flash(300, 255, 255, 255);
  await ow.ui.wait(900);
  healParty();
  music(ow.map.music);
}

/** Grow pots: plant a seed, wait a few minutes of play, harvest joints. */
const GROW_MS = 5 * 60 * 1000;

async function pot(ow: Overworld, id: string) {
  const ui = ow.ui;
  const planted = G.grow?.[id];
  if (planted === undefined) {
    if (!G.bag.SEED) {
      await ui.say("An empty pot full of good dirt. You'd need a BAG SEED to grow anything.");
      return;
    }
    const yes = await ui.ask('An empty pot. Plant a BAG SEED?');
    if (yes !== 0) return;
    G.bag.SEED!--;
    G.grow = { ...(G.grow ?? {}), [id]: G.playMs };
    sfx('select');
    await ui.say("You pushed the seed into the dirt. Give it a few minutes under the lamp.");
    return;
  }
  const left = GROW_MS - (G.playMs - planted);
  if (left > 0) {
    const mins = Math.ceil(left / 60000);
    await ui.say(left > GROW_MS / 2 ? `A tiny sprout. About ${mins} more minute${mins === 1 ? '' : 's'}.` : `It's getting big and very smelly. About ${mins} more minute${mins === 1 ? '' : 's'}.`);
    return;
  }
  const n = 2 + Math.floor(Math.random() * 3);
  addItem('JOINT', n);
  const seedBack = Math.random() < 0.5;
  if (seedBack) addItem('SEED', 1);
  delete G.grow[id];
  sfx('levelup');
  await ui.say(`You harvested the plant and rolled ${n} JOINTS!${seedBack ? ' You also saved a BAG SEED.' : ''}`);
}
