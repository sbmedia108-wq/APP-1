// Edit this file to change products and prices. Photos live in img/.
// "ask" is the hint shown in the order list for things that can be personalised.
const COLLECTIONS = [
  { name: 'Home & Glow', items: [
    { id: 'candle', name: 'Vanilla Soy Candle', price: 4.99, about: 'Hand-poured, in a black tin with a wooden lid.' },
    { id: 'jar', name: 'Decorative Light Jar', price: 4.99, about: 'Fairy lights, a cork lid and a phrase. Yes, there’s an F-word one. It’s Friday.', ask: 'Which phrase?' },
    { id: 'mug', name: 'Mug', price: 5.99, about: '“Making memories one campsite at a time”, or your own words. Hand wash only.', ask: 'Campsite, or your own words?' },
    { id: 'rose', name: 'Everlasting Rose', price: 8.99, about: 'In a glass vase with pebbles. No watering, ever.', ask: 'White, red or pink?' } ] },
  { name: 'Little Ones', items: [
    { id: 'tooth-fairy', name: 'Tooth Fairy Board', price: 4.99, about: 'With a little pouch, so nothing gets lost under the pillow.' },
    { id: 'adopt-a-dog', name: 'Adopt a Dog', price: 4.99, about: 'A plush pup in its own carrier box, ready to go home.', ask: 'Which pup?' } ] },
  { name: 'Dog Days', items: [
    { id: 'bandana', name: 'Dog Bandana', price: 3.99, about: 'Tartan, with a warning. “Beware of dog kisses” and friends.', ask: 'Slogan and dog’s size?' },
    { id: 'breed-ornament', name: 'Breed Ornament', price: 1.25, about: 'Your sort of dog, engraved on a wood slice.', ask: 'Which breed?' } ] },
  { name: 'Christmas Keepsakes', items: [
    { id: 'magic-key', name: 'Santa’s Magic Key', price: 4.99, about: 'No chimney? No problem. Hang it on the door so he can let himself in.' },
    { id: 'ornament', name: 'Hanging Ornament', price: 1.25, about: 'Baby’s First Christmas, gnome, reindeer, gingerbread or Highland cow.', ask: 'Which design?' },
    { id: 'bauble-set', name: 'Bauble Set', price: 4.50, about: 'A handful of engraved pet silhouettes.' },
    { id: 'christmas-board', name: 'Christmas Eve Board', price: 8.99, about: 'I have been good / tried very hard. Tick as appropriate.' },
    { id: 'gift-tags', name: '20 Festive Gift Tags', price: 2.50, about: 'Penguins, snowmen, Santas, dogs and a fox.' } ] },
];
