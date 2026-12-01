// Fake data from the Figma prototype. Each array = a future Postgres table.
const DAY = 24 * 60 * 60 * 1000;
const ago = (n) => new Date(Date.now() - n * DAY).toISOString();
const ahead = (n) => new Date(Date.now() + n * DAY).toISOString().slice(0, 10);

// category: top | bottom | dress | shoes | outerwear | accessory
// status:   active | to_sell | listed | donate
const item = (id, name, category, occasion, image, lastWornAt, extra = {}) => ({
  id, name, category, occasion, image, lastWornAt, owned: true, status: 'active', ...extra,
});

export const items = [
  item(1, 'Grey athletic tee', 'top', 'casual', 'grey-athletic-tee.jpg', ago(9)),
  item(2, 'Oatmeal knit sweater', 'top', 'casual', 'oatmeal-knit-sweater.jpg', ago(12)),
  item(3, 'Sage sweatshirt', 'top', 'casual', 'sage-sweatshirt.jpg', ago(5)),
  item(4, 'Stretched tees (3)', 'top', 'casual', 'stretched-tees.jpg', ago(250), { note: 'Stretched neck' }),
  item(5, 'Dark straight-leg jeans', 'bottom', 'casual', 'dark-straight-leg-jeans.jpg', ago(3)),
  item(6, 'Black joggers', 'bottom', 'casual', 'black-joggers.jpg', ago(9)),
  item(7, 'Navy stretch chinos', 'bottom', 'casual', 'navy-stretch-chinos.jpg', ago(12)),
  item(8, 'White sneakers', 'shoes', 'casual', 'white-sneakers.jpg', ago(9)),
  item(9, 'Grey trainers', 'shoes', 'casual', 'grey-trainers.jpg', ago(12)),
  item(10, 'Old running shoes', 'shoes', 'casual', 'old-running-shoes.jpg', ago(310), { note: 'Worn soles' }),
  item(11, 'Navy puffer jacket', 'outerwear', 'casual', null, ago(280), { note: 'Good condition' }),
  item(12, 'Emerald satin dress', 'dress', 'formal', 'emerald-satin-dress.jpg', ago(60)),
  item(13, 'Rust blazer', 'outerwear', 'formal', 'rust-blazer.jpg', ago(40)),
  item(14, 'Floral midi skirt', 'bottom', 'formal', 'floral-midi-skirt.jpg', ago(70)),
  item(15, 'Gold heels', 'shoes', 'formal', 'gold-heels.jpg', ago(60)),
  item(16, 'Pearl earrings', 'accessory', 'formal', 'pearl-earrings.jpg', ago(60)),
  item(17, 'Nude clutch', 'accessory', 'formal', 'nude-clutch.jpg', null, { owned: false }),
];

// status: not_planned | plan_saved | ready
export const events = [
  { id: 1, name: "Maya's Wedding", date: ahead(18), dressCode: 'Cocktail attire', itemIds: [], status: 'not_planned' },
  { id: 2, name: 'Birthday dinner', date: ahead(31), dressCode: 'Smart casual', itemIds: [], status: 'not_planned' },
  { id: 3, name: 'Holiday party', date: ahead(39), dressCode: 'Festive', itemIds: [], status: 'not_planned' },
];

export const outfits = []; // { id, name, itemIds, createdAt }
export const wearLogs = []; // { id, itemIds, wornAt }
export const listings = []; // { id, itemId, title, size, condition, price, createdAt }
