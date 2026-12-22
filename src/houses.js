// Four houses. Same rules, different floor plans, furniture and weather.
const cottage = {
  id: 'cottage', name: 'Crooked Cottage', place: 'England', blurb: 'Snowed in. Nobody is coming to help.',
  box: [-10, 10, -7, 7], yard: [-15, 15, -10, 13],
  walls: [['x', 0, -10, 10], ['z', -3, -7, 7], ['z', 3, -7, 7]],
  doors: [['x', -6.5, 0], ['x', 0, 0], ['x', 6.5, 0], ['z', -3, 3.5], ['z', -3, -3.5], ['z', 3, 3.5], ['z', 3, -3.5]],
  entries: { front: ['x', 0, 7], back: ['z', 10, -3.5], side: ['z', -10, -3.5] },
  rooms: [['bedroom', -10, -3, -7, 0, 'wood', '#5b8fae'], ['study', -3, 3, -7, 0, 'wood', '#b86b4f'], ['utility room', 3, 10, -7, 0, 'tileblue', '#7fb0a8'], ['living room', -10, -3, 0, 7, 'wood'], ['hall', -3, 3, 0, 7, 'wood'], ['kitchen', 3, 10, 0, 7, 'tileclay']],
  rugs: [[-7.5, 3.4, 2.2, 3, '#b5332b', '#dd6a45'], [0, 4, 1.8, 3.6, '#28616e', '#3f8d95'], [-6.6, -3.2, 2.6, 2, '#f0b53b', '#f6d27a'], [0, -3.6, 2.8, 2.4, '#6d3550', '#96506d']],
  wall: '#c77b4c', inner: '#e2a868', trim: '#f1dcb4', cap: '#eaf4fb', frame: '#7a2e2a',
  sky: '#18264f', ground: '#b9d3ee', moon: '#9db8ff', path: '#8b7a70', weather: 'snow', far: 'pine',
  furniture: [
    ['bed', -8.6, -5.8], ['wardrobe', -4.4, -6.4], ['desk', -6.4, -6.45, 'console'], ['bookcase', 0, -6.55], ['plinth', 2.2, -0.8, 'trophy'], ['armchair', -2, -1.1],
    ['washer', 4, -6.35], ['washer', 5.1, -6.35], ['clockshelf', 6.9, -6.5, 'clock'], ['freezer', 8.8, -6.3], ['basket', 9, -0.95], ['sofa', -5.7, 3.4], ['tvstand', -9.4, 3.4, 'telly'],
    ['fireplace', -8.7, 0.45], ['tree', -4.1, 6], ['radio', -4.2, 0.6], ['counter', 8.8, 0.55], ['fridge', 4, 0.6], ['table', 6.6, 4, 'teapot'], ['pantry', 9.3, 6.1], ['coats', 2.4, 0.7], ['bench', 2.35, 6.1, 'piggy'],
  ],
  garden: [['pine', -12.5, 9.5], ['pine', 12.8, 10.5], ['pine', 7.5, 11.4], ['pine', -7, 11.6], ['pine', -13, 3.5], ['pine', 13.2, 3.5], ['snowman', 4.2, 10], ['shed', 13, -8.3]],
  duck: [-9.3, 6.4],
};
const kyoto = {
  id: 'kyoto', name: 'Lantern Townhouse', place: 'Japan', blurb: 'Long, narrow and full of blossom.',
  box: [-12, 12, -5, 5], yard: [-17, 17, -9, 11],
  walls: [['z', -4, -5, 5], ['z', 4, -5, 5], ['x', 0, -4, 12]],
  doors: [['z', -4, 2.5], ['z', -4, -2.5], ['z', 4, 2.5], ['z', 4, -2.5], ['x', 0, 0], ['x', 8, 0]],
  entries: { front: ['x', 0, 5], side: ['z', -12, 0], back: ['x', -8, -5] },
  rooms: [['tatami room', -12, -4, -5, 5, 'tatami', '#8a9a6a'], ['tea room', -4, 4, -5, 0, 'tatami', '#a8574a'], ['hall', -4, 4, 0, 5, 'wood'], ['bedroom', 4, 12, -5, 0, 'tatami', '#566b8f'], ['kitchen', 4, 12, 0, 5, 'tileblue']],
  rugs: [[-8, 1.6, 3, 2.6, '#7f2f3d', '#b5485a'], [0, 2.9, 1.8, 2.6, '#33415f', '#4d6391'], [8.2, -2.4, 2.4, 1.8, '#d99a3a', '#edc277']],
  wall: '#6b4636', inner: '#ead9b6', trim: '#5b3a2a', cap: '#3f4a5f', frame: '#a8322a',
  sky: '#2b1d47', ground: '#6d8a63', moon: '#c9b3ff', path: '#9a9aa0', weather: 'petals', far: 'blossom',
  furniture: [
    ['tvstand', -11.4, 3, 'telly'], ['lowtable', -8, 1.7, 'teapot'], ['radio', -11.2, -4.3], ['wardrobe', -5, -4.4], ['lantern', -4.7, 4.4], ['sofa', -5.4, 0],
    ['bookcase', 0, -4.55], ['plinth', -3.2, -0.8, 'trophy'], ['bonsai', 3.3, -4.4], ['coats', -3.4, 4.3], ['bench', 3.3, 4.2, 'piggy'],
    ['bed', 10.6, -3.9], ['desk', 6.2, -4.45, 'console'], ['basket', 11.2, -0.9], ['fridge', 4.8, 0.65], ['counter', 10.7, 0.6], ['clockshelf', 6.4, 4.4, 'clock'], ['pantry', 11.3, 4.1],
  ],
  garden: [['blossom', -14, 7.5], ['blossom', 13.5, 8], ['blossom', 6, 9], ['blossom', -15, -6], ['lantern', 2.2, 7.5], ['lantern', -2.2, 7.5], ['blossom', 14.8, -5], ['gnome', -6, 8]],
  duck: [11.4, 2.3],
};
const mexico = {
  id: 'mexico', name: 'Casa Naranja', place: 'Mexico', blurb: 'A courtyard in the middle and doors all round it.',
  box: [-10, 10, -8, 8], yard: [-15, 15, -11, 14],
  walls: [['z', -3.5, -8, 8], ['z', 3.5, -8, 8], ['x', -2, -3.5, 3.5], ['x', 0, -10, -3.5], ['x', 1, 3.5, 10]],
  doors: [['z', -3.5, 4], ['z', -3.5, -5], ['z', 3.5, 4.5], ['z', 3.5, -4.5], ['x', 0, -2], ['x', -7, 0], ['x', 7, 1]],
  entries: { front: ['x', 0, 8], back: ['z', 10, -4.5], side: ['z', -10, 4] },
  rooms: [['bedroom', -10, -3.5, -8, 0, 'tileclay', '#d9578a'], ['salon', -3.5, 3.5, -8, -2, 'tileclay', '#2f9d9a'], ['games room', 3.5, 10, -8, 1, 'wood', '#e0a02c'], ['living room', -10, -3.5, 0, 8, 'tileclay'], ['courtyard', -3.5, 3.5, -2, 8, 'cobble'], ['kitchen', 3.5, 10, 1, 8, 'tileblue']],
  rugs: [[-6.6, 4.2, 2.6, 3, '#c8322f', '#f0a02c'], [0, -4.6, 2.6, 2, '#a02c6d', '#e0608f'], [6.6, -3.4, 2.6, 3, '#1f7f86', '#49b3ad']],
  wall: '#e07a3a', inner: '#f2b25a', trim: '#fff0cf', cap: '#b4482a', frame: '#1f7f86',
  sky: '#3a1c4a', ground: '#d9a36a', moon: '#ffc9a3', path: '#b97a4a', weather: 'fireflies', far: 'cactus',
  furniture: [
    ['bed', -8.6, -6.9], ['wardrobe', -4.7, -7.4], ['desk', -6.3, -7.45, 'console'], ['basket', -9.2, -0.95], ['bookcase', 0, -7.55], ['plinth', 2.7, -2.8, 'trophy'], ['radio', -2.8, -7.4],
    ['clockshelf', 5, -7.5, 'clock'], ['armchair', 8.8, -7], ['piano', 8.9, 0.2], ['tvstand', -9.4, 6.4, 'telly'], ['sofa', -6, 6], ['pots', -4.2, 0.8], ['fountain', 0, 3],
    ['cactus', -2.8, 7.2], ['fridge', 4.4, 1.65], ['counter', 9, 1.6], ['table', 6.8, 5.4, 'teapot'], ['pantry', 9.3, 7.2], ['bench', 2.9, 0.4, 'piggy'],
  ],
  garden: [['cactus', -12.5, 11], ['cactus', 12.5, 10.5], ['cactus', 6, 12], ['cactus', -13, -3], ['pots', 2.2, 9.6], ['pots', -2.2, 9.6], ['cactus', 13, 3], ['gnome', -6, 11]],
  duck: [9.3, -2.2],
};
const oz = {
  id: 'oz', name: 'The Salty Koala', place: 'Australia', blurb: 'Hot night, open plan, nowhere to hide. Nearly.',
  box: [-11, 11, -6, 6], yard: [-16, 16, -9, 12],
  walls: [['x', -1, -11, 3], ['z', 3, -6, 6], ['z', -4, -6, -1]],
  doors: [['x', -7.5, -1], ['x', -0.5, -1], ['z', 3, 2.5], ['z', 3, -3.5], ['z', -4, -3.5]],
  entries: { front: ['x', -4, 6], back: ['z', 11, 0], side: ['z', -11, 2.5] },
  rooms: [['bedroom', -11, -4, -6, -1, 'pale', '#4fa8b8'], ['bathroom', -4, 3, -6, -1, 'tileblue', '#f0c24a'], ['big lounge', -11, 3, -1, 6, 'pale'], ['sunroom', 3, 11, -6, 6, 'pale', '#ee8a6a']],
  rugs: [[-8, 2.6, 2.4, 2.8, '#1f7f9a', '#5fc0cf'], [7, 0.4, 3, 3, '#f0b53b', '#f8dc8c'], [-0.6, 2.8, 2.2, 1.7, '#d9503f', '#f08a6a']],
  wall: '#3f9aa8', inner: '#f7ecd2', trim: '#ffffff', cap: '#f4f0e4', frame: '#ee6a4a',
  sky: '#143a5a', ground: '#ecd6a0', moon: '#b8e6ff', path: '#c9a878', weather: 'fireflies', far: 'palm',
  furniture: [
    ['bed', -9.6, -4.9], ['wardrobe', -5, -5.4], ['desk', -7.2, -5.45, 'console'], ['washer', -3.2, -5.35], ['basket', 2.1, -5.2], ['clockshelf', -1.4, -5.5, 'clock'],
    ['tvstand', -10.4, 4.5, 'telly'], ['sofa', -6.6, 2.6], ['radio', -10.2, -0.35], ['fridge', 2.2, -0.35], ['counter', -3.6, -0.4], ['table', -0.6, 2.8, 'teapot'], ['coats', 2.4, 5.4],
    ['bookcase', 7, -5.55], ['plinth', 10.2, -5.2, 'trophy'], ['surf', 4, -5.4], ['armchair', 9.6, 4.8], ['pantry', 10.3, -2.6], ['bench', 4.2, 5.1, 'piggy'], ['tree', 6.6, 5],
  ],
  garden: [['palm', -13.5, 9], ['palm', 13.5, 9.5], ['palm', 5, 10.5], ['palm', -14, -3], ['flamingo', 0.5, 9], ['barbie', -8, 8.6], ['gnome', 9, 9], ['palm', 14, -5]],
  duck: [-3.4, -1.8],
};
export const HOUSES = [cottage, kyoto, mexico, oz];
export const SIZE = {
  bed: [2.3, 1.7], wardrobe: [1.6, 0.9], desk: [1.4, 0.8], bookcase: [2.4, 0.6], plinth: [0.7, 0.7], armchair: [1.1, 1.1], washer: [1, 1], clockshelf: [1, 0.6], freezer: [1.8, 1], basket: [1.1, 1.1],
  sofa: [1, 2.6], tvstand: [0.7, 2], fireplace: [1.7, 0.7], tree: [1.2, 1.2], radio: [0.9, 0.7], counter: [2.1, 0.8], fridge: [1, 0.9], table: [2, 1.3], lowtable: [1.6, 1.2], pantry: [1, 1.2], coats: [0.6, 0.6], bench: [0.8, 1],
  pine: [1.2, 1.2], blossom: [0.8, 0.8], cactus: [0.8, 0.8], palm: [0.7, 0.7], snowman: [1.1, 1.1], gnome: [0.6, 0.6], shed: [2.6, 2.2], lantern: [0.6, 0.6], bonsai: [0.8, 0.6], piano: [1.7, 0.9], pots: [0.8, 0.7], fountain: [2, 2], surf: [1, 0.6], flamingo: [1, 1], barbie: [1.5, 0.8],
};
export const HIDES = { wardrobe: 'wardrobe', basket: 'laundry basket', pantry: 'pantry' };
export const LOOT_Y = { desk: 0.85, plinth: 0.91, clockshelf: 0.97, tvstand: 0.52, table: 0.87, lowtable: 0.44, bench: 0.66 };
