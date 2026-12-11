import type { Dir } from '../game/state';
import type { ItemId } from './items';
import type { SpeciesId } from './species';

export interface Warp {
  x: number;
  y: number;
  w?: number;
  h?: number;
  to: string;
  tx: number;
  ty: number;
  /** Facing after arrival. Defaults to the direction you were walking. */
  face?: Dir;
}

export interface TrainerDef {
  cls: string;
  name: string;
  team: [SpeciesId, number][];
  sight: number;
  intro: string[];
  lose: string;
  after: string;
  reward: number;
  boss?: boolean;
}

export interface NpcDef {
  id: string;
  x: number;
  y: number;
  look: string; // a WALKERS key, 'sp:SPECIES' for a drifter, or 'item'
  dir?: Dir;
  talk?: string | string[];
  script?: string;
  trainer?: TrainerDef;
  /** Picked up as an item. */
  item?: ItemId;
  /** Only present while this returns true. */
  when?: (f: Record<string, boolean>) => boolean;
  wander?: boolean;
}

export interface Trigger {
  x: number;
  y: number;
  w?: number;
  h?: number;
  script: string;
  when?: (f: Record<string, boolean>) => boolean;
}

export type EncTime = 'day' | 'night';

export interface Encounters {
  rate: number;
  /** species, min level, max level, weight, and optionally only by day or only at night */
  table: [SpeciesId, number, number, number, EncTime?][];
}

/** The rows of an encounter table that can show up right now. */
export function encountersFor(enc: Encounters, night: boolean) {
  return enc.table.filter((r) => !r[4] || (r[4] === 'night') === night);
}

export interface MapDef {
  id: string;
  name: string;
  indoor: boolean;
  /** One track, or several to pick from each time you arrive. */
  music: string | string[];
  bg: 'park' | 'street' | 'indoor';
  rows: string[];
  warps: Warp[];
  npcs: NpcDef[];
  signs?: { x: number; y: number; text: string; script?: string }[];
  triggers?: Trigger[];
  enc?: Encounters;
  /** A second encounter table for certain areas of the map (x0,y0,x1,y1 inclusive). */
  enc2?: { area: [number, number, number, number]; enc: Encounters };
  /** Items buried in trash piles, dumpsters and bins. Press A facing the spot. */
  hidden?: { x: number; y: number; item: ItemId; n?: number }[];
  /** Heals and respawns here count as this map's "last safe place". */
  respawn?: { map: string; x: number; y: number };
}

const ROUTE1_ENC: Encounters = {
  rate: 0.1,
  table: [
    ['JOE', 2, 4, 25],
    ['GARY', 2, 4, 20, 'day'],
    ['TERRY', 3, 5, 12, 'night'],
    ['LARRY', 4, 5, 3, 'night'],
    ['MO', 2, 4, 15],
    ['PAT', 3, 4, 12],
    ['KENNY', 3, 4, 10],
    ['KYLE', 3, 4, 8],
    ['STAN', 3, 5, 6],
    ['DAVE', 4, 5, 4],
  ],
};

const CAMP_ENC: Encounters = {
  rate: 0.1,
  table: [
    ['MUMBLES', 5, 7, 15],
    ['KENNY', 5, 7, 15],
    ['CAROL', 5, 7, 12],
    ['LISA', 5, 7, 12],
    ['NED', 5, 7, 12],
    ['BEV', 5, 7, 10, 'day'],
    ['MARV', 6, 8, 10, 'night'],
    ['MO', 5, 7, 10],
    ['TERRY', 6, 8, 8],
    ['BETTY', 7, 8, 6],
  ],
};

const LOT_ENC: Encounters = {
  rate: 0.1,
  table: [
    ['DAVE', 6, 8, 15],
    ['CARL', 6, 8, 15],
    ['HANK', 6, 8, 12],
    ['LINDA', 6, 8, 12],
    ['LYLE', 6, 8, 12],
    ['CAL', 6, 8, 10],
    ['DEZ', 6, 8, 10],
    ['PHYLLIS', 7, 8, 6],
    ['SARGE', 7, 8, 4],
    ['GLEN', 7, 8, 4],
    ['LENNY', 7, 8, 9, 'night'],
  ],
};

const UNDERPASS_ENC: Encounters = {
  rate: 0.1,
  table: [
    ['SID', 10, 12, 15],
    ['CLIFF', 10, 13, 12],
    ['MEL', 10, 12, 12],
    ['JUGGALO', 10, 13, 16, 'night'],
    ['PAM', 10, 12, 12],
    ['TRUDY', 11, 13, 10],
    ['STEVE', 11, 13, 10],
    ['KENNY', 11, 13, 8],
    ['NED', 11, 13, 6],
  ],
};

const LOT2_ENC: Encounters = {
  rate: 0.1,
  table: [
    ['BENNY', 10, 12, 15],
    ['DWIGHT', 10, 12, 15],
    ['PAM', 10, 12, 12],
    ['SID', 10, 12, 12],
    ['MO', 10, 12, 10],
    ['LISA', 10, 12, 10],
    ['DWAYNE', 11, 13, 8],
    ['MEL', 11, 13, 6],
    ['TERRY', 11, 13, 8, 'night'],
  ],
};

