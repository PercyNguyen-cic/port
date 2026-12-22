// Time Traveller Lori's title screen, layer by layer (positions on the 5760 x 1080 stage),
// copied from the game's menuLayout.ts so the portfolio can replay the same drift.
export const STAGE = { w: 5760, h: 1080 };
export const TITLE_LAYERS = [
 {
  key: 'menu_clock_1',
  x: 320,
  y: 256,
  w: 570,
  h: 440,
  dx: 16.0,
  dy: 22.0,
  rot: 3.0,
  secs: 8.5,
  delay: -1.0
 },
 {
  key: 'menu_clock_2',
  x: 3098,
  y: 432,
  w: 348,
  h: 422,
  dx: 12.0,
  dy: 26.0,
  rot: -4.0,
  secs: 7.2,
  delay: -3.5
 },
 {
  key: 'menu_clock_3',
  x: 989,
  y: 910,
  w: 366,
  h: 123,
  dx: 18.0,
  dy: 14.0,
  rot: 2.5,
  secs: 6.8,
  delay: -2.0
 },
 {
  key: 'menu_clock_4',
  x: 3764,
  y: 21,
  w: 641,
  h: 984,
  dx: 10.0,
  dy: 20.0,
  rot: 1.5,
  secs: 10.0,
  delay: -5.0
 },
 {
  key: 'menu_clock_5',
  x: 1410,
  y: 8,
  w: 264,
  h: 117,
  dx: 14.0,
  dy: 12.0,
  rot: -3.0,
  secs: 7.6,
  delay: -0.5
 },
 {
  key: 'menu_clock_6',
  x: 5216,
  y: 850,
  w: 489,
  h: 230,
  dx: 16.0,
  dy: 16.0,
  rot: 2.0,
  secs: 9.2,
  delay: -4.2
 },
 {
  key: 'menu_clock_7',
  x: 0,
  y: 0,
  w: 252,
  h: 116,
  dx: 12.0,
  dy: 10.0,
  rot: -2.5,
  secs: 8.0,
  delay: -6.0
 },
 {
  key: 'menu_clock_8',
  x: 5145,
  y: 0,
  w: 615,
  h: 467,
  dx: 14.0,
  dy: 22.0,
  rot: 2.0,
  secs: 9.6,
  delay: -2.8
 },
 {
  key: 'menu_clock_9',
  x: 0,
  y: 38,
  w: 395,
  h: 435,
  dx: 16.0,
  dy: 24.0,
  rot: -3.0,
  secs: 8.8,
  delay: -1.6
 },
 {
  key: 'menu_wave_1',
  x: 0,
  y: 556,
  w: 1649,
  h: 397,
  dx: 45.0,
  dy: 10.0,
  rot: 0.6,
  secs: 13.0,
  delay: -2.0
 },
 {
  key: 'menu_wave_2',
  x: 2695,
  y: 0,
  w: 1251,
  h: 809,
  dx: 35.0,
  dy: 14.0,
  rot: -0.8,
  secs: 15.0,
  delay: -6.0
 },
 {
  key: 'menu_wave_3',
  x: 0,
  y: 944,
  w: 953,
  h: 136,
  dx: 40.0,
  dy: 6.0,
  rot: 0.4,
  secs: 11.0,
  delay: -4.0
 },
 {
  key: 'menu_lori',
  x: 2091,
  y: 27,
  w: 1112,
  h: 1023,
  dx: 24,
  dy: 30,
  rot: 2,
  secs: 6.5,
  delay: 0
 },
 {
  key: 'menu_quote',
  x: 4544,
  y: 451,
  w: 617,
  h: 137,
  dx: 0,
  dy: 10,
  rot: 0,
  secs: 7,
  delay: -2
 },
 {
  key: 'menu_play',
  x: 3207,
  y: 547,
  w: 490,
  h: 475,
  dx: 0,
  dy: 0,
  rot: 0,
  secs: 2.4,
  delay: 0,
  pulse: true
 }
];

export const GAME_URL = 'https://timetravellinglori.neocities.org/';
