// Menu, prices and opening rules. The café owner edits only this file.
window.CAFE = {
  name: 'Kopp & Kanel',
  currency: 'kr',
  prepMinutes: 10,        // earliest pickup = now + this
  stampsForFree: 10,      // loyalty: every 10th coffee is free

  sizes: { S: 0, M: 8, L: 15 },
  extras: [
    { id: 'oat',   name: 'Oat milk',    price: 6 },
    { id: 'shot',  name: 'Extra shot',  price: 8 },
    { id: 'syrup', name: 'Vanilla syrup', price: 6 }
  ],

  categories: [
    { id: 'coffee', name: 'Coffee' },
    { id: 'other',  name: 'Tea and more' },
    { id: 'bakery', name: 'Bakery' },
    { id: 'food',   name: 'Breakfast' }
  ],

  // icon: cup | glass | bun | croissant | bowl | toast
  items: [
    { id: 'esp',  cat: 'coffee', name: 'Espresso',        price: 32, icon: 'cup',   text: 'Double shot, house blend', drink: true, noSize: true },
    { id: 'cap',  cat: 'coffee', name: 'Cappuccino',      price: 49, icon: 'cup',   text: 'Silky foam, cocoa on top', drink: true, hot: true },
    { id: 'flat', cat: 'coffee', name: 'Flat white',      price: 52, icon: 'cup',   text: 'Strong and smooth', drink: true },
    { id: 'lat',  cat: 'coffee', name: 'Caffè latte',     price: 52, icon: 'glass', text: 'Mild, lots of milk', drink: true },
    { id: 'ice',  cat: 'coffee', name: 'Iced latte',      price: 55, icon: 'glass', text: 'Cold milk, ice, double shot', drink: true },
    { id: 'chai', cat: 'other',  name: 'Chai latte',      price: 52, icon: 'glass', text: 'Spiced black tea and milk', drink: true },
    { id: 'tea',  cat: 'other',  name: 'Loose leaf tea',  price: 38, icon: 'cup',   text: 'Green, black or mint' },
    { id: 'choc', cat: 'other',  name: 'Hot chocolate',   price: 48, icon: 'cup',   text: 'Real chocolate, whipped cream' },
    { id: 'bun',  cat: 'bakery', name: 'Cinnamon bun',    price: 42, icon: 'bun',   text: 'Baked every morning', hot: true },
    { id: 'card', cat: 'bakery', name: 'Cardamom knot',   price: 42, icon: 'bun',   text: 'Soft, sweet, very Nordic' },
    { id: 'cro',  cat: 'bakery', name: 'Butter croissant', price: 38, icon: 'croissant', text: 'Flaky French style' },
    { id: 'bowl', cat: 'food',   name: 'Yogurt bowl',     price: 79, icon: 'bowl',  text: 'Granola, berries, honey' },
    { id: 'toast',cat: 'food',   name: 'Avocado toast',   price: 95, icon: 'toast', text: 'Sourdough, egg, chili flakes', hot: true },
    { id: 'oats', cat: 'food',   name: 'Overnight oats',  price: 69, icon: 'bowl',  text: 'Apple, cinnamon, oat milk' }
  ],

  hours: 'Mon–Fri 07–18 · Sat–Sun 09–17',
  address: 'Torggata 1, Oslo'
};