export const MAPS: Record<string, MapDef> = {
  home: {
    id: 'home',
    name: 'YOUR TRAILER',
    indoor: true,
    music: 'inside',
    bg: 'indoor',
    rows: [
      '#w##w###w#',
      'B.-----KSF',
      '..-----...',
      '..-cc--...',
      '..-V---.t.',
      '.........C',
      '....M.....',
    ],
    warps: [{ x: 4, y: 6, to: 'park', tx: 4, ty: 4, face: 'down' }],
    npcs: [{ id: 'mom', x: 7, y: 2, look: 'mom', dir: 'left', script: 'mom' }],
    signs: [
      { x: 3, y: 4, text: "It's a TV. Judge Joanne is on. Somebody's getting sued over a pit bull." },
      { x: 0, y: 1, text: "Your bed. It's more of a futon. It's more of a pile." },
      { x: 9, y: 1, text: 'The fridge has mustard, half a Mountain Dew, and a note that says "DONT".' },
      { x: 8, y: 1, text: 'The stove has never been used for cooking. Only for lighting things.' },
      { x: 8, y: 4, text: 'A stack of overdue bills. Somebody drew a smiley face on one.' },
    ],
  },

  park: {
    id: 'park',
    name: 'PINE ACRES TRAILER PARK',
    indoor: false,
    music: ['park', 'park2'],
    bg: 'park',
    rows: [
      'TTTTTTTTTT::::TTTTTTTTTT',
      'T.........::::.........T',
      'T.RRRRR...::::...QQQQQ.T',
      'T.wWdWw...::::...yYeYy.T',
      'T.,..m....::::.......P,T',
      'T.c..o....::::..o.....bT',
      'T::::::::::::::::::::::T',
      'T::::::::::::::::::::::T',
      'T.....,.::.......,.....T',
      'T.QQQQQ.::..RRRRR..%%..T',
      'T.yYeYy.::..wWdWw..%F..T',
      'T.o.....::.....c.......T',
      'T#qp....::...P..QQQQQ..T',
      'T..#....::......yYeYy..T',
      'T..5....::.....,.......T',
      'TTTTTTTTTTTTTTTTTTTTTTTT',
    ],
    warps: [
      { x: 4, y: 3, to: 'home', tx: 4, ty: 6, face: 'up' },
      { x: 19, y: 3, to: 'dale', tx: 4, ty: 6, face: 'up' },
      { x: 4, y: 10, to: 'granny', tx: 3, ty: 5, face: 'up' },
      { x: 14, y: 10, to: 'hick', tx: 3, ty: 5, face: 'up' },
      { x: 18, y: 13, to: 'lab', tx: 3, ty: 5, face: 'up' },
      { x: 10, y: 0, w: 4, to: 'route1', tx: 8, ty: 28 },
    ],
    npcs: [
      { id: 'park_kid', x: 7, y: 13, look: 'kid', dir: 'up', wander: true, talk: "My mom says if I don't stop running around she's gonna sell me to Uncle Dale for scrap." },
      { id: 'park_hick', x: 16, y: 7, look: 'hick', dir: 'left', wander: true, talk: ['Them people out on Rail Yard Road?', "Hang out in the weeds long enough and one'll jump right out at ya.", "Wear 'em down first, THEN bag 'em. That's just manners."] },
      { id: 'park_bum', x: 21, y: 12, look: 'bum', dir: 'down', talk: "I'm not homeless, I'm house-optional." },
      { id: 'it_p_van', x: 1, y: 14, look: 'item', item: 'VAN' },
    ],
    hidden: [{ x: 19, y: 9, item: 'SACK', n: 2 }],
    signs: [
      { x: 5, y: 4, text: 'Mailbox: "OCCUPANT". Also a court summons. Also a Little Caesars coupon.' },
      { x: 13, y: 12, text: 'A pink lawn flamingo. Somebody gave it a cigarette.' },
      { x: 17, y: 13, text: 'The windows are covered in tinfoil and the trailer is hissing. A sign says "NOT A METH LAB".' },
    ],
    triggers: [{ x: 10, y: 1, w: 4, script: 'need_starter', when: (f) => !f.starter }],
  },

  lab: {
    id: 'lab',
    name: 'NOT A METH LAB',
    indoor: true,
    music: 'lab',
    bg: 'indoor',
    rows: [
      '#w###w##',
      'HH,,,,HI',
      ',,,,,,,,',
      ',m,,,,x,',
      ',,,,,,,,',
      ',,,M,,,,',
    ],
    warps: [{ x: 3, y: 5, to: 'park', tx: 18, ty: 14, face: 'down' }],
    npcs: [
      {
        id: 'tr_cook', x: 4, y: 1, look: 'dale', dir: 'down',
        trainer: { cls: 'COOK', name: 'LARRY', team: [['KENNY', 5], ['LARRY', 5]], sight: 3, intro: ['WHOA. Shut the door! Do you have ANY idea how volatile this is?!'], lose: 'Fine. Fine! Just do not touch the blue stuff.', after: "This is a perfectly legal chemistry hobby. I'm making... soap.", reward: 200 },
      },
      { id: 'tut_tweaker', x: 6, y: 4, look: 'bum', dir: 'left', script: 'tutor' },
    ],
    signs: [
      { x: 0, y: 1, text: 'Beakers, tubes and a hot plate. Everything is labelled "SOAP".' },
      { x: 7, y: 1, text: 'A propane tank with a smiley face drawn on it. It is not smiling back.' },
    ],
  },

  dale: {
    id: 'dale',
    name: "UNCLE DALE'S TRAILER",
    indoor: true,
    music: 'inside',
    bg: 'indoor',
    rows: [
      '#w##w###w#',
      'V,,,,,,,KF',
      ',,,,,,,,,,',
      ',,,,,,,,,,',
      ',cc,,,,,,x',
      ',,,,,,,,,,',
      ',,,,M,,,,,',
    ],
    warps: [{ x: 4, y: 6, to: 'park', tx: 19, ty: 4, face: 'down' }],
    npcs: [
      { id: 'dale', x: 5, y: 2, look: 'dale', dir: 'down', script: 'dale' },
      { id: 'st_WILLIE', x: 3, y: 3, look: 'sp:WILLIE', dir: 'down', script: 'starter', when: (f) => !f.starter },
      { id: 'st_AMOS', x: 5, y: 3, look: 'sp:AMOS', dir: 'down', script: 'starter', when: (f) => !f.starter },
      { id: 'st_PETE', x: 7, y: 3, look: 'sp:PETE', dir: 'down', script: 'starter', when: (f) => !f.starter },
      { id: 'rival', x: 8, y: 5, look: 'rival', dir: 'left', script: 'rival_wait', when: (f) => !f.rival1 },
    ],
    signs: [
      { x: 0, y: 1, text: 'The TV is playing a 24-hour pawn shop channel.' },
      { x: 9, y: 4, text: 'Pizza boxes stacked to the ceiling. One of them is load-bearing.' },
    ],
  },

  granny: {
    id: 'granny',
    name: "MEEMAW'S TRAILER",
    indoor: true,
    music: 'inside',
    bg: 'indoor',
    rows: [
      '#w###w#',
      'p.---.B',
      '..-r-..',
      '..---.t',
      'c.....C',
      '...M...',
    ],
    warps: [{ x: 3, y: 5, to: 'park', tx: 4, ty: 11, face: 'down' }],
    npcs: [{ id: 'granny', x: 5, y: 2, look: 'granny', dir: 'down', script: 'granny' }],
  },

  hick: {
    id: 'hick',
    name: "CLETUS'S TRAILER",
    indoor: true,
    music: 'inside',
    bg: 'indoor',
    rows: [
      '#w###w#',
      'V,,,,xx',
      ',,,,,,x',
      ',cc,,,,',
      ',,,,,,m',
      ',,,M,,,',
    ],
    warps: [{ x: 3, y: 5, to: 'park', tx: 14, ty: 11, face: 'down' }],
    npcs: [
      { id: 'cletus', x: 4, y: 2, look: 'hick', dir: 'down', script: 'cletus' },
      { id: 'tut_drunk', x: 3, y: 3, look: 'bum', dir: 'left', script: 'tutor' },
    ],
  },

  route1: {
    id: 'route1',
    name: 'RAIL YARD ROAD',
    indoor: false,
    music: ['route', 'route2', 'camp'],
    bg: 'park',
    rows: [
      'TTTTTTTT::::TTTTTTTT',
      'T"""....::::...""".T',
      'T""""...::::..""""bT',
      'T""""...::::..""""bT',
      'T""""....::...""""TT',
      'T.u..v...::.......%T',
      'T..%..S..::...F....T',
      '#########::#########',
      '+++++++++++++++[]+++',
      '#########::#########',
      'T..5.D...::........T',
      'T~~~.....::..""""""T',
      'T~~~~....::..""""""T',
      'T~~~~~...::..""""""T',
      'T~~~~~...::..""""""T',
      'T~~~~....::........T',
      'T~~~.....::....%...T',
      'T.....a..::.444444.T',
      'T"""""...::...qp...T',
      'T"""""...::........T',
      'T"""""...::...T.T..T',
      'T........::........T',
      'T44b4444.:::::::...T',
      'T..b..u....v...:...T',
      'T......"""""...:...T',
      'T..o...""""""..:...T',
      'T......""""""..:...T',
      'T.....,"""""...:...T',
      'T.......::::::::...T',
      'TTTTTTTT::::TTTTTTTT',
    ],
    warps: [
      { x: 8, y: 29, w: 4, to: 'park', tx: 10, ty: 1 },
      { x: 8, y: 0, w: 4, to: 'town', tx: 14, ty: 24 },
    ],
    npcs: [
      {
        id: 'tr_cletus2', x: 4, y: 21, look: 'hick', dir: 'right',
        trainer: { cls: 'REDNECK', name: 'JIMBO', team: [['JOE', 3], ['PAT', 3]], sight: 5, intro: ['Hey! You lookin\' at my crew?'], lose: 'Aw, shoot. Mama said I should\'ve been a plumber.', after: 'My crew\'s just tired. They had a big day of not working.', reward: 60 },
      },
      {
        id: 'tr_marge', x: 12, y: 16, look: 'nun', dir: 'left',
        trainer: { cls: 'CHURCH LADY', name: 'MARGE', team: [['GARY', 5]], sight: 3, intro: ['Young one! Have you accepted a free pamphlet?'], lose: 'Lord, give me patience. And a better fighter.', after: 'Gary is a project. We are all projects.', reward: 90 },
      },
      {
        id: 'tr_rusty', x: 14, y: 5, look: 'bum2', dir: 'left',
        trainer: { cls: 'SCRAPPER', name: 'RUSTY', team: [['STAN', 5], ['JOE', 4]], sight: 4, intro: ['This is MY stretch of track! All the copper here is mine!'], lose: 'Fine! Take the copper! There is no copper!', after: 'I already stripped this whole road. Twice.', reward: 80 },
      },
      { id: 'r1_barrel', x: 13, y: 6, look: 'bum', dir: 'right', talk: ['Cold out, huh? This barrel\'s been burning since 2009.', 'Nobody knows what\'s in it. It just keeps going.'] },
      { id: 'it_r1_sack', x: 1, y: 17, look: 'item', item: 'SACK' },
      { id: 'it_r1_burrito', x: 18, y: 1, look: 'item', item: 'BURRITO' },
      { id: 'it_r1_salts', x: 17, y: 25, look: 'item', item: 'SALTS' },
      { id: 'it_r1_scratch', x: 1, y: 10, look: 'item', item: 'SCRATCHER' },
    ],
    hidden: [
      { x: 3, y: 6, item: 'SACK', n: 3 },
      { x: 15, y: 16, item: 'ENERGY' },
      { x: 5, y: 10, item: 'FORTY', n: 2 },
    ],
    signs: [
      { x: 6, y: 6, text: 'RAIL YARD ROAD\nNorth: GRIMSBY\nSouth: PINE ACRES TRAILER PARK' },
      { x: 15, y: 8, text: '', script: 'boxcar' },
      { x: 16, y: 8, text: '', script: 'boxcar' },
    ],
    enc: ROUTE1_ENC,
  },

  town: {
    id: 'town',
    name: 'GRIMSBY',
    indoor: false,
    music: ['town', 'town2', 'corner'],
    bg: 'street',
    rows: [
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
      'T______________________________T',
      'T_hhhhhh__jjjjjj__MMMMM__ZZZZZ_T',
      'T_hhhhhh__jjjjjj__MMMMM__ZZZZZ_T',
      'T_NBkBNB__NBgBNB__BNGNB__HJHJH_T',
      'T_BNBEBN__BNBEBN__BBEBB__HJOJH_T',
      'T__l________L___l______t______lT',
      'T_______f______________________T',
      '------CC------------------------',
      '======CC========================',
      'T______________II______________T',
      'T:::::::::::::_|=_=============T',
      'Tu"""""v""""":_|=_=nnnnnDDnnnn=T',
      'T:""""":""""":_|=_=nnnnn==nnnn=T',
      'T:""""":""""":_|=_=nnnnn==nnnn=T',
      'T:"""""::::::u_|=_=============T',
      'Ta:::::F::::F:_|=_nnnnn=xD====DT',
      'T:"""""":"""":_|=_nnnnn========T',
      'T:"""""":"""":_|=_nnnnnDZZZZZ==T',
      'T:"""""":"""":_|=_nnnnn=ZZZZZ==T',
      'T:"""""":"""":_|=_nnnnn=HJHJH==T',
      'T##"""""v::::x_|=_nnnnn=HJOJH==T',
      'T.5:::::::::::_|=______________T',
      'TTTTTTTTTTTTTT_|=_TTTTTTTT0TTTTT',
      'TTTTTTTTTTTTTT_|=_TTTTT:::::TTTT',
      'TTTTTTTTTTTTTT_|=_TTTTT:::::TTTT',
    ],
    warps: [
      { x: 14, y: 25, w: 4, to: 'route1', tx: 8, ty: 1 },
      { x: 5, y: 5, to: 'soup', tx: 4, ty: 6, face: 'up' },
      { x: 13, y: 5, to: 'gas', tx: 4, ty: 6, face: 'up' },
      { x: 20, y: 5, to: 'skate', tx: 4, ty: 6, face: 'up' },
      { x: 27, y: 5, to: 'trap', tx: 5, ty: 11, face: 'up' },
      { x: 26, y: 21, to: 'grow', tx: 4, ty: 6, face: 'up' },
      { x: 31, y: 8, h: 2, to: 'bottoms', tx: 1, ty: 8 },
    ],
    npcs: [
      { id: 'it_town_nook1', x: 25, y: 24, look: 'item', item: 'DEFIB' },
      { id: 'it_town_nook2', x: 27, y: 25, look: 'item', item: 'CASSEROLE' },
      { id: 'cop', x: 28, y: 8, look: 'cop', dir: 'left', script: 'cop', when: (f) => !f.badge1 },
      { id: 'cop2', x: 28, y: 9, look: 'cop', dir: 'left', script: 'cop', when: (f) => !f.badge1 },
      { id: 'cop3', x: 28, y: 7, look: 'cop', dir: 'down', script: 'cop', when: (f) => !!f.badge1 },
      { id: 't_preacher', x: 9, y: 6, look: 'preacher', dir: 'down', talk: ['THE END IS NEAR!', '...Not, like, today. But near. Ish.'] },
      { id: 't_skater', x: 22, y: 7, look: 'skater', dir: 'left', wander: true, talk: ["Big Tony runs that trap house. Beat him and the whole block'll respect you.", 'Pawn & Skate sells boards. Hold on, you walk EVERYWHERE? Gross.'] },
      { id: 't_granny', x: 4, y: 7, look: 'granny', dir: 'down', talk: ['The soup kitchen will patch your crew up for free.', "Sister Agnes doesn't ask questions. She's seen everything."] },
      { id: 'dealer', x: 13, y: 11, look: 'thug', dir: 'right', script: 'dealer' },
      { id: 't_camp', x: 4, y: 16, look: 'bum', dir: 'right', wander: true, talk: ["Welcome to Tent City. Population: depends who's awake.", "Walk through the camp and somebody's gonna get in your face. That's how you meet people here."] },
      {
        id: 'tr_dre', x: 8, y: 15, look: 'thug', dir: 'left',
        trainer: { cls: 'HUSTLER', name: 'DRE', team: [['MARV', 7], ['KENNY', 7]], sight: 4, intro: ["Five bucks says you can't find the queen."], lose: 'Man, you hustled the hustler.', after: 'Marv says the queen was in my pocket the whole time.', reward: 120 },
      },
      {
        id: 'tr_corner', x: 18, y: 11, look: 'thug2', dir: 'down',
        trainer: { cls: 'CORNER BOY', name: 'TRAY', team: [['DEZ', 8], ['GLEN', 8]], sight: 3, intro: ["This my corner. You buyin' or you leavin'?"], lose: "Aight. Aight. You can stand here.", after: "Dez is the one sellin'. I'm just the one standin'.", reward: 150 },
      },
      {
        id: 'tr_kyle', x: 27, y: 15, look: 'skater', dir: 'left',
        trainer: { cls: 'SKATE RAT', name: 'KYLE', team: [['DAVE', 6], ['CARL', 6]], sight: 4, intro: ['Duuude. This lot is OUR spot.'], lose: 'Gnarly. Bogus, but gnarly.', after: "We're not loitering, we're skating. Without boards.", reward: 110 },
      },
      { id: 'it_t_tape', x: 5, y: 22, look: 'item', item: 'TAPE' },
      { id: 'it_t_shiv', x: 1, y: 22, look: 'item', item: 'SHIV' },
      { id: 'it_t_energy', x: 30, y: 21, look: 'item', item: 'ENERGY' },
      { id: 'it_t_seed', x: 12, y: 17, look: 'item', item: 'SEED' },
    ],
    signs: [
      { x: 4, y: 5, text: 'ST. AGNES SOUP KITCHEN\nFree food! Free healing! No refunds.' },
      { x: 6, y: 5, text: 'ST. AGNES SOUP KITCHEN\nFree food! Free healing! No refunds.' },
      { x: 12, y: 5, text: 'GAS-N-GO\nOpen 24/7. Bathroom key on a hubcap.' },
      { x: 14, y: 5, text: 'GAS-N-GO\nOpen 24/7. Bathroom key on a hubcap.' },
      { x: 19, y: 5, text: 'PAWN & SKATE\nWe buy gold. We sell boards. We ask nothing.' },
      { x: 21, y: 5, text: 'PAWN & SKATE\nWe buy gold. We sell boards. We ask nothing.' },
      { x: 26, y: 5, text: 'Spray-painted on the porch: "NO COPS NO SOLICITORS NO JEHOVAH". Underneath: "BIG TONY".' },
      { x: 28, y: 5, text: 'Spray-painted on the porch: "NO COPS NO SOLICITORS NO JEHOVAH". Underneath: "BIG TONY".' },
      { x: 25, y: 21, text: 'The windows are blacked out and the house is humming. It smells like a skunk got into a Grateful Dead concert.' },
      { x: 27, y: 21, text: 'The windows are blacked out and the house is humming. It smells like a skunk got into a Grateful Dead concert.' },
    ],
    triggers: [],
    hidden: [
      { x: 23, y: 6, item: 'SEED' },
      { x: 25, y: 12, item: 'JOINT', n: 2 },
      { x: 30, y: 16, item: 'LOKO' },
    ],
    enc: CAMP_ENC,
    enc2: { area: [18, 11, 30, 22], enc: LOT_ENC },
  },

  skate: {
    id: 'skate',
    name: 'PAWN & SKATE',
    indoor: true,
    music: 'shop',
    bg: 'indoor',
    rows: [
      '#U#w#U#w#',
      '.........',
      'zz$zzZ.Z.',
      '.........',
      '.c.....p.',
      '.........',
      '....M....',
    ],
    warps: [{ x: 4, y: 6, to: 'town', tx: 20, ty: 6, face: 'down' }],
    npcs: [
      { id: 'skateclerk', x: 2, y: 1, look: 'skater', dir: 'down', script: 'skateshop' },
      { id: 'skate_guy', x: 6, y: 4, look: 'hick', dir: 'left', wander: true, talk: "I pawned my wedding ring here. Then I bought it back. Then I pawned it again. It's like a savings account." },
      { id: 'tut_fence', x: 8, y: 5, look: 'thug2', dir: 'left', script: 'tutor' },
    ],
    signs: [
      { x: 1, y: 0, text: 'A wall of skateboards. Three of them still have the price tag from 1997.' },
      { x: 5, y: 0, text: 'A wall of skateboards. Three of them still have the price tag from 1997.' },
      { x: 5, y: 2, text: 'A glass case of rings, watches and a single prosthetic leg.' },
    ],
  },

  grow: {
    id: 'grow',
    name: 'THE GROW HOUSE',
    indoor: true,
    music: 'grow',
    bg: 'indoor',
    rows: [
      '#w#####w#',
      'G,G,G,G,G',
      ',,,,,,,,,',
      'g,g,g,,,,',
      ',,,,,,,,x',
      ',,,,,,,,,',
      ',,,,M,,,,',
    ],
    warps: [{ x: 4, y: 6, to: 'town', tx: 26, ty: 22, face: 'down' }],
    npcs: [
      {
        id: 'tr_grower', x: 7, y: 3, look: 'hick', dir: 'left',
        trainer: { cls: 'GROWER', name: 'SKUNK', team: [['KYLE', 8], ['NED', 9]], sight: 3, intro: ["Whoa whoa whoa. Close the door, you're letting the vibes out."], lose: "Heavy, man. Okay. Use the empty pots, I don't care.", after: 'Drop a BAG SEED in one of those empty pots. Come back in a bit and boom: joints.', reward: 140 },
      },
      { id: 'tut_stoner', x: 7, y: 5, look: 'skater', dir: 'left', script: 'tutor' },
    ],
    signs: [
      { x: 0, y: 3, text: '', script: 'pot0' },
      { x: 2, y: 3, text: '', script: 'pot1' },
      { x: 4, y: 3, text: '', script: 'pot2' },
      { x: 0, y: 1, text: 'A very healthy plant under a very hot lamp. It is not a tomato.' },
      { x: 8, y: 4, text: 'Pizza boxes and a fan pointed at nothing.' },
    ],
  },

  soup: {
    id: 'soup',
    name: 'ST. AGNES SOUP KITCHEN',
    indoor: true,
    music: 'soup',
    bg: 'indoor',
    rows: [
      '#w##w##w#',
      '.........',
      'zzzPzzzzL',
      '.........',
      '.t..t..t.',
      '.C..C..C.',
      '....M....',
    ],
    warps: [{ x: 4, y: 6, to: 'town', tx: 5, ty: 6, face: 'down' }],
    npcs: [
      { id: 'agnes', x: 3, y: 1, look: 'nun', dir: 'down', script: 'heal' },
      { id: 'soup_bum', x: 1, y: 3, look: 'bum2', dir: 'down', talk: "Wednesday is meatloaf day. Nobody knows what's in the meatloaf. Nobody asks." },
      { id: 'soup_lady', x: 7, y: 3, look: 'granny', dir: 'down', talk: 'That payphone in the corner connects to your STORAGE UNIT. Don\'t ask how. It\'s a very old payphone.' },
    ],
    signs: [{ x: 8, y: 2, text: '', script: 'storage' }],
    respawn: { map: 'soup', x: 4, y: 3 },
  },

  gas: {
    id: 'gas',
    name: 'GAS-N-GO',
    indoor: true,
    music: 'shop',
    bg: 'indoor',
    rows: [
      '#w##w##w#',
      'ZZZ...ZZZ',
      '.........',
      'zz$z.ZZ.Z',
      '.........',
      '.........',
      '....M....',
    ],
    warps: [{ x: 4, y: 6, to: 'town', tx: 13, ty: 6, face: 'down' }],
    npcs: [
      { id: 'clerk', x: 1, y: 2, look: 'clerk', dir: 'down', script: 'shop' },
      { id: 'gas_guy', x: 6, y: 5, look: 'hick', dir: 'up', wander: true, talk: "They got a hot dog roller in the back. Them dogs have been rollin' since the Super Bowl." },
    ],
    signs: [],
  },

  trap: {
    id: 'trap',
    name: "BIG TONY'S TRAP HOUSE",
    indoor: true,
    music: 'trap',
    bg: 'indoor',
    rows: [
      '#w#####w###',
      'm,,,c,,,,,x',
      ',,,,c,,,,,,',
      'x,,,,,,,,,m',
      ',,,,,,,,,,,',
      '###,,,,,###',
      ',,,,,,,,,,,',
      ',,m,,,,,x,,',
      ',,,,,,,,,,,',
      'xx,,,,,,,,x',
      ',,,,,,,,,,,',
      ',,,,,M,,,,,',
    ],
    warps: [{ x: 5, y: 11, to: 'town', tx: 27, ty: 6, face: 'down' }],
    npcs: [
      {
        id: 'tr_mikey', x: 3, y: 8, look: 'thug', dir: 'right',
        trainer: { cls: 'LOOKOUT', name: 'LIL MIKEY', team: [['LENNY', 9]], sight: 3, intro: ['Yo! Who let you in?! Lenny, get \'em!'], lose: 'Big Tony gon\' kill me.', after: "I'm not even supposed to be on this shift.", reward: 150 },
      },
      {
        id: 'tr_jay', x: 7, y: 6, look: 'thug2', dir: 'left',
        trainer: { cls: 'CORNER BOY', name: 'JAY', team: [['KENNY', 8], ['LISA', 9]], sight: 3, intro: ['You tryna see Tony? You gotta see ME first.'], lose: "A'ight, a'ight. Go 'head. Your funeral.", after: "Tony's in the back. He's been waiting for somebody like you. Or a pizza.", reward: 160 },
      },
      {
        id: 'tony', x: 5, y: 2, look: 'tony', dir: 'down',
        trainer: {
          cls: 'BOSS', name: 'BIG TONY', boss: true, team: [['DEZ', 9], ['GLEN', 9], ['TANK', 11]], sight: 0,
          intro: ['So. You\'re the kid from the trailer park bagging bums all over town.', 'This is MY block. Everybody on it works for me.', "Show me what your crew's got, and maybe I'll let you keep it."],
          lose: "...Hah! Okay, kid. Okay. You got real cred.",
          after: 'Take that CORNER CRED and get outta my house. Tell your Uncle Dale he still owes me forty bucks.',
          reward: 1300,
        },
      },
    ],
    signs: [{ x: 4, y: 1, text: 'A couch with no cushions. The cushions are in the walls, as insulation.' }],
  },
  bottoms: {
    id: 'bottoms',
    name: 'THE BOTTOMS',
    indoor: false,
    music: ['bottoms', 'corner'],
    bg: 'street',
    rows: [
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
      'T______________________________T',
      'T_rrrrr_rrrrr_rrrrrrr_AAAAA_%D_T',
      'T_rrrrr_rrrrr_rrrrrrr_AAAAA____T',
      'T_BNBNB_BJBJB_BNBNBNB_sssss____T',
      'T_NBEBN_BJBJB_NBBEBBN_NNENN_m__T',
      'T__l_________f___________l_____T',
      'T______________________________T',
      '--------------------------------',
      '================================',
      'T______________________________T',
      'T_AAAAA_AAAAA_VVVVVVVVVVVVVVVVVT',
      'T_AAAAA_AAAAA_VVVVVVVVVVVVVVVVVT',
      'T_BzBzB_BNBNB_UUUUUUUUUUUUUUUU#T',
      'T_NBEBN_NBEBN_UUKU11UUKUU11UKU#T',
      'T_____________UUU112UUU1UU2U1U#T',
      'T.:::::o:::.._U1UUUU3UU11UUUUU#T',
      'T.:c""""::%.._UUKU1UUUKUUU1UKU#T',
      'T.."""F""::.._UUU11UUUU12UUU1U#T',
      'T.o:"""""::.b_1UUUUU211UUUU3UU#T',
      'T#.::""""::.._UUKU1UUUKU1UUUK1#T',
      'T.%:::o:::::._U1UUU21UUUU11UUU#T',
      'T.5.........._UUU11UUUUUUUUU1x#T',
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    ],
    warps: [
      { x: 0, y: 8, h: 2, to: 'town', tx: 30, ty: 8 },
      { x: 4, y: 5, to: 'row1', tx: 3, ty: 5, face: 'up' },
      { x: 17, y: 5, to: 'slum', tx: 5, ty: 11, face: 'up' },
      { x: 24, y: 5, to: 'bodega', tx: 4, ty: 6, face: 'up' },
      { x: 4, y: 14, to: 'tattoo', tx: 3, ty: 5, face: 'up' },
      { x: 10, y: 14, to: 'clinic', tx: 4, ty: 6, face: 'up' },
      { x: 31, y: 8, h: 2, to: 'railyard', tx: 1, ty: 8 },
    ],
    npcs: [
      { id: 'b_greeter', x: 3, y: 7, look: 'bum2', dir: 'right', talk: ["Welcome to THE BOTTOMS. Lowest point in the county. Water runs downhill, and so does everything else.", 'The guy who owns all the row houses is a slumlord named SAL. Rent is due every day. Nothing ever gets fixed.'] },
      { id: 'b_porch', x: 12, y: 6, look: 'granny', dir: 'down', talk: ["Somebody stole my packages again. All four of 'em. I didn't even order anything."] },
      { id: 'b_moped', x: 25, y: 7, look: 'hick', dir: 'left', wander: true, talk: ["They say there's a whole camp under the overpass. You hear 'em at night, singing. Badly."] },
      {
        id: 'tr_ricky', x: 8, y: 7, look: 'bum', dir: 'down',
        trainer: { cls: 'SQUATTER', name: 'RICKY', team: [['SID', 12], ['PAM', 12]], sight: 3, intro: ['This sidewalk is occupied! I been standin\' here thirty days. That makes it MINE.'], lose: "Fine. I'll go squat somewhere else. Like that other spot right there.", after: "Possession is nine tenths of the law. I'm workin' on the other tenth.", reward: 240 },
      },
      {
        id: 'tr_gus', x: 22, y: 15, look: 'bum2', dir: 'left',
        trainer: { cls: 'BRIDGE TROLL', name: 'GUS', team: [['TRUDY', 13], ['CLIFF', 13]], sight: 4, intro: ['Nobody crosses under MY bridge without payin\' the toll!'], lose: 'Okay, okay. Toll waived. This one time.', after: 'Trudy taught me the troll toll. Trudy taught me everything.', reward: 260 },
      },
      {
        id: 'tr_doobie', x: 26, y: 19, look: 'juggalo', dir: 'left',
        trainer: { cls: 'JUGGALO', name: 'DOOBIE', team: [['JUGGALO', 13], ['JUGGALO', 14]], sight: 3, intro: ['WHOOP WHOOP! You wanna get sprayed, ninja?! ...I mean, with soda.'], lose: 'Magic. Absolute magic. How did you even DO that.', after: 'Me and my cousin are family. Like, actually. We are cousins.', reward: 250 },
      },
      { id: 'b_guard1', x: 29, y: 8, look: 'goon', dir: 'left', script: 'bridge_guard', when: (f) => !f.badge2 },
      { id: 'b_guard2', x: 29, y: 9, look: 'goon', dir: 'left', script: 'bridge_guard', when: (f) => !f.badge2 },
      { id: 'rival2', x: 16, y: 16, look: 'rival', dir: 'left', script: 'rival2', when: (f) => !!f.badge1 && !f.rival2 },
      { id: 'it_b_flask', x: 12, y: 22, look: 'item', item: 'FLASK' },
      { id: 'it_b_energy', x: 29, y: 13, look: 'item', item: 'ENERGY' },
      { id: 'it_b_van', x: 1, y: 16, look: 'item', item: 'VAN' },
      { id: 'it_b_casserole', x: 1, y: 22, look: 'item', item: 'CASSEROLE' },
    ],
    hidden: [
      { x: 10, y: 17, item: 'DEFIB' },
      { x: 29, y: 2, item: 'CASSEROLE' },
    ],
    signs: [
      { x: 9, y: 5, text: 'CONDEMNED. Someone has crossed it out and written "NEGOTIABLE".' },
      { x: 11, y: 5, text: 'CONDEMNED. Someone has crossed it out and written "NEGOTIABLE".' },
      { x: 15, y: 5, text: "SAL'S PROPERTIES\nRent due: today. And tomorrow. No pets, no guests, no complaints." },
      { x: 19, y: 5, text: "SAL'S PROPERTIES\nRent due: today. And tomorrow. No pets, no guests, no complaints." },
      { x: 23, y: 5, text: 'LUCKY STAR DELI & GROCERY\nCold beer. Hot sandwiches. Mean cat.' },
      { x: 25, y: 5, text: 'LUCKY STAR DELI & GROCERY\nCold beer. Hot sandwiches. Mean cat.' },
      { x: 3, y: 13, text: 'INK HOLE TATTOO\nWalk-ins welcome. Spelling not guaranteed.' },
      { x: 5, y: 13, text: 'INK HOLE TATTOO\nWalk-ins welcome. Spelling not guaranteed.' },
      { x: 9, y: 14, text: 'BOTTOMS FREE CLINIC\nNo insurance? No problem. No doctor? Also no problem.' },
      { x: 11, y: 14, text: 'BOTTOMS FREE CLINIC\nNo insurance? No problem. No doctor? Also no problem.' },
    ],
    triggers: [{ x: 14, y: 13, h: 10, script: 'rival2', when: (f) => !!f.badge1 && !f.rival2 }],
    enc: UNDERPASS_ENC,
    enc2: { area: [1, 16, 12, 22], enc: LOT2_ENC },
  },

  row1: {
    id: 'row1',
    name: 'ROW HOUSE',
    indoor: true,
    music: 'inside',
    bg: 'indoor',
    rows: [
      '#w###w#',
      'V,,,,,B',
      ',,,,,,,',
      ',cc,,,t',
      ',,,,,,,',
      ',,,M,,,',
    ],
    warps: [{ x: 3, y: 5, to: 'bottoms', tx: 4, ty: 6, face: 'down' }],
    npcs: [{ id: 'miss_dot', x: 4, y: 2, look: 'granny', dir: 'down', script: 'miss_dot' }],
    signs: [{ x: 0, y: 1, text: 'A TV with a coat hanger for an antenna. It only gets the weather channel and one preacher.' }],
  },

  slum: {
    id: 'slum',
    name: "SAL'S PROPERTIES",
    indoor: true,
    music: 'trap',
    bg: 'indoor',
    rows: [
      '#w###w###w#',
      'Z,,,,,,,,,Z',
      ',,,,,,,,,,,',
      'B,,,,,,,,,B',
      '###,,,,,###',
      ',,,,,,,,,,,',
      'c,,,,,,,,,t',
      '###,,,,,###',
      ',,,,,,,,,,,',
      'x,,,,,,,,,K',
      ',,,,,,,,,,,',
      ',,,,,M,,,,,',
    ],
    warps: [{ x: 5, y: 11, to: 'bottoms', tx: 17, ty: 6, face: 'down' }],
    npcs: [
      {
        id: 'tr_darnell', x: 3, y: 8, look: 'thug', dir: 'right',
        trainer: { cls: 'TENANT', name: 'DARNELL', team: [['DWIGHT', 14], ['BENNY', 14]], sight: 3, intro: ["You here to fix the sink? No? Then you're here to fight."], lose: "Figures. Nothin' in this building works. Including me.", after: "The sink's been dripping since 2015. Sal says it's 'a water feature'.", reward: 280 },
      },
      {
        id: 'tr_pearl', x: 7, y: 5, look: 'granny', dir: 'left',
        trainer: { cls: 'TENANT', name: 'MS. PEARL', team: [['DWAYNE', 15], ['STEVE', 14]], sight: 3, intro: ['Forty years in this building, child. I have outlived three landlords. Sal is next.'], lose: 'Mm-hm. You got spirit. Go give that man a piece of it.', after: 'Tell Sal I want my security deposit. From 1984.', reward: 300 },
      },
      {
        id: 'tr_hector', x: 8, y: 9, look: 'super', dir: 'left',
        trainer: { cls: 'SUPER', name: 'HECTOR', team: [['CLIFF', 14], ['SID', 15]], sight: 2, intro: ["I'm the super. I don't fix things. I fight people who want things fixed."], lose: 'Okay. I will put in a work order. It will be ignored.', after: 'The boiler is held together with duct tape and prayer. Mostly duct tape.', reward: 280 },
      },
      {
        id: 'sal', x: 5, y: 2, look: 'slumlord', dir: 'down',
        trainer: {
          cls: 'SLUMLORD', name: 'SAL', boss: true, team: [['TRUDY', 16], ['CLIFF', 16], ['STEVE', 17], ['ADVERSE', 19]], sight: 0,
          intro: ["Well, well. A new tenant. Rent's due.", 'Everything in the Bottoms belongs to me. The houses, the bridge, the rats. Especially the rats.', "You want respect down here? You're gonna have to EVICT me."],
          lose: '...You beat me? In MY building? That is a lease violation.',
          after: "Take the SECURITY DEPOSIT and get out. You'll never get the real one back. Nobody ever does.",
          reward: 2200,
        },
      },
    ],
    signs: [
      { x: 0, y: 1, text: 'A shelf of binders labelled EVICTIONS A-M, EVICTIONS N-Z and EVICTIONS (FUN).' },
      { x: 10, y: 1, text: 'A framed photo of SAL shaking hands with SAL.' },
    ],
  },

  bodega: {
    id: 'bodega',
    name: 'LUCKY STAR DELI',
    indoor: true,
    music: 'shop',
    bg: 'indoor',
    rows: [
      '#I#w#I#w#',
      '.........',
      'zz$zz.I.I',
      '.........',
      '.p.....I.',
      '.........',
      '....M....',
    ],
    warps: [{ x: 4, y: 6, to: 'bottoms', tx: 24, ty: 6, face: 'down' }],
    npcs: [
      { id: 'deli', x: 2, y: 1, look: 'clerk2', dir: 'down', script: 'bodega' },
      { id: 'deli_guy', x: 6, y: 4, look: 'bum', dir: 'left', wander: true, talk: ["The cat runs this store. The guy at the counter just works for the cat."] },
    ],
    signs: [
      { x: 6, y: 2, text: 'A cooler of tallboys. One door is held shut with a bungee cord.' },
      { x: 8, y: 2, text: 'A cooler of tallboys. One door is held shut with a bungee cord.' },
      { x: 1, y: 4, text: 'The bodega cat is asleep on the bread. Nobody is moving the cat.' },
    ],
  },

  tattoo: {
    id: 'tattoo',
    name: 'INK HOLE TATTOO',
    indoor: true,
    music: 'inside',
    bg: 'indoor',
    rows: [
      '#w###w#',
      'C,,,,,x',
      ',,,,,,,',
      'p,,,,,C',
      ',,,,,,,',
      ',,,M,,,',
    ],
    warps: [{ x: 3, y: 5, to: 'bottoms', tx: 4, ty: 15, face: 'down' }],
    npcs: [
      { id: 'inky', x: 3, y: 1, look: 'tattoo', dir: 'down', script: 'tattoo' },
      { id: 'ink_guy', x: 5, y: 3, look: 'thug2', dir: 'left', talk: ['I got my ex\'s name tattooed on my neck. Then I got a new ex. Then I got a neck scarf.'] },
    ],
    signs: [{ x: 6, y: 1, text: 'Flash art on the wall: a skull, a rose, a skull holding a rose, and a rose holding a skull.' }],
  },

  clinic: {
    id: 'clinic',
    name: 'BOTTOMS FREE CLINIC',
    indoor: true,
    music: 'soup',
    bg: 'indoor',
    rows: [
      '#w##w##w#',
      '.........',
      'zzzPzzzzL',
      '.........',
      'B..C.C..B',
      '.........',
      '....M....',
    ],
    warps: [{ x: 4, y: 6, to: 'bottoms', tx: 10, ty: 15, face: 'down' }],
    npcs: [
      { id: 'nurse', x: 3, y: 1, look: 'nurse', dir: 'down', script: 'clinic' },
      { id: 'clinic_guy', x: 6, y: 5, look: 'bum2', dir: 'up', talk: ["I've been in the waiting room since Tuesday. I came in for a splinter. I have two now."] },
    ],
    signs: [{ x: 8, y: 2, text: '', script: 'storage' }],
    respawn: { map: 'clinic', x: 4, y: 3 },
  },

  railyard: {
    id: 'railyard',
    name: 'THE RAIL YARD',
    indoor: false,
    music: ['freight'],
    bg: 'park',
    rows: [
      'TTTTTTTTTTTTTTTTTTTTTTTT::::TTTT',
      'T~~~T7777777777777777777::::777T',
      'T~~~T+++++++[]++++++++++::::+++T',
      'T~~~T7777777777777777777::::777T',
      'T~~~T+++{}++++++++{}++++::::+++T',
      'T~~~T777777777AAAAA77777::::7%7T',
      'T~~~T777%77777BNBNB77D77::::777T',
      'T(((T7l7777777BNENB77777::::777T',
      '&&&&&--------------------------T',
      '&&&&&==========================T',
      'T(((T__________________________T',
      'T~~~T######::##################T',
      'T~~~T:::::::::::::%::::::::::b:T',
      'T~~~T:"""""::u:""""""::u:::::::T',
      'T~~~T:"""""::::""""""::::::::::T',
      'T~~~T:"""""::::""""""::::::::::T',
      'T~~~T:""""":::::::::::::b::::::T',
      'T~~~T:::::::F::::::::::::::::::T',
      'T~~~T::::::::::"""""""":::#####T',
      'T~~~T:"""""":::"""""""":::#::::T',
      'T~~~T:"""""":u:"""""""":::0::::T',
      'T~~~T:"""""":::"""""""":::#::::T',
      'T~~~Tb::::::::::::::::::::#:::%T',
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    ],
    warps: [
      { x: 0, y: 8, h: 2, to: 'bottoms', tx: 30, ty: 8 },
      { x: 24, y: 0, w: 4, to: 'landfill', tx: 24, ty: 24 },
      { x: 16, y: 7, to: 'tower', tx: 3, ty: 5, face: 'up' },
    ],
    npcs: [
      {
        id: 'tr_goon', x: 8, y: 9, look: 'goon', dir: 'left',
        trainer: { cls: "DUKE'S CREW", name: 'VERN', team: [['CLIFF', 16], ['CARL', 16]], sight: 3, intro: ['Whoa, whoa. Who let you over the bridge? That bridge is OUT.', "...It's out because we took the copper. Now YOU'RE out."], lose: "Okay, the bridge is in. For you. Don't tell Duke.", after: "DUKE runs the landfill, north past the tracks. Everything that ain't nailed down ends up with him. And the nails.", reward: 420 },
      },
      {
        id: 'tr_rae', x: 20, y: 3, look: 'tagger', dir: 'down',
        trainer: { cls: 'TAGGER', name: 'RAE', team: [['TIA', 17], ['BENNY', 16]], sight: 3, intro: ["Don't touch the cars, they're still wet. I'm doing a mural. It's my name. Huge."], lose: 'Ugh. You smudged my R.', after: 'That boxcar with the open door? Hop in. They still run. Nobody drives them, they just run.', reward: 440 },
      },
      {
        id: 'tr_charlie', x: 14, y: 16, look: 'hobo', dir: 'left',
        trainer: { cls: 'HOBO', name: 'CHOO-CHOO', team: [['HAL', 17], ['BOXCAR', 17]], sight: 3, intro: ['Welcome to the jungle, kid. Hobo jungle. We got fun and games. Mostly games. Mostly this one.'], lose: "Hoo-wee! You're fast as the Sunset Limited.", after: 'Hobo code: a cat drawn on a fence means a kind lady lives here. A circle with two arrows means get out fast.', reward: 450 },
      },
      {
        id: 'tr_slim', x: 21, y: 17, look: 'hobo2', dir: 'down',
        trainer: { cls: 'HOBO', name: 'SLIM', team: [['STU', 17], ['HAL', 16], ['MO', 17]], sight: 3, intro: ["You eat yet? No? Good. Fight on an empty stomach, it's tradition."], lose: 'Hah! Stu, ladle this kid a bowl.', after: 'Every hobo puts something in the pot. I put in a shoe once. It was a good shoe.', reward: 460 },
      },
      { id: 'rival3', x: 24, y: 9, look: 'rival', dir: 'left', script: 'rival3', when: (f) => !!f.badge2 && !f.rival3 },
      { id: 'stewcook', x: 11, y: 17, look: 'hobo2', dir: 'right', script: 'stew' },
      { id: 'ry_hobo', x: 26, y: 13, look: 'hobo', dir: 'left', wander: true, talk: ["Duke's boys been pullin' spikes out of the track. One of these days a train's gonna come through and keep goin' sideways."] },
      { id: 'ry_dumpster', x: 25, y: 19, look: 'bum', dir: 'down', talk: ["Somebody rolled that dumpster in front of the old nook back there. I'd move it, but I got a bad back. And a bad attitude."] },
      { id: 'it_ry_tape', x: 30, y: 1, look: 'item', item: 'TAPE' },
      { id: 'it_ry_energy', x: 6, y: 22, look: 'item', item: 'ENERGY' },
      { id: 'it_ry_van', x: 29, y: 21, look: 'item', item: 'VAN' },
      { id: 'it_ry_pills', x: 28, y: 19, look: 'item', item: 'PILLS' },
    ],
    hidden: [
      { x: 8, y: 6, item: 'SALTS', n: 2 },
      { x: 29, y: 5, item: 'FORTY', n: 2 },
      { x: 21, y: 6, item: 'DEFIB' },
      { x: 30, y: 22, item: 'CASSEROLE' },
      { x: 18, y: 12, item: 'LOKO' },
    ],
    signs: [
      { x: 12, y: 2, text: '', script: 'boxcar' },
      { x: 13, y: 2, text: '', script: 'boxcar' },
      { x: 8, y: 4, text: 'A boxcar, shut tight. Someone has painted "HAL WAS HERE 1987, 1994, 2003, 2019" on the side.' },
      { x: 9, y: 4, text: 'A boxcar, shut tight. Someone has painted "HAL WAS HERE 1987, 1994, 2003, 2019" on the side.' },
      { x: 18, y: 4, text: 'A boxcar, shut tight. Snoring comes from inside. It has been snoring since you got here.' },
      { x: 19, y: 4, text: 'A boxcar, shut tight. Snoring comes from inside. It has been snoring since you got here.' },
      { x: 15, y: 7, text: 'SWITCH TOWER\nAuthorized personnel only. Hobos are not personnel. Hobos come in anyway.' },
      { x: 17, y: 7, text: 'SWITCH TOWER\nAuthorized personnel only. Hobos are not personnel. Hobos come in anyway.' },
    ],
    enc: {
      rate: 0.1,
      table: [
        ['HAL', 15, 17, 15],
        ['STU', 15, 17, 12],
        ['TIA', 15, 17, 12, 'day'],
        ['BUCK', 16, 18, 6, 'day'],
        ['LOU', 16, 18, 16, 'night'],
        ['BOXCAR', 16, 18, 8],
        ['MO', 15, 17, 8],
        ['CLIFF', 16, 18, 6],
        ['KENNY', 16, 18, 6],
      ],
    },
    triggers: [{ x: 12, y: 8, h: 3, script: 'rival3', when: (f) => !!f.badge2 && !f.rival3 }],
    respawn: { map: 'railyard', x: 12, y: 16 },
  },

  tower: {
    id: 'tower',
    name: 'SWITCH TOWER',
    indoor: true,
    music: 'inside',
    bg: 'indoor',
    rows: [
      '#w###w#',
      'L,,,,,B',
      ',,,,,,,',
      'C,,,,,t',
      ',,,,,,,',
      ',,,M,,,',
    ],
    warps: [{ x: 3, y: 5, to: 'railyard', tx: 16, ty: 8, face: 'down' }],
    npcs: [
      { id: 'tut_spike', x: 3, y: 1, look: 'hobo', dir: 'down', script: 'tutor' },
      {
        id: 'tr_buck', x: 5, y: 3, look: 'cop', dir: 'left',
        trainer: { cls: 'YARD BULL', name: 'BUCK', team: [['BUCK', 18], ['GLEN', 17]], sight: 2, intro: ['Railroad police! ...Railroad security. Railroad guy. Freeze!'], lose: "I'm calling this in. To who, I don't know. They took my radio.", after: "I don't get paid enough to chase hobos. I don't get paid at all, actually. I just like the hat.", reward: 480 },
      },
    ],
    signs: [
      { x: 0, y: 1, text: 'A wall of levers. Most of them are labelled DO NOT. One is labelled DO.' },
      { x: 6, y: 1, text: 'A logbook. The last entry reads "Train came. Train left. Ate a sandwich. 1996."' },
    ],
  },

  landfill: {
    id: 'landfill',
    name: 'COUNTY LANDFILL',
    indoor: false,
    music: ['dump'],
    bg: 'street',
    rows: [
      '^^^^^^^^^^^^^^^^^^^^^^^^^;;^^^^^',
      '^;###########;;;;;;;;;;;;;;;;;;^',
      '^;#:AAAAAAA:#;9^9999999;;;;;999^',
      '^;#:AAAAAAA*#;999999999;;;;;999^',
      '^;#:BNBNBNB:#;99^999999;*;;;999^',
      '^;#:BNBEBNB:#;999999999;;;;;999^',
      '^;#:::::::D:#;9999!9999;;;;;9^9^',
      '^;#*:::::::*#;999999^99;;;;;999^',
      '^;#:::::::::#;999999999;;;;;999^',
      '^;#####::####;999999999;;*;;999^',
      '^;;;;;;::;;;;;999^99999;;;;;9!9^',
      '^;;;;;;::;;;;;9999999!9;;;;;999^',
      '^;;;;;;::;;;;;999999999;%;;;999^',
      '^;;;;;;::;;;;*;;;;;;;;;;;;;;999^',
      '^;;*;;;::;;;;;;;;;;;;;;;;;;;9^9^',
      '^;;;;;;;::::::::::::::::::::999^',
      '^;;;;;;;::::::::::::::::::::999^',
      '^;999999999999;;;;;;;;;;::::999^',
      '^;999999!99999;;;;;;;;;;::::999^',
      '^;999^99999999;;;;;;;;;;::::999^',
      '^;999999999999;%;;;;;;;;::::^^^^',
      '^;99999999^999;;;;;;;;;;::::^;;^',
      '^;999999999999;;;;;;;;;;::::0;;^',
      '^++++[]++++++++++++++++;::::^;;^',
      '^;;;;;;;;;;;;;;;;;;;;;;;::::^;%^',
      '^^^^^^^^^^^^^^^^^^^^^^^^::::^^^^',
    ],
    warps: [
      { x: 24, y: 25, w: 4, to: 'railyard', tx: 24, ty: 1 },
      { x: 7, y: 5, to: 'salvage', tx: 5, ty: 11, face: 'up' },
      { x: 25, y: 0, w: 2, to: 'highway', tx: 13, ty: 32 },
    ],
    npcs: [
      { id: 'lf_greeter', x: 23, y: 22, look: 'hick', dir: 'right', talk: ['Welcome to the COUNTY LANDFILL. Everything you ever threw away is here. Including, in a way, my marriage.', "The big shed is DUKE'S SALVAGE. He's the JUNK KING. Says so on his hat."] },
      { id: 'lf_kid', x: 18, y: 16, look: 'bum2', dir: 'up', wander: true, talk: ['Watch out for the pipes sticking out of the ground. That is the landfill breathing. Do not breathe back.'] },
      {
        id: 'tr_maureen', x: 22, y: 13, look: 'granny', dir: 'up',
        trainer: { cls: 'GULL LADY', name: 'MAUREEN', team: [['SUE', 19], ['PAT', 18]], sight: 3, intro: ['You stepped on a french fry. That fry was SPOKEN FOR.'], lose: 'The gulls will remember this. They remember everything. Except where they put their fries.', after: 'Gulls are just pigeons that went to the beach and never came back.', reward: 500 },
      },
      {
        id: 'tr_earl', x: 10, y: 17, look: 'hick', dir: 'right',
        trainer: { cls: 'PICKER', name: 'EARL', team: [['HAZEL', 19], ['DAVE', 19]], sight: 3, intro: ["One man's trash is another man's treasure. You're standing on my treasure."], lose: "Aw. Well, one man's loss is another man's... also loss.", after: "Found a perfectly good toaster yesterday. It's a little on fire, but perfectly good.", reward: 500 },
      },
      {
        id: 'tr_tucker', x: 26, y: 6, look: 'goon', dir: 'left',
        trainer: { cls: "DUKE'S CREW", name: 'TUCKER', team: [['MARTY', 19], ['MIKE', 19], ['STAN', 18]], sight: 3, intro: ['Hey! Dump hours are over! Dump hours are always over!'], lose: "Fine. Go see Duke. He's gonna crush you into a little cube.", after: "Duke built that office out of the old bridge. And the old school. And the old church. He's real into old things.", reward: 540 },
      },
      { id: 'dz_a', x: 25, y: 1, look: 'goon', dir: 'up', script: 'dozer', when: (f) => !f.badge3 },
      { id: 'dz_b', x: 26, y: 1, look: 'goon', dir: 'up', script: 'dozer', when: (f) => !f.badge3 },
      { id: 'it_lf_defib', x: 1, y: 1, look: 'item', item: 'DEFIB' },
      { id: 'it_lf_tape', x: 13, y: 22, look: 'item', item: 'TAPE' },
      { id: 'it_lf_shiv', x: 30, y: 23, look: 'item', item: 'SHIV' },
      { id: 'it_lf_flask', x: 29, y: 21, look: 'item', item: 'FLASK' },
    ],
    hidden: [
      { x: 24, y: 12, item: 'ENERGY', n: 2 },
      { x: 15, y: 20, item: 'VAN' },
      { x: 30, y: 24, item: 'CASSEROLE', n: 2 },
      { x: 10, y: 6, item: 'PILLS' },
    ],
    signs: [
      { x: 5, y: 23, text: '', script: 'boxcar' },
      { x: 6, y: 23, text: '', script: 'boxcar' },
      { x: 6, y: 5, text: "DUKE'S SALVAGE\nWe buy: copper, brass, catalytic converters. We don't ask: where from." },
      { x: 8, y: 5, text: "DUKE'S SALVAGE\nWe buy: copper, brass, catalytic converters. We don't ask: where from." },
    ],
    enc: {
      rate: 0.1,
      table: [
        ['SUE', 17, 19, 15, 'day'],
        ['HAZEL', 17, 19, 12],
        ['MARTY', 17, 19, 12],
        ['MIKE', 18, 20, 14, 'night'],
        ['DAVE', 17, 19, 10],
        ['STAN', 17, 19, 8],
        ['TERRY', 18, 20, 8, 'night'],
        ['CARTKING', 19, 20, 4],
        ['BOB', 20, 21, 3],
      ],
    },
  },

  salvage: {
    id: 'salvage',
    name: "DUKE'S SALVAGE",
    indoor: true,
    music: 'trap',
    bg: 'indoor',
    rows: [
      '#w###w###w#',
      'x,,,,,,,,,x',
      ',,,,,,,,,,,',
      'U,,,,,,,,,U',
      '###,,,,,###',
      ',,,,,,,,,,,',
      'g,,,,,,,,,t',
      '###,,,,,###',
      ',,,,,,,,,,,',
      'x,,,,,,,,,K',
      ',,,,,,,,,,,',
      ',,,,,M,,,,,',
    ],
    warps: [{ x: 5, y: 11, to: 'landfill', tx: 7, ty: 6, face: 'down' }],
    npcs: [
      {
        id: 'tr_mags', x: 3, y: 8, look: 'goon', dir: 'right',
        trainer: { cls: 'SCRAPPER', name: 'MAGS', team: [['CARL', 20], ['CLIFF', 20]], sight: 3, intro: ['You here to sell? No? Then you ARE the scrap.'], lose: "Okay. You're not scrap. You're, like, gently used.", after: 'Ninety cents a pound for copper. Bridges are mostly copper if you want them to be.', reward: 520 },
      },
      {
        id: 'tr_rocco', x: 7, y: 5, look: 'thug2', dir: 'left',
        trainer: { cls: 'JUNKYARD DOG', name: 'ROCCO', team: [['TRUDY', 20], ['SUE', 20]], sight: 3, intro: ["GRRR. ...Sorry. I been guardin' this yard so long I forget I'm a guy."], lose: "Good fight. Good fight. Who's a good fighter. You are.", after: "Duke feeds me twice a day. I don't ask what. It comes in a bowl.", reward: 540 },
      },
      {
        id: 'tr_dottie', x: 8, y: 9, look: 'granny', dir: 'left',
        trainer: { cls: 'BOOKKEEPER', name: 'DOTTIE', team: [['HAZEL', 21], ['BENNY', 20]], sight: 2, intro: ['I keep the books for Duke. All three sets of them.'], lose: 'That loss is going in the books. The fake ones.', after: 'Officially, this is a recycling center. Unofficially, it is also a recycling center. For things nobody was done using.', reward: 560 },
      },
      {
        id: 'duke', x: 5, y: 2, look: 'duke', dir: 'down',
        trainer: {
          cls: 'JUNK KING', name: 'DUKE', boss: true, team: [['HAZEL', 19], ['CLIFF', 20], ['CARTKING', 20], ['BOB', 22]], sight: 0,
          intro: ["So you're the kid who walked over MY bridge. You know what that bridge is worth? By the pound?", 'Every wire in the Bottoms, every pipe in Grimsby, every spike on that track. It all ends up here, with me.', "Nothing's trash till DUKE says it's trash. And kid? You're looking pretty disposable."],
          lose: '...Huh. Guess I had you priced wrong.',
          after: "Keep the TETANUS SHOT. You're gonna need it if you keep climbing around in my junk.",
          reward: 3200,
        },
      },
    ],
    signs: [
      { x: 0, y: 1, text: 'A pile of stop signs, still on their poles. They have been stopped.' },
      { x: 10, y: 1, text: 'A crown made out of a hubcap and a lot of hot glue.' },
    ],
  },

  highway: {
    id: 'highway',
    name: 'HIGHWAY 9',
    indoor: false,
    music: ['highway'],
    bg: 'park',
    rows: [
      'TTTTTTTTTTT==|===TTTTTTTTTTTTT', // 0
      'T.......,77==|===77,.........T', // 1
      'T.bb...""77==|===77.....bb...T', // 2
      'T.b...,""77==|===77.......b.,T', // 3
      'T......""77==|===77..........T', // 4
      'T,....b""77==|===77....,.....T', // 5
      'T.b..,.""77==|===77.%.b....,.T', // 6
      'T......""77==|===77..,.......T', // 7
      'T......""77==|===77........b.T', // 8
      'T..,.....77==|===77......,...T', // 9
      'T...,....77==|===77"".....,..T', // 10
      'T..4444..77==|===77"".mm.....T', // 11
      'T.......,77==|===77"".......bT', // 12
      'T.,..b...77==|===77""...,...bT', // 13
      'Tbb...S..77==|===77"".......,T', // 14
      'T.b......77==|===77""........T', // 15
      'T,.......77==|===77""..,..b..T', // 16
      'TTTTTT...77==|===77""...b..,.T', // 17
      'TT...0...77==|===77..,.......T', // 18
      'TTTTTT.""77==|=XX77..........T', // 19
      'T..,...""77==|==*77.....4444.T', // 20
      'T...,..""77==|===77.......,..T', // 21
      'T.b...b""77==|===77...#####..T', // 22
      'T..b...""77==|===77,..#...#..T', // 23
      'Tb,....""77==|===77...#.,.#.bT', // 24
      'T..QQQQQ.77==|===77...#...#.bT', // 25
      'T..yYYYy.77==|===77"".##5##..T', // 26
      'T,:::::::77==|===77""..,.....T', // 27
      'T.:::::::::==|===77""......,.T', // 28
      'T.%::::::77==|===77D",.....b.T', // 29
      'T.:::::::77==|===77"".......bT', // 30
      'T..,...""77==|===77""....,...T', // 31
      'T..b,b.""77==|===77..bb...,..T', // 32
      'TTTTTTTTTTT==|===TTTTTTTTTTTTT', // 33
    ],
    warps: [
      { x: 13, y: 33, w: 2, to: 'landfill', tx: 25, ty: 1 },
      { x: 13, y: 0, w: 2, to: 'strip', tx: 13, ty: 24 },
    ],
    npcs: [
      {
        id: 'tr_skip', x: 18, y: 23, look: 'hitcher', dir: 'left',
        trainer: { cls: 'HITCHHIKER', name: 'SKIP', team: [['THUMBS', 21], ['RON', 22]], sight: 3, intro: ["Hey. Hey! You going north? ...Are you going anywhere? I'm going anywhere.", "I'll ride in your trunk. ...You don't have a trunk. I'll ride in your crew. Fight me for the seat."], lose: "Wow. No ride AND no win. This is the worst Tuesday.", after: "My sign says ANYWHERE. I've been to Exit 9 eleven times. They have a bench there. It's a good bench.", reward: 600 },
      },
      {
        id: 'tr_elmo', x: 8, y: 14, look: 'preacher', dir: 'right',
        trainer: { cls: 'PREACHER', name: 'BRO. ELMO', team: [['HAZEL', 22], ['MARTY', 22]], sight: 3, intro: ['The END is near! About four miles! There is a sign!', "Sinner! ...Sorry, that's just how I say hello. Hello. Sinner."], lose: 'I have been humbled. By a kid. In a hat.', after: 'The Lord works in mysterious ways. Mostly through billboards. Do not tell Barry I said that.', reward: 620 },
      },
      {
        id: 'tr_boom', x: 5, y: 27, look: 'hick', dir: 'down',
        trainer: { cls: 'FIREWORKS GUY', name: 'BOOM-BOOM', team: [['FREDDY', 22], ['MIKE', 22], ['FREDDY', 23]], sight: 3, intro: ["Don't light anything near the stand. ...Okay, don't light anything near the OTHER stand. This stand has a policy.", 'Wanna see a dud? WATCH THIS ONE. This one is a dud.'], lose: 'That one was NOT a dud.', after: 'Eyebrows grow back. Mostly. I draw them on now. Looks great, right? Tell me it looks great.', reward: 660 },
      },
      {
        id: 'tr_greg', x: 21, y: 15, look: 'tourist', dir: 'left',
        trainer: { cls: 'LOST TOURIST', name: 'GREG', team: [['GUS', 21], ['WANDA', 21]], sight: 3, intro: ["Excuse me! Is this the ocean? I've been driving nine hours and haven't seen the ocean.", "I've seen six dumps. Very scenic dumps. But no ocean."], lose: 'Well, I lost. Maybe this IS the ocean.', after: "My GPS keeps saying 'make a legal U-turn.' There is no legal U-turn. I checked. Twice. With a cop.", reward: 640 },
      },
      { id: 'hw_trucker', x: 17, y: 9, look: 'trucker2', dir: 'right', talk: ["HIGHWAY 9. Nine exits. None of 'em lead out. Don't ask me how I know.", "There's a motel up north. Forty a night. I sleep in the truck and spend the forty on jerky."] },
      { id: 'hw_bum', x: 10, y: 31, look: 'bum', dir: 'up', wander: true, talk: ["The ditches along this road grow all kinds of people. Don't cut through the weeds unless you're ready."] },
      { id: 'it_hw_nook1', x: 2, y: 18, look: 'item', item: 'CASSEROLE' },
      { id: 'it_hw_nook2', x: 3, y: 18, look: 'item', item: 'SHIV' },
      { id: 'it_hw_fence1', x: 23, y: 23, look: 'item', item: 'PILLS' },
      { id: 'it_hw_fence2', x: 25, y: 23, look: 'item', item: 'FLASK' },
      { id: 'it_hw_ledge1', x: 4, y: 9, look: 'item', item: 'ENERGY' },
      { id: 'it_hw_ledge2', x: 25, y: 18, look: 'item', item: 'TAPE' },
      { id: 'it_hw_road', x: 24, y: 5, look: 'item', item: 'BURRITO' },
    ],
    hidden: [
      { x: 20, y: 6, item: 'ENERGY', n: 2 },
      { x: 2, y: 29, item: 'FORTY', n: 2 },
      { x: 19, y: 29, item: 'DEFIB' },
    ],
    signs: [
      { x: 22, y: 11, text: "HURT? CALL BARRY!\n1-800-BIG-CHECK\nThe face on it is forty feet wide. It is smiling at your wallet." },
      { x: 23, y: 11, text: "HURT? CALL BARRY!\n1-800-BIG-CHECK\nNo job too small. No fall too slippery." },
      { x: 6, y: 14, text: 'REPENT! THE END IS NEAR (4 MILES)\nIn smaller letters: also, slow down. Also, tip your server.' },
      { x: 16, y: 20, text: "A broken-down station wagon, hood up. A raccoon sits in the driver's seat with both paws on the wheel. It is not going anywhere. It is committed." },
      { x: 15, y: 19, text: 'ROAD WORK AHEAD\nThere is no road work. There has never been road work. Someone just likes the sign.' },
      { x: 4, y: 26, text: "FREDDY'S FIREWORKS\nBUY 2, GET 1 FREE. LOUD. LOUDER. WHY ARE YOU STILL STANDING THERE." },
      { x: 5, y: 26, text: "FREDDY'S FIREWORKS\nNO REFUNDS IF THE STAND IS ON FIRE." },
      { x: 6, y: 26, text: "FREDDY'S FIREWORKS\nHand-painted warning: 'THIS END UP.' Both ends say it." },
    ],
    enc: {
      rate: 0.1,
      table: [
        ['GUS', 20, 22, 15],
        ['THUMBS', 20, 22, 14],
        ['RON', 20, 22, 14],
        ['FREDDY', 21, 23, 10, 'day'],
        ['WANDA', 21, 23, 10],
        ['SUE', 20, 22, 8, 'day'],
        ['MIKE', 20, 22, 12, 'night'],
        ['HAZEL', 21, 22, 8],
        ['MARTY', 21, 22, 6],
        ['CARTKING', 22, 23, 3],
      ],
    },
  },

  strip: {
    id: 'strip',
    name: 'THE MOTEL STRIP',
    indoor: false,
    music: ['strip'],
    bg: 'street',
    rows: [
      'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT', // 0
      'Tbb$$$$$$$$$$$$$$..b###########T', // 1
      'Tb,$$$$$$$$$$$$$$..b#_________#T', // 2
      'T..@@@@@@)@@@@@@@,?.#_///////_#T', // 3
      'T._______________L_.#_///////_#T', // 4
      'T,=IIIIIIIIIIIIII==.#_///////_#T', // 5
      'T.=================.#_///////_#T', // 6
      'T.=================.#_________#T', // 7
      'T.=================.#####_#####T', // 8
      'T"""""""""=========_______.....T', // 9
      'T"""""""""=========......."""".T', // 10
      'T"""""""""=========.b.,...""""%T', // 11
      'T"""""""""=========AAAAAAAAAAA,T', // 12
      'T"""""""""=========BNBNBGBNBNB.T', // 13
      'T"""""""""=========BNBNBEBNBNB.T', // 14
      'T=============================lT', // 15
      'T=IIIIIIII===========``===``===T', // 16
      'T=========l====================T', // 17
      'T===================<>=====<>==T', // 18
      'T=IIIIIIII=====================T', // 19
      'T======================<>======T', // 20
      'T...,......CCCCCC.........,....T', // 21
      'T.bb....b77==|===77...,...bb.b.T', // 22
      'Tb....b.,77==|===77,..bb....b.,T', // 23
      'T.,..b...77==|===77.....,......T', // 24
      'TTTTTTTTTTT==|===TTTTTTTTTTTTTTT', // 25
    ],
    warps: [
      { x: 13, y: 25, w: 2, to: 'highway', tx: 13, ty: 1 },
      { x: 9, y: 3, to: 'motel', tx: 4, ty: 7, face: 'up' },
      { x: 24, y: 14, to: 'truckstop', tx: 6, ty: 13, face: 'up' },
    ],
    npcs: [
      { id: 'bouncer', x: 25, y: 8, look: 'bouncer', dir: 'down', script: 'bouncer', when: (f) => !f.bouncer_pool },
      {
        id: 'tr_roy', x: 25, y: 18, look: 'trucker', dir: 'left',
        trainer: { cls: 'TRUCKER', name: 'ROY', team: [['GUS', 23], ['WANDA', 23]], sight: 3, intro: ['You walk like a man with no schedule. I respect that. Hate it, but respect it.', 'Three days on the road. My eyes are doing a thing. Fight me before I sit down.'], lose: 'Aw, hell. I was gonna win and then take a nap.', after: "There's a bunk at the plaza and a bed at the motel. I sleep in the truck. The truck has a better bed. It also has a better wife.", reward: 700 },
      },
      {
        id: 'tr_trent', x: 21, y: 10, look: 'nightclerk', dir: 'left',
        trainer: { cls: 'NIGHT CLERK', name: 'TRENT', team: [['NORA', 22], ['IKE', 22]], sight: 3, intro: ["I'm on break. This is my break. Nobody respects my break.", "Fine. FINE. I'll spend my break on you."], lose: 'And now my break is over. And I did not have a cigarette. I do not smoke. It was a metaphor.', after: "Sixteen hours of 'is there ice.' There is no ice. There has never been ice. Please stop asking.", reward: 720 },
      },
      {
        id: 'tr_cubes', x: 17, y: 5, look: 'bum2', dir: 'down',
        trainer: { cls: 'ICE MACHINE GUY', name: 'CUBES', team: [['IKE', 22], ['SHIRLEY', 22], ['IKE', 23]], sight: 3, intro: ["That's MY ice machine. I have a relationship with it.", 'It gives me ice. I give it respect. That is the deal.'], lose: 'The machine saw that. It will make me pay.', after: "I put a quarter in every morning. It doesn't give a cube. It gives me a look. I treasure the look.", reward: 740 },
      },
      { id: 'st_guest', x: 5, y: 7, look: 'hick', dir: 'right', wander: true, talk: ['I checked in for one night in 2019. Now I live here. They send up a mint every morning. I think it is a threat.'] },
      { id: 'st_driver', x: 29, y: 17, look: 'trucker2', dir: 'left', talk: ["Best breakfast on the highway, at the plaza. Any hour. It's the same breakfast. Every hour.", "A fella in the back's been running the high-stakes game for years. They call him ACE. He doesn't blink. I think he can't."] },
      { id: 'it_st_energy', x: 30, y: 10, look: 'item', item: 'ENERGY' },
      { id: 'it_pool_1', x: 21, y: 2, look: 'item', item: 'PILLS' },
      { id: 'it_pool_2', x: 29, y: 7, look: 'item', item: 'DEFIB' },
    ],
    hidden: [{ x: 30, y: 11, item: 'FORTY', n: 2 }],
    signs: [
      { x: 18, y: 3, text: 'SLEEP-EZ MOTEL\nVACANCY\nThe NO in VACANCY has been out since forever. Nobody has fixed it. Nobody is going to.' },
      { x: 5, y: 3, text: "ROOM 4. A DO NOT DISTURB sign hangs on the knob. It's been there for years. It reads more like a threat than a request." },
      { x: 12, y: 3, text: 'ROOM 9. The door has been kicked in and politely put back.' },
      { x: 17, y: 4, text: 'ICE MACHINE\nIt clears its throat. Then nothing. Then, forty seconds later, one ice cube lands in the tray. It is warm.' },
      { x: 24, y: 8, text: 'SLEEP-EZ POOL\nCLOSED FOR MAINTENANCE SINCE 2004. MEMBERS AND GUESTS ONLY.\nMEMBERS: NONE.' },
      { x: 26, y: 8, text: 'NO LIFEGUARD ON DUTY. NO WATER, EITHER. NO DIVING. (NO NO.)' },
      { x: 25, y: 1, text: 'A faded sign: POOL HOURS 9 TO 9. The second 9 has been painted over with the word LATER.' },
      { x: 24, y: 13, text: 'BIG RIG PLAZA\nSHOWERS - FUEL - BREAKFAST ANY HOUR\nThe breakfast is the same at every hour. They are very proud of this.' },
      { x: 21, y: 16, text: 'DIESEL $6.40 a gallon. A handwritten note: IT IS WORTH IT.' },
      { x: 22, y: 16, text: 'DIESEL $6.40 a gallon. A handwritten note: IT IS WORTH IT.' },
      { x: 26, y: 16, text: 'DIESEL $6.40 a gallon. This pump takes cash, cards and eye contact.' },
      { x: 27, y: 16, text: 'OUT OF ORDER. The pump has a smiley face drawn on it. It does not look like it is doing great.' },
      { x: 20, y: 18, text: 'A parked semi. The side reads WE MOVE YOUR STUFF. The stuff has been in there since spring.' },
      { x: 21, y: 18, text: 'A parked semi. The back doors are zip-tied together. Something inside is humming a tune.' },
      { x: 27, y: 18, text: 'A parked semi with mud flaps shaped like cactuses. The left cactus is waving. The right cactus has given up.' },
      { x: 28, y: 18, text: 'A parked semi. The bumper sticker reads MY OTHER CAR IS ALSO A TRUCK.' },
      { x: 23, y: 20, text: 'A parked semi. The cab is dark. Somebody inside is snoring in the key of B-flat.' },
      { x: 24, y: 20, text: 'A parked semi. The back doors have a lock the size of a ham.' },
    ],
    enc: {
      rate: 0.1,
      table: [
        ['IKE', 22, 24, 14],
        ['SHIRLEY', 22, 24, 12],
        ['BARRY', 23, 25, 10],
        ['NORA', 23, 25, 10, 'night'],
        ['GUS', 22, 24, 12],
        ['WANDA', 22, 24, 10],
        ['LINDA', 22, 24, 6, 'day'],
        ['LENNY', 22, 24, 6, 'night'],
      ],
    },
    enc2: {
      area: [21, 2, 29, 7],
      enc: {
        rate: 0.14,
        table: [
          ['SHIRLEY', 24, 26, 15],
          ['BARRY', 24, 26, 14],
          ['IKE', 24, 26, 14],
          ['NORA', 24, 26, 8, 'night'],
          ['LINDA', 24, 26, 6, 'day'],
          ['BOB', 25, 26, 3],
          ['CARTKING', 25, 26, 3],
        ],
      },
    },
  },

  motel: {
    id: 'motel',
    name: 'SLEEP-EZ OFFICE',
    indoor: true,
    music: 'inside',
    bg: 'indoor',
    rows: [
      '#w##w##w#',
      'p-------I',
      '--zz$zz--',
      '---------',
      'cc-----C-',
      '---------',
      '-r-------',
      '----M----',
    ],
    warps: [{ x: 4, y: 7, to: 'strip', tx: 9, ty: 4, face: 'down' }],
    npcs: [
      { id: 'motel_clerk', x: 4, y: 1, look: 'nightclerk', dir: 'down', script: 'motel_desk' },
      { id: 'motel_guest', x: 7, y: 5, look: 'bum', dir: 'left', talk: ['I came for one night. In 2019. They keep saying "checkout was at eleven." Eleven what? Nobody says.'] },
    ],
    signs: [
      { x: 2, y: 2, text: 'RATES\nNight: $40. Week: $200.\nForever: ask the guy by the ice machine.' },
      { x: 6, y: 2, text: 'NO REFUNDS. NO EXCEPTIONS. NO.' },
      { x: 8, y: 1, text: 'ICE MACHINE: OUT OF ICE. Also out of order. Also out of patience.' },
      { x: 0, y: 4, text: 'A couch with a stain shaped like Ohio. Nobody sits on Ohio.' },
      { x: 1, y: 4, text: 'A couch with a pamphlet on it: TEN THINGS TO DO IN THE COUNTY. It is a single blank page.' },
    ],
    respawn: { map: 'motel', x: 4, y: 3 },
  },

  truckstop: {
    id: 'truckstop',
    name: 'BIG RIG PLAZA',
    indoor: true,
    music: 'shop',
    bg: 'indoor',
    rows: [
      '#w###w###w###',
      'L-----------p',
      '-----m-m-----',
      '-------------',
      '--C-------C--',
      '-------------',
      '-------------',
      'mmmmm---mmmmm',
      '.............',
      'U...........U',
      'zz$zz........',
      '.............',
      'I.I.....U.U.I',
      '......M......',
    ],
    warps: [{ x: 6, y: 13, to: 'strip', tx: 24, ty: 15, face: 'down' }],
    npcs: [
      { id: 'ts_clerk', x: 2, y: 9, look: 'clerk2', dir: 'down', script: 'truckstop_shop' },
      { id: 'ts_trucker', x: 10, y: 10, look: 'trucker', dir: 'left', wander: true, talk: ["Showers are four dollars. The water is hot for about eleven seconds. Plan your lather."] },
      {
        id: 'tr_lucky', x: 2, y: 6, look: 'dealer', dir: 'right',
        trainer: { cls: 'DEALER', name: 'LUCKY', team: [['SHIRLEY', 24], ['BARRY', 24]], sight: 3, intro: ['Shuffle up and deal. The house rules are: I win.', "There's no second rule. I just keep saying the first one."], lose: "That's... that's not in the deck.", after: 'I dealt you a fair hand. Then I dealt me a better one. It did not matter. Huh. Weird.', reward: 880 },
      },
      {
        id: 'tr_leroy', x: 10, y: 6, look: 'trucker2', dir: 'left',
        trainer: { cls: 'TRUCKER', name: 'LEROY', team: [['GUS', 25], ['WANDA', 24]], sight: 3, intro: ['I lost my rig in a bet. A six-wheeler. Last hand, I had a full house. He had a better full house.', "Then I put up my truck. That's what a fella does. That's what a fella DOES."], lose: 'Now I lost my crew too. Do you want a truck? I have a coupon.', after: "I walk to work now. It's eleven miles. I don't have a job. I just like the walk.", reward: 900 },
      },
      {
        id: 'tr_pit', x: 6, y: 4, look: 'super', dir: 'down',
        trainer: { cls: 'PIT BOSS', name: 'MURRAY', team: [['BARRY', 24], ['SHIRLEY', 24]], sight: 3, intro: ['Nobody gets to the back without a word with me.', "That's my word. Here's another one: out."], lose: 'Fine, you can go on back. I will be telling the owner. Who is also me.', after: 'I watch the room. The room watches me. We have an understanding. It is a bad understanding.', reward: 920 },
      },
      {
        id: 'ace', x: 6, y: 2, look: 'ace', dir: 'down',
        trainer: {
          cls: 'CARD SHARK', name: 'ACE', boss: true, team: [['MARV', 27], ['CARL', 28], ['SHIRLEY', 28], ['ROLLER', 30]], sight: 0,
          intro: ['Well, well. Another kid with a bankroll and a bad idea. Sit. Everybody sits.', 'I run this room. Every hand, every chip, every shuffle. The house always wins, and in here, I AM the house.', "Let's play. ...Oh, you brought your own crew? Cute. I brought a whole deck."],
          lose: '...A straight flush of bad luck. I did NOT see that card coming.',
          after: 'You got the LOADED DICE. Fair and square. Mostly square.',
          reward: 3800,
        },
      },
    ],
    signs: [
      { x: 0, y: 1, text: 'A TV bolted to the wall. It only plays a card game from a long time ago. The same hand has been playing since 1996.' },
      { x: 1, y: 7, text: 'A card table. The felt has a burn mark shaped like a hand. Not a hand of cards. A hand.' },
      { x: 3, y: 7, text: 'A card table with one shoe on it. Nobody claims the shoe.' },
      { x: 9, y: 7, text: 'A card table. The chips are stacked in a pyramid. A small flag on top reads KING OF THE HILL.' },
      { x: 11, y: 7, text: 'A card table with a note: THE HOUSE WINS. THE NOTE WINS. THE TABLE LOSES.' },
      { x: 0, y: 12, text: 'COOLER. Cold drinks, live bait, and one birthday cake. The cake says CONGRATS ERNIE.' },
      { x: 2, y: 12, text: 'COOLER. Eggs, bait, and a tray of something called "road pie".' },
      { x: 12, y: 12, text: 'COOLER. Energy drinks, hot dogs, and a single banana. It is the best banana you will ever see.' },
      { x: 8, y: 12, text: 'JERKY. In seven flavors, all of them jerky.' },
      { x: 10, y: 12, text: 'JERKY. A hand-lettered sign: ASK ABOUT THE MYSTERY JERKY. THE MYSTERY IS THE POINT.' },
      { x: 0, y: 9, text: 'A rack of road maps. They all show the same highway, folded into smaller and smaller highways.' },
    ],
  },
};

/** Boxcars you can ride between. Walking into one of these maps makes it a stop. */
export const BOXCAR_STOPS: { map: string; name: string; x: number; y: number }[] = [
  { map: 'route1', name: 'RAIL YARD ROAD', x: 17, y: 8 },
  { map: 'railyard', name: 'THE RAIL YARD', x: 14, y: 2 },
  { map: 'landfill', name: 'THE LANDFILL', x: 7, y: 23 },
];

export function getMap(id: string): MapDef {
  const m = MAPS[id];
  if (!m) throw new Error('Unknown map ' + id);
  return m;
}

/** Your cousin's crew under the overpass: two new guys and his starter, evolved. */
export function rival2Team(evolvedStarter: SpeciesId): [SpeciesId, number][] {
  return [['DAVE', 11], ['KENNY', 11], [evolvedStarter, 14]];
}

/** Your cousin in the rail yard: a freight hopper, a tagger and his starter, evolved. */
export function rival3Team(evolvedStarter: SpeciesId): [SpeciesId, number][] {
  return [['HAL', 17], ['TIA', 17], [evolvedStarter, 20]];
}
