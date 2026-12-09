/* Aalu menu + site config.
   PRICES AND ITEM NAMES ARE PLACEHOLDERS: confirm with the client before launch.
   Set WHATSAPP to a number like "923001234567" to send orders to WhatsApp. */
window.AALU = {
  WHATSAPP: "",
  DELIVERY_FEE: 150,
  INSTAGRAM: "https://instagram.com/aalu_co",
  categories: [
    { id: "burgers", name: "Burgers", line: "On a yellow potato bun. Obviously." },
    { id: "fries", name: "Fries", line: "Six moods. One potato." },
    { id: "loaded", name: "Loaded Aalu", line: "A whole baked aalu, loaded till it gives up." },
    { id: "bites", name: "Bites & drinks", line: "For the side of your side." }
  ],
  items: [
    // Burgers
    { id: "og-smash", cat: "burgers", name: "The OG Smash", price: 1150, img: "burger-smash", tag: "Bestseller",
      desc: "Smashed beef patty, melted cheddar, pickles and our Aalu sauce on a toasted potato bun.", spice: 0, type: "burger" },
    { id: "double-trouble", cat: "burgers", name: "Double Trouble", price: 1590, img: "burger-plate", tag: "Big hunger",
      desc: "Two smashed patties, double cheese, caramelised onions. Napkins not included in your dignity.", spice: 0, type: "burger" },
    { id: "crispy-aalu", cat: "burgers", name: "Crispy Chicken Aalu", price: 1190, img: "burger-crispy", tag: "Crowd favourite",
      desc: "Buttermilk fried chicken, crunchy slaw, cheese and garlic mayo on a potato bun.", spice: 1, type: "burger" },
    { id: "spicy-mashal", cat: "burgers", name: "The Spicy Mashal", price: 1290, img: "burger-hand", tag: "Boss's pick",
      desc: "Hot fried chicken, jalapeños, sriracha mayo and pickled onions. Named after the boss. Just as fiery.", spice: 3, type: "burger" },
    { id: "desi-tikka", cat: "burgers", name: "Desi Tikka Burger", price: 1190, img: "buns-toast", tag: "Desi",
      desc: "Tikka-spiced grilled chicken, mint mayo, onions and a squeeze of lemon.", spice: 2, type: "burger" },
    { id: "truffle-shroom", cat: "burgers", name: "Truffle Shroom Smash", price: 1690, img: "burger-build", tag: "Fancy aalu",
      desc: "Beef smash, sautéed mushrooms, Swiss cheese and truffle mayo.", spice: 0, type: "burger" },
    // Fries
    { id: "classic-fries", cat: "fries", name: "Classic Salted", price: 450, img: "fries-classic", tag: "The basic",
      desc: "Thick-cut, double-fried, sea salt. The one that started it all.", spice: 0, type: "fries" },
    { id: "masala-fries", cat: "fries", name: "Masala Fries", price: 520, img: "fries-bowl", tag: "Desi",
      desc: "Tossed hot in our house masala. Chaat vibes, fries body.", spice: 2, type: "fries" },
    { id: "peri-fries", cat: "fries", name: "Peri Peri Fries", price: 520, img: "fries-fly", tag: "Spicy",
      desc: "Smoky peri peri dust with a lemon kick.", spice: 2, type: "fries" },
    { id: "garlic-parm", cat: "fries", name: "Garlic Parm Fries", price: 690, img: "fryer", tag: "New",
      desc: "Garlic butter, parmesan snow and herbs.", spice: 0, type: "fries" },
    { id: "cheese-fries", cat: "fries", name: "Cheese Sauce Fries", price: 690, img: "sauce-pour", tag: "Melty",
      desc: "Our fries drowned in warm cheddar sauce. No regrets.", spice: 0, type: "fries" },
    { id: "loaded-chicken-fries", cat: "fries", name: "Loaded Chicken Fries", price: 990, img: "loaded-fries", tag: "Bestseller",
      desc: "Fries, crispy chicken, cheese sauce, mustard mayo and jalapeños in an Aalu boat.", spice: 1, type: "fries" },
    // Loaded Aalu
    { id: "cheese-pull", cat: "loaded", name: "Cheese Pull Aalu", price: 890, img: "cheese-pull", tag: "Viral",
      desc: "A whole baked potato, mashed open and buried in melted mozzarella.", spice: 0, type: "loaded" },
    { id: "chicken-loaded", cat: "loaded", name: "Crispy Chicken Loaded Aalu", price: 1090, img: "loaded-aalu", tag: "Meal in a potato",
      desc: "Baked aalu, crispy chicken, cheese, house sauces and spring onions.", spice: 1, type: "loaded" },
    { id: "butter-herb", cat: "loaded", name: "Butter & Herb Aalu", price: 690, img: "baked-aalu", tag: "Comfort",
      desc: "Fluffy baked potato, salted butter, herbs and a little sour cream.", spice: 0, type: "loaded" },
    // Bites & drinks
    { id: "chicken-bites", cat: "bites", name: "Crispy Chicken Bites", price: 750, img: "bites", tag: "Shareable",
      desc: "Golden boneless bites with two dips of your choice.", spice: 1, type: "bites" },
    { id: "blue-lemonade", cat: "bites", name: "Aalu Blue Lemonade", price: 390, img: null, swatch: "sky", tag: "On brand",
      desc: "Fresh lemonade in our signature sky blue. Tastes like summer.", spice: 0, type: "drink" },
    { id: "mint-marg", cat: "bites", name: "Mint Margarita", price: 390, img: null, swatch: "butter", tag: "Fresh",
      desc: "Mint, lemon, ice. Karachi heat's natural enemy.", spice: 0, type: "drink" },
    { id: "soft-drink", cat: "bites", name: "Soft drink", price: 200, img: null, swatch: "spud", tag: "Classic",
      desc: "Chilled can. You know the one.", spice: 0, type: "drink" }
  ],
  options: {
    burger: [
      { id: "meal", label: "Make it a meal (classic fries + drink)", price: 450 },
      { id: "cheese", label: "Extra cheese", price: 150 },
      { id: "patty", label: "Extra patty or fillet", price: 450 }
    ],
    fries: [
      { id: "large", label: "Large size", price: 200 },
      { id: "cheese", label: "Cheese sauce on top", price: 150 }
    ],
    loaded: [
      { id: "cheese", label: "Double cheese", price: 150 },
      { id: "jalapeno", label: "Jalapeños", price: 80 }
    ],
    bites: [{ id: "extra-dip", label: "Extra dip", price: 80 }],
    drink: [{ id: "large", label: "Large", price: 100 }]
  },
  dips: ["Aalu sauce", "Garlic mayo", "Sriracha mayo", "Cheese sauce", "Mint mayo"]
};
