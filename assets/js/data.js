/* Aalu menu + site config.
   ITEMS follow Aalu's own "3 types of fries / 4 preset bowls / 3 burgers / sides" menu reels.
   PRICES: only publicly reported ones are filled in (Dec 2026). price:null shows "Price at counter".
   Confirm every price with the client before launch.
   Set WHATSAPP to a number like "923001234567" to send orders to WhatsApp. */
window.AALU = {
  WHATSAPP: "",
  INSTAGRAM: "https://instagram.com/aalu_co",
  /* 0 = Sunday. [open, close] in 24h Karachi time; close past midnight is > 24. From the Google listing. */
  hours: { 0: [18, 26], 3: [18, 24], 4: [18, 24], 5: [18, 26], 6: [18, 26] },
  categories: [
    { id: "fries", name: "Fries", line: "Three cuts. One potato. No wrong answer." },
    { id: "bowls", name: "Loaded bowls", line: "Four preset bowls. Or build your own at the counter." },
    { id: "kumpir", name: "Kumpir", line: "A whole baked aalu, loaded till it gives up." },
    { id: "burgers", name: "Burgers", line: "Three of them. Burger bhi hamare side hai." },
    { id: "sides", name: "Sides", line: "For the side of your side." }
  ],
  items: [
    { id: "signature", cat: "fries", name: "Signature Fries", price: null, img: "p-signature", cut: "d-signature", clip: "signature", tag: "House special",
      desc: "Craggy, crunchy, seasoned all the way in. The house cut.", spice: 1, type: "fries" },
    { id: "thick-cut", cat: "fries", name: "Thick Cut Fries", price: 180, img: "p-thick-cut", cut: "d-thick-cut", clip: "thick-cut", tag: "Belgian style",
      desc: "Fat, golden and fluffy in the middle.", spice: 0, type: "fries" },
    { id: "skin-on", cat: "fries", name: "Skin On Fries", price: null, img: "p-skin-on", clip: "skin-on", tag: "Full aalu",
      desc: "Jacket stays on. More crunch, more potato.", spice: 0, type: "fries" },

    { id: "garlic-parsley", cat: "bowls", name: "Garlic Butter Parsley", price: 400, img: "p-garlic-parsley", cut: "d-garlic-parsley", clip: "garlic-parsley", tag: "Signature fries",
      desc: "Signature fries, garlic butter, crispy garlic and parsley.", spice: 0, type: "bowl" },
    { id: "garlic-mushroom", cat: "bowls", name: "Garlic Mushroom Cheese", price: null, img: "p-garlic-mushroom", clip: "garlic-mushroom", tag: "Meat free",
      desc: "Mushrooms, garlic and cheese sauce, zig-zagged all over.", spice: 0, type: "bowl" },
    { id: "chicken-cheese", cat: "bowls", name: "Chicken Cheese Loaded", price: null, img: "p-chicken-cheese", clip: "chicken-cheese", tag: "Loaded",
      desc: "Chicken, cheese sauce and herbs, piled over fries.", spice: 1, type: "bowl" },
    { id: "beef-smash", cat: "bowls", name: "Beef Smash Loaded", price: null, img: "p-beef-smash", clip: "beef-smash", tag: "Big hunger",
      desc: "Smashed beef, onions and house sauce. A burger that forgot its bun.", spice: 1, type: "bowl" },

    { id: "kumpir", cat: "kumpir", name: "Kumpir Loaded", price: 999, img: "p-kumpir-pull", cut: "d-kumpir", clip: "kumpir", tag: "The cheese pull",
      desc: "A whole baked potato, mashed with cheese, sauced and showered in parsley.", spice: 0, type: "kumpir" },

    { id: "oklahoma", cat: "burgers", name: "Oklahoma Burger", price: 650, img: "p-oklahoma", cut: "d-oklahoma", clip: "oklahoma", tag: "Single patty",
      desc: "One smashed patty, grilled onions and melted cheese on a potato bun.", spice: 0, type: "burger" },
    { id: "mushroom-melt", cat: "burgers", name: "Mushroom Melt", price: null, img: "p-classic-melt", cut: "d-classic-melt", clip: "mushroom-melt", tag: "Saucy",
      desc: "Smashed patty, cheese and a very generous mushroom sauce.", spice: 0, type: "burger" },
    { id: "special-one", cat: "burgers", name: "The Special One", price: 1199, img: "p-special-one", cut: "d-special-one", clip: "special-one", tag: "Double patty",
      desc: "Two patties, cheese, mushroom sauce and the special sauce. Two hands needed.", spice: 0, type: "burger" },

    { id: "onion-rings", cat: "sides", name: "Onion Rings", price: 250, img: "p-onion-rings", cut: "d-onion-rings", clip: "onion-rings", tag: "Crunchy",
      desc: "Thick rings, loud crunch.", spice: 1, type: "side" },
    { id: "mozz-sticks", cat: "sides", name: "Nashville Mozzarella Sticks", price: null, img: "p-mozz-pull", clip: "mozz-sticks", tag: "Teekha",
      desc: "Hot Nashville crust, stretchy middle. A mild version is on the menu too.", spice: 3, type: "side" }
  ],
  options: { fries: [{ id: "cheese", label: "Cheese sauce", price: 100 }] },
  dips: [],
  /* gallery wall. cat: food | mashal | kitchen | making. size: b big, t tall, w wide */
  gallery: [
    { s: "p-kumpir-pull", c: "food", t: "The kumpir cheese pull", v: "kumpir", z: "b" },
    { s: "m-lean", c: "mashal", t: "Boss. Also, aalu.", z: "t" },
    { s: "p-oklahoma", c: "food", t: "Oklahoma Burger", v: "oklahoma" },
    { s: "p-garlic-mushroom", c: "food", t: "Garlic Mushroom Cheese", v: "garlic-mushroom" },
    { s: "m-shoulder", c: "mashal", t: "Somebody said diet", z: "t" },
    { s: "p-special-one", c: "food", t: "The Special One", v: "special-one", z: "b" },
    { s: "p-onion-rings", c: "food", t: "Onion Rings", v: "onion-rings" },
    { s: "k-smash", c: "kitchen", t: "The smash", z: "t" },
    { s: "p-mozz-pull", c: "food", t: "Nashville mozzarella pull", v: "mozz-sticks" },
    { s: "m-dream", c: "mashal", t: "Thinking about fries", z: "t" },
    { s: "p-beef-smash", c: "food", t: "Beef Smash Loaded", v: "beef-smash" },
    { s: "p-thick-cut", c: "food", t: "Thick Cut Fries", v: "thick-cut" },
    { s: "p-signature", c: "food", t: "Signature Fries", v: "signature", z: "w" },
    { s: "k-napkin", c: "making", t: "Every tray has a note", z: "t" },
    { s: "m-crossed", c: "mashal", t: "Kitchen inspection", z: "t" },
    { s: "k-crew", c: "kitchen", t: "The Aalus at work", z: "t" },
    { s: "k-okay", c: "kitchen", t: "Quality control: 10/10", z: "t" },
    { s: "p-chicken-cheese", c: "food", t: "Chicken Cheese Loaded", v: "chicken-cheese", z: "w" },
    { s: "p-classic-melt", c: "food", t: "Mushroom Melt", v: "mushroom-melt" },
    { s: "p-kumpir", c: "food", t: "Kumpir, before the fork" },
    { s: "k-fryer", c: "kitchen", t: "Fresh out of the oil", z: "t" },
    { s: "k-toss", c: "kitchen", t: "Season, toss, repeat", z: "t" },
    { s: "m-smirk", c: "mashal", t: "“Mashal has entered a partnership”", z: "t" },
    { s: "m-site", c: "making", t: "Meri savings", z: "t" },
    { s: "p-garlic-parsley", c: "food", t: "Garlic Butter Parsley", v: "garlic-parsley", z: "w" },
    { s: "p-skin-on", c: "food", t: "Skin On Fries", v: "skin-on" },
    { s: "k-buns", c: "kitchen", t: "Potato buns, toasting" },
    { s: "k-baked", c: "kitchen", t: "Inside a kumpir", z: "t" },
    { s: "m-hello", c: "mashal", t: "Hello Aalus!", z: "t" },
    { s: "m-kurta", c: "mashal", t: "Sabse risky investment", z: "t" },
    { s: "k-taste", c: "making", t: "The first taste test", z: "t" }
  ]
};
