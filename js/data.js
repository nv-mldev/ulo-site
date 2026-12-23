/*
  ULO — the whole catalogue in one file.

  Everything a visitor reads about a product, ritual, step, ingredient or
  caution is rendered from this object. Nothing about any product lives in
  index.html, ulo.css or app.js. To change the catalogue, edit this file only.
  The schema is documented in DESIGN.md.

  Values that are not decided are marked PLACEHOLDER. Search for that word.
  Only main ingredients appear here, by name: no full lists, quantities,
  percentages or making steps belong anywhere in this file (it is public).
*/
window.ULO = {

  /* ------------------------------------------------------------------ */
  brand: {
    name: "ULO",
    domain: "ulobodycare.com",
    triad: ["Body", "Soul", "Home"],          // the three words in the logo lockup
    localLang: "ml",                          // language code of the `local` names (Malayalam)
    tagline: "The bath, revisited.",          // PROVISIONAL: the one tagline setting, used in the hero, footer and page title
    line: "Bath care, with its rituals.",     // PROVISIONAL: short descriptive line under the tagline
    stock: "khaki",                           // the brand's own paper colour (hero, pilot card)
    parent: "House of Raadha LLP",                        // parent company, shown in the footer
    parentNote: "Supriya is starting House of Raadha LLP to bring her mother's ideas to life.",  // PLACEHOLDER wording from the founders
    proprietor: "Supriya",
    location: "Vellayani, Thiruvananthapuram, Keralam, India",
    email: "hello@ulobodycare.com",           // PLACEHOLDER: mailbox not confirmed
    whatsapp: "91XXXXXXXXXX",                 // PLACEHOLDER: number for "Send it on WhatsApp" on the list page
    guideWhatsapp: "917994116171",            // the Ulo guide (WhatsApp bot): +91 79941 16171, footer QR
    copyrightYear: 2026,
    pricePlaceholder: "₹ —",                  // PLACEHOLDER: shown when a product has price: null
    cartName: "Your bath",                    // what the cart is called everywhere
    /* Maakri, Supriya's cat, drawn in one line where a page would be empty.
       PROVISIONAL copy: change the words here; delete a line to hide her there. */
    mascot: {
      name: "Maakri",
      emptyBath: "Maakri is keeping your bath warm until you choose something.",
      missing: "Maakri seems to have sat on this page."
    }
  },

  /* ------------------------------------------------------------------
     STOCKS: the paper colours products and rituals are "printed" on.
     A product names one of these in `stock`, or gives its own hex.
     Text colour on each stock is worked out automatically for contrast.
  ------------------------------------------------------------------ */
  stocks: {
    khaki:    "#8b8354",
    hibiscus: "#a1233f",
    oil:      "#27304a",
    rust:     "#7a3b22",
    kokum:    "#46203a",
    butter:   "#e2d7ab",
    pod:      "#4f6843",
    sandal:   "#b58a5c",
    rose:     "#e6c3c1",              // Podi: light pink powder (green gram, hibiscus and rose petals)
    shankhu:  "#5b3f8c",              // Poovu: the violet of the butterfly pea gel
    bark:     "#4a4433",
    coffee:   "#4b2e22",              // Kaappi: roasted coffee and cocoa
    saffron:  "#9c4a1e"               // Kunkumam: saffron threads
  },

  /* ------------------------------------------------------------------
     COLLECTIONS. A collection is a set of products from one place, like
     a publisher's title. Each product names its collection. Add a new
     entry here when a new collection exists; the shop then groups and
     filters by collection without any design change.
  ------------------------------------------------------------------ */
  /* Editions. The home page opens with the one marked current; add the next
     edition as another entry here. moreEditions is the line shown under it. */
  moreEditions: "More editions are on the way.",
  collections: [
    {
      id: "neeratu",
      name: "Neeraattu",
      local: "നീരാട്ട്",
      label: "The Keralam Edition",           // shown in place of "Collection one"
      edition: "Edition one",                 // shown above the name at the top of the home page
      current: true,                          // the edition the home page opens with
      meaning: "the ritual bath",
      origin: "Keralam, India",
      showTitle: false,                       // false hides the big "The Keralam Edition / NEERAATTU" title block; the note still shows
      note: "Neeraattu (Malayalam: നീരാട്ട്) means the ritual bath. This is our Keralam Edition: the bath as it was made at home in Keralam, from the kitchen and the garden."
    },
    {
      id: "range",
      name: "Also from Ulo",
      label: "The Ulo range",
      origin: "Keralam, India",
      showTitle: false,
      note: "Three more from Ulo, outside the Keralam Edition: Poovu and Kunkumam for the face, and Kaappi, a coffee scrub for the body."
    }
  ],

  /* ------------------------------------------------------------------
     Ways to browse. Each product names one `when` and one `scent`.
     The shop builds its filters from whichever of these are in use.
  ------------------------------------------------------------------ */
  whens: [
    { id: "daily",  name: "Daily" },
    { id: "weekly", name: "Each week" },
    { id: "night",  name: "At night" },
    { id: "after",  name: "After the bath" }
  ],
  scents: [
    { id: "jasmine",   name: "Jasmine" },
    { id: "patchouli", name: "Patchouli" },
    { id: "cardamom",  name: "Cardamom" },
    { id: "rose-geranium", name: "Rose geranium" },
    { id: "vanilla",   name: "Vanilla" },
    { id: "coffee",    name: "Coffee" },
    { id: "ramacham",  name: "Ramacham and clove leaf" },
    { id: "unscented", name: "Unscented" }
  ],

  /* CATEGORIES: what the product is for, as on the pamphlet (body, face,
     hair). The shop shows a filter once two or more are in use. */
  categories: [
    { id: "body", name: "Body" },
    { id: "face", name: "Face" },
    { id: "hair", name: "Hair" },
    { id: "feet", name: "Feet" }
  ],

  /* ------------------------------------------------------------------
     INGREDIENTS: the main ingredients only, the ones the site shows with
     a photograph. Full ingredient lists are NOT on the website: they are
     printed on the pack (kept privately in ../full-ingredient-lists.md).
     `id`*, `name`*; `local` is the Malayalam name; `note` is one or two
     plain sentences (no claims); `photo` is { src, alt, w, h, credit, href }.
     Order here is the order on the home page and the Ingredients page.
  ------------------------------------------------------------------ */
  ingredientsIntro: "A few things from a Keralam house and garden. These are the ingredients each product is built around.",  // PROVISIONAL copy
  ingredients: [
    { id: "coconut-milk", name: "Coconut milk", local: "തേങ്ങാപ്പാൽ",
      note: "Our grandmothers scrubbed us clean with coconut milk. Ours is pressed from grated coconut and dried to a powder.",
      photo: { src: "images/coconut-milk.jpg", alt: "Hands breaking a coconut, milk pouring out", w: 1200, h: 800,
               credit: "Stock photograph by Roberto Muñoz, Pexels" } },
    { id: "hibiscus", name: "Hibiscus", local: "ചെമ്പരത്തി",
      note: "Every Keralam house had a hibiscus hedge, and its leaves and flowers were crushed in water into thaali, a soft, slippery wash. We use the flower, dried and ground to a powder.",
      photo: { src: "images/hibiscus.jpg", alt: "A red hibiscus flower among green leaves", w: 1200, h: 857,
               credit: "Krzysztof Ziarnek (Kenraiz), CC BY-SA 4.0, via Wikimedia Commons",
               href: "https://commons.wikimedia.org/wiki/File:Hibiscus_rosa-sinensis_kz01.jpg" } },
    { id: "chamba-rice", name: "Chamba red rice", local: "പാലക്കാടൻ മട്ട",   // Palakkadan Matta
      note: "Keralam's red parboiled chamba rice, roasted and milled to flour and soft granules.",
      photo: { src: "images/chamba-rice.jpg", alt: "Red rice on a wooden spoon", w: 1200, h: 800,
               credit: "Stock photograph by Polina Tankilevitch, Pexels" } },
    { id: "green-gram", name: "Green gram", local: "ചെറുപയർ",
      note: "Cherupayar podi, ground green gram, was the soap of the Keralam bathroom before soap.",
      photo: { src: "images/green-gram.jpg", alt: "A heap of whole green gram", w: 1200, h: 800,
               credit: "Sanjay Acharya, CC BY-SA 4.0, via Wikimedia Commons",
               href: "https://commons.wikimedia.org/wiki/File:Green_Mung_Beans.jpg" } },
    { id: "kokum", name: "Kokum butter", local: "പുനാർപുളി",   // Punaarpuli
      note: "The fat of a Western Ghats fruit tree, pressed from the seeds of the kokum fruit.",
      photo: { src: "images/kokum.jpg", alt: "Dark red kokum fruits, some cut open, on a steel plate", w: 1200, h: 1034,
               credit: "Kokum fruit. Phadke09, CC BY-SA 4.0, via Wikimedia Commons",
               href: "https://commons.wikimedia.org/wiki/File:Garcinia_indica_fruit.jpg" } },
    { id: "sal-butter", name: "Sal butter",   // no Malayalam name: sal is not a Keralam tree
      note: "The fat pressed from the seeds of the sal tree, a forest tree of central and eastern India. It is softer than kokum and stays easy to spread in the cold.",
      photo: { src: "images/sal-butter.jpg", alt: "A winged sal fruit lying on a large green sal leaf", w: 1200, h: 1000,
               credit: "Sal fruit. Debuapriyo, CC BY-SA 4.0, via Wikimedia Commons",
               href: "https://commons.wikimedia.org/wiki/File:Fruit_of_Sal.jpg" } },
    { id: "coconut-oil", name: "Coconut oil", local: "വെളിച്ചെണ്ണ",
      note: "Velichenna, the oil of every Keralam bath. We use it refined in the balms, and its light, liquid part in Enna.",
      photo: { src: "images/coconut-oil.jpg", alt: "A glass jar of white, set coconut oil with a small wooden scoop", w: 1200, h: 800,
               credit: "Stock photograph by Greek Food Ta Mystika, CC0, via Wikimedia Commons",
               href: "https://commons.wikimedia.org/wiki/File:Coconut-oil-on-wooden-spoon.jpg" } },
    { id: "arabica-coffee", name: "Arabica coffee", local: "കാപ്പി",
      note: "Arabica grows in the shade on the hills of the Western Ghats. We use it dry and finely ground, never brewed.",
      photo: { src: "images/arabica-coffee.jpg", alt: "A branch of an arabica coffee plant with ripe red coffee cherries", w: 1200, h: 797,
               credit: "Alex Lomas, CC BY 2.0, via Wikimedia Commons",
               href: "https://commons.wikimedia.org/wiki/File:Coffea_arabica_(3307537718).jpg" } },
    { id: "mango-butter", name: "Mango butter", local: "മാങ്ങയണ്ടി",   // maangayandi, the mango stone
      note: "Every Keralam yard has a mango tree. The butter is pressed from the kernel inside the mango stone, the maangayandi.",
      photo: { src: "images/mango-butter.jpg", alt: "A mango stone, its golden fibres dried, on a grey surface", w: 900, h: 1200,
               credit: "Mango stone. Salil Kumar Mukherjee, CC BY-SA 4.0, via Wikimedia Commons",
               href: "https://commons.wikimedia.org/wiki/File:%27Chaunsa%27_mango_stone_(seed).jpg" } }
  ],

  /* ------------------------------------------------------------------
     SAFETY: the block that applies to every product. Written once,
     shown on every product page and every ritual page.
  ------------------------------------------------------------------ */
  safety: {
    title: "For every ULO product",
    items: [
      "For external use only.",
      "Patch-test on the inner arm 24 hours before first use.",
      "Stop if the skin becomes red, itchy or irritated.",
      "Use within 8 weeks of the date on the pack (Poovu within 4 weeks; Kaappi and Kunkumam about 3 months).",
      "Store below 30 °C, out of direct sunlight.",
      "Keep out of reach of children."
    ]
  },

  /* ------------------------------------------------------------------
     PRODUCTS
     `steps` is how the product is used. The ritual pages are built from
     these steps, so the how-to-use is written in one place only.
     `main` lists the main ingredients (ids from `ingredients`) shown with
     photos. Full lists are not on the website; they are on the pack.
  ------------------------------------------------------------------ */
  products: [
    {
      id: "chembarathi",
      name: "Chembarathi",
      local: "ചെമ്പരത്തി",
      descriptor: "Hibiscus and coconut milk body wash",
      format: "Water-free paste. Rinse-off body wash.",
      pack: "150 g, in a wide-mouthed jar with a small spatula",
      when: "daily",
      scent: "patchouli",
      category: "body",
      collection: "neeratu",
      status: "available",                    // "available" = can be added, "coming" = shown only
      price: null,                            // PLACEHOLDER
      stock: "hibiscus",
      art: "hibiscus",
      short: "Every Keralam house had a hibiscus hedge, and its leaves and flowers were crushed in water into thaali, a soft, slippery wash. Chembarathi keeps that wash as a water-free paste with hibiscus flower and coconut milk, and a mild cleanser that lathers without stripping.",
      steps: [
        { verb: "Scoop",   text: "About a tablespoon into a dry palm, with the dry spatula." },
        { verb: "Lather",  text: "Add a little water and work up." },
        { verb: "Massage", text: "Massage over wet skin." },
        { verb: "Rinse",   text: "Rinse well." }
      ],
      main: ["hibiscus", "coconut-milk"],
      cautions: [
        "Avoid the eyes; rinse with water if it gets in.",
        "Keep water out of the jar; close the lid after use.",
        "May tint pale towels.",
        "Contains coconut and patchouli essential oil."
      ]
    },
    {
      id: "enna",
      name: "Enna",
      local: "എണ്ണ",
      descriptor: "Coconut cleansing oil",
      format: "Cleansing oil that turns milky with water. Rinse-off, for the body.",
      pack: "100 ml, in a pump bottle",
      when: "daily",
      // scent: not set. The pack lists a fragrance (parfum) but not which one. PLACEHOLDER
      category: "body",
      collection: "neeratu",
      status: "available",
      price: null,                            // PLACEHOLDER
      stock: "oil",
      art: "drop",
      short: "A Keralam bath began with oil. Enna is a coconut cleansing oil: massage it over the skin, add water and it turns milky, then rinses away clean.",
      steps: [
        { verb: "Pump",    text: "Into dry hands." },
        { verb: "Massage", text: "Over dry or damp skin." },
        { verb: "Add",     text: "A little water, until it turns milky." },
        { verb: "Rinse",   text: "Rinse well." }
      ],
      main: ["coconut-oil"],
      cautions: [
        "Body only. Avoid the eyes; rinse with water if it gets in.",
        "Makes the floor very slippery: rinse it.",
        "Keep the bottle out of the shower.",
        "Contains coconut-derived oil and fragrance."
      ]
    },
    {
      id: "podi",
      name: "Podi",
      local: "പൊടി",
      descriptor: "Green gram face wash powder",
      format: "Dry powder, woken with water. Rinse-off wash for face and body.",
      pack: "50 g, in a jar with a desiccant packet",
      when: "daily",
      scent: "unscented",
      category: "face",
      collection: "neeratu",
      status: "available",
      price: null,                            // PLACEHOLDER
      stock: "rose",
      art: "leaf",
      short: "Cherupayar podi, ground green gram, was the soap of the Keralam bathroom before soap. Podi keeps green gram at its heart, with oats, hibiscus and rose petal, and a little mild cleanser for a light lather, so it never leaves skin dry. It stays dry until you wake it with water.",
      steps: [
        { verb: "Wet",     text: "One level teaspoon in a wet palm, with a teaspoon of water or rose water." },
        { verb: "Lather",  text: "Work it into a lather." },
        { verb: "Massage", text: "Massage for 30–60 seconds." },
        { verb: "Rinse",   text: "Rinse." }
      ],
      main: ["green-gram", "hibiscus"],
      cautions: [
        "A wash, not a mask: rinse it off.",
        "Keep away from the eye area.",
        "Dry spoon only; close the lid; keep the jar out of the bathroom."
      ]
    },
    {
      id: "poovu",
      name: "Poovu",
      local: "പൂവ്",
      descriptor: "Shankhupushpam gel serum",
      format: "Violet leave-on gel serum, for the face. Kept in the fridge.",
      pack: "30 g, in a jar, kept in its box",
      when: "daily",
      scent: "unscented",
      category: "face",
      collection: "range",
      status: "available",
      price: null,                            // PLACEHOLDER
      stock: "shankhu",
      art: "flower",
      short: "Shankhupushpam, the butterfly pea, climbs over Keralam fences with blue-violet flowers. Poovu is a light violet gel made with its flower. The colour is the flower's own, so it fades in light: the jar lives in its box, in the fridge.",
      steps: [
        { verb: "Take",   text: "A pea-sized amount." },
        { verb: "Smooth", text: "Over a clean face, night or morning." }
      ],
      main: [],
      cautions: [
        "Keep in the fridge, in its box: the colour fades in light.",
        "Avoid the eyes; rinse with water if it gets in.",
        "Use within 4 weeks of the date on the pack."
      ]
    },
    {
      id: "kunkumam",
      name: "Kunkumam",
      local: "കുങ്കുമം",
      descriptor: "Saffron, rosehip and licorice face balm",
      format: "Leave-on face balm, made without water. The last step at night.",
      pack: "20 g, in an amber jar",
      when: "night",
      scent: "unscented",
      category: "face",
      collection: "range",
      status: "available",
      price: null,                            // PLACEHOLDER
      stock: "saffron",
      art: "flower",
      short: "Kunkumam is saffron. Our night balm for the face steeps saffron in argan and jojoba oil, with rosehip and licorice, in a soft base of jojoba, squalane and a little beeswax. It melts clear between the fingers.",
      steps: [
        { verb: "Warm",  text: "A pea-sized amount between dry fingertips." },
        { verb: "Press", text: "Onto still-damp skin, as the last step at night. Thinly on the forehead, nose and chin." }
      ],
      main: [],
      cautions: [
        "Face only. Avoid the eyes.",
        "Dry fingers only; keep water out of the jar.",
        "May tint pale pillowcases.",
        "Keep out of the sun.",
        "Contains beeswax and lanolin (from wool)."
      ]
    },
    {
      id: "mulla",
      name: "Mulla",
      local: "മുല്ല",
      descriptor: "Conditioning shampoo butter",
      format: "Whipped, water-free shampoo butter. Rinse-off, for hair and scalp.",
      pack: "100 g, in a jar",
      scent: "jasmine",
      category: "hair",
      collection: "neeratu",
      status: "available",
      price: null,                            // PLACEHOLDER
      stock: "kokum",
      art: "flower",
      short: "Jasmine, mulla, was strung fresh into Keralam hair every morning. Mulla is a whipped, water-free shampoo butter that washes and conditions in one: a mild cleanser softened with kokum butter and coconut milk. Hair comes out clean and conditioned, not squeaky.",
      steps: [
        { verb: "Scoop", text: "An almond-sized scoop, with dry fingers." },
        { verb: "Rub",   text: "Rub it between wet palms." },
        { verb: "Wash",  text: "Work it into wet hair and scalp." },
        { verb: "Rinse", text: "Rinse well." }
      ],
      main: ["kokum", "coconut-milk"],
      cautions: [
        "Avoid the eyes; rinse with water if it gets in.",
        "Keep water out of the jar.",
        "Contains coconut and jasmine essential oil."
      ]
    },
    {
      id: "chamba",
      name: "Chamba",
      local: "ചമ്പ",
      descriptor: "Coconut milk, red rice and rose geranium mask polish",
      format: "Dry powder, mixed with water before use. A rinse-off mask and body polish.",
      pack: "100 g sifter, with a desiccant packet",
      when: "weekly",
      scent: "rose-geranium",
      category: "body",
      collection: "neeratu",
      status: "available",
      price: null,                            // PLACEHOLDER
      stock: "rust",
      art: "grain",
      short: "Our grandmothers' coconut-milk scrub. Keralam's red parboiled chamba rice is roasted and milled to flour and soft granules, and blended with coconut milk. With water it turns milky: a mask first, then a gentle polish.",
      steps: [
        { verb: "Shake",   text: "Shake the closed container." },
        { verb: "Mix",     text: "Mix 3 level tablespoons with 7 teaspoons of water." },
        { verb: "Spread",  text: "Spread on damp skin." },
        { verb: "Leave",   text: "Leave 5–10 minutes." },
        { verb: "Massage", text: "Massage for 1–2 minutes." },
        { verb: "Rinse",   text: "Rinse. Follow with Venna or Elam." }
      ],
      main: ["chamba-rice", "coconut-milk"],
      cautions: [
        "Not on broken, sunburnt, freshly shaved or waxed skin.",
        "Pour, do not puff; avoid breathing in the powder.",
        "Rinse the floor; it can be slippery.",
        "Keep the bottle dry.",
        "Contains coconut and rose geranium essential oil."
      ]
    },
    {
      id: "venna",
      name: "Venna",
      local: "വെണ്ണ",
      descriptor: "Kokum and coconut milk body balm",
      format: "Leave-on body balm, made without water. For all year.",
      pack: "50 g, in a jar",
      when: "after",
      scent: "vanilla",
      category: "body",
      collection: "neeratu",
      status: "available",
      price: null,                            // PLACEHOLDER
      stock: "butter",
      art: "wave",
      short: "Venna is the soft white butter churned at home. Our balm is built on kokum, the fat of a Western Ghats fruit tree, and carried with coconut milk. It melts at skin warmth into a light film that holds in the moisture of the bath.",
      steps: [
        { verb: "Pat",   text: "After the bath, on almost-dry skin." },
        { verb: "Warm",  text: "A little with dry fingers, warmed between the palms." },
        { verb: "Press", text: "Press it on." }
      ],
      main: ["kokum", "coconut-milk", "coconut-oil"],
      cautions: [
        "Keep water out of the jar.",
        "Softens in heat; keep it cool.",
        "Contains coconut, beeswax and vanilla essential oil."
      ]
    },
    {
      id: "elam",
      name: "Elam",
      local: "ഏലം",
      descriptor: "Sal butter and cardamom winter balm",
      format: "Leave-on body balm, made without water. For colder weather.",
      pack: "50 g, in a jar",
      when: "after",
      scent: "cardamom",
      category: "body",
      collection: "neeratu",
      status: "available",
      price: null,                            // PLACEHOLDER
      stock: "pod",
      art: "seed",
      short: "Elam is cardamom, grown in the misty hills of Idukki. Venna's winter sister, Elam is made on sal butter, a softer Indian fat that stays easy to spread in the cold, with coconut milk and the warm, clean scent of cardamom.",
      steps: [
        { verb: "Pat",   text: "After the bath, on almost-dry skin." },
        { verb: "Warm",  text: "A little, warmed between dry palms." },
        { verb: "Press", text: "Press it over the skin." }
      ],
      main: ["sal-butter", "coconut-milk", "coconut-oil"],
      cautions: [
        "Keep water out of the jar.",
        "Melts sooner than Venna in a warm room.",
        "Contains coconut and cardamom essential oil."
      ]
    },
    {
      id: "kaappi",
      name: "Kaappi",
      local: "കാപ്പി",
      descriptor: "Coffee, cocoa and kokum body scrub",
      format: "Water-free scrub. Rinse-off, for the body.",
      pack: "200 g, in a wide-mouthed jar",
      when: "weekly",
      scent: "coffee",
      category: "body",
      collection: "range",
      status: "available",
      price: null,                            // PLACEHOLDER
      stock: "coffee",
      art: "seed",
      short: "Kaappi is coffee, grown in the shade on the hills of the Western Ghats. Our scrub is finely ground arabica and cocoa in kokum butter, with green gram and oat flour, so it polishes the skin and rinses away clean.",
      steps: [
        { verb: "Scoop",   text: "A heaped tablespoon, with a dry spoon." },
        { verb: "Circle",  text: "Light circles over damp skin." },
        { verb: "Wait",    text: "Leave it a minute." },
        { verb: "Rinse",   text: "Rinse with lukewarm water. Two or three times a week, in place of Chamba that day." }
      ],
      main: ["arabica-coffee", "kokum", "green-gram"],
      cautions: [
        "Body only. Not on broken, freshly shaved or sunburnt skin.",
        "Makes the floor slippery: rinse it, and let the drain run.",
        "Can mark light towels and grout.",
        "Keep water out of the jar.",
        "Contains coconut, soy, oat and green gram."
      ]
    },
    {
      id: "veru",
      name: "Veru",
      local: "വേര്",
      descriptor: "Mango butter foot balm",
      format: "Rich leave-on balm, made without water. For the heels and feet, at night.",
      pack: "50 g, in a jar",
      when: "night",
      scent: "ramacham",
      category: "feet",
      collection: "neeratu",
      status: "available",
      price: null,                            // PLACEHOLDER
      stock: "sandal",
      art: "bark",
      short: "Veru means root. Ramacham, the root of vetiver, was woven into Keralam mats and fans for its cool, earthy scent. Veru is a thick night balm that softens dry, rough heels, made on mango butter and beeswax, with ramacham and a touch of clove leaf.",
      steps: [
        { verb: "Take",  text: "A small scoop, with dry fingers." },
        { verb: "Rub",   text: "Into damp heels and the dry parts of the feet, at night." },
        { verb: "Cover", text: "Put on cotton socks and leave it overnight." }
      ],
      main: ["mango-butter"],
      cautions: [
        "Slippery on bare tiles: put the socks on straight away.",
        "Not on open cracks or broken skin, not between the toes, not for children.",
        "If you have diabetes or poor feeling in your feet, show any cracks to a doctor.",
        "Keep water out of the jar.",
        "Contains lanolin (from wool), beeswax, mango, a coconut-derived ester, and vetiver and clove leaf essential oils."
      ]
    }
  ],

  /* ------------------------------------------------------------------
     RITUALS
     `products` are the products for this ritual, in order.
     `pick: "one"` means they are alternatives (choose one);
     `pick: "all"` (the default) means they are used together.
     `then` names the ritual that follows. A product may sit in any
     number of rituals. Steps come from the products themselves.
  ------------------------------------------------------------------ */
  /* RITUALS, as in Ulo-Rituals.pdf (23 Dec 2026). Each is a list of slots
     in the order they are used; a slot with two products is a choice
     ("Chembarathi or Enna"). The site remembers a choice across rituals.
     `when` is the line under the name (from the sheet). */
  rituals: [
    {
      id: "ennum",
      name: "Ennum",
      local: "എന്നും",
      when: "Every day",
      intro: "Wash, then seal. Chembarathi or Enna in the bath, Venna or Elam after it.",
      slots: [["chembarathi", "enna"], ["venna", "elam"]]
    },
    {
      id: "thechukuli",
      name: "Thechukuli",
      local: "തേച്ചുകുളി",
      when: "Body polish",
      intro: "The bath with a polish: wash with Chembarathi or Enna, polish with Chamba or Kaappi, then seal with Venna or Elam.",
      need: "For Chamba: a dry bowl, a spoon and water.",
      slots: [["chembarathi", "enna"], ["chamba", "kaappi"], ["venna", "elam"]]
    },
    {
      id: "kuli",
      name: "Kuli",
      local: "കുളി",
      when: "Body polish with hair wash",
      intro: "The whole bath: Mulla for the hair, then wash, polish and seal.",
      need: "For Chamba: a dry bowl, a spoon and water.",
      slots: [["mulla"], ["chembarathi", "enna"], ["chamba", "kaappi"], ["venna", "elam"]]
    },
    {
      id: "adimudi",
      name: "Adimudi",
      local: "അടിമുടി",
      when: "Head to toe",
      intro: "From the hair to the heels: Mulla, then wash and seal, and Veru on the heels at night, under cotton socks.",
      need: "For Veru: cotton socks.",
      slots: [["mulla"], ["chembarathi", "enna"], ["venna", "elam"], ["veru"]]
    },
    {
      id: "mukham",
      name: "Mukham",
      local: "മുഖം",
      when: "Face",
      intro: "Podi to wash, Poovu as the gel, and Kunkumam as the last thing at night.",
      slots: [["podi"], ["poovu"], ["kunkumam"]]
    }
  ],

  /* The rows of the ritual chooser on the home page, top to bottom, as in
     Ulo-Rituals.pdf: each is a step (one product or a choice) and its label. */
  ritualRows: [
    { slot: ["mulla"],                label: "Shampoo butter" },
    { slot: ["chembarathi", "enna"],  label: "Body wash" },
    { slot: ["chamba", "kaappi"],     label: "Body polish" },
    { slot: ["venna", "elam"],        label: "Body balm" },
    { slot: ["veru"],                 label: "Foot balm" },
    { slot: ["podi"],                 label: "Face wash powder" },
    { slot: ["poovu"],                label: "Face gel" },
    { slot: ["kunkumam"],             label: "Face balm" }
  ],

  /* Shown on hover (or briefly after a tap) wherever a choice is made. No season or month is assumed: people buy from everywhere. */
  chooseTips: {
    chembarathi: "A paste that lathers, for every day.",
    enna: "An oil that turns milky with water.",
    chamba: "A mask polish, once or twice a week.",
    kaappi: "A coffee scrub, two or three times a week.",
    venna: "For every day, all year.",
    elam: "Richer and warmer, for when your weather turns cold."
  },

  /* ------------------------------------------------------------------
     HOME PAGE. `sequence` is the run of rituals the home page walks
     through, and the order the cart is shown in.
  ------------------------------------------------------------------ */
  home: {
    /* The first thing on the home page: who ULO is, in a few lines. Taken from
       the pamphlet's "Why Ulo exists" (Ulo-Pamphlet-2pp.pdf). PROVISIONAL copy. */
    philosophy: {
      label: "Traditional bathing rituals from Indian homes, rediscovered",
      title: "Our grandmothers scrubbed us clean with coconut milk.",
      text: "ULO was born out of necessity. After a life-changing illness, one of us could no longer use the skincare she had always relied on. The search led home, to Keralam, where the bath was made from the kitchen and the garden, and it turned the bath from a chore into a ritual: a time to let go of what the day left on you, and to build yourself back up.",
      principles: [
        { title: "Not Ayurveda as a word", text: "How it was practised in ordinary households, by women who never called it anything." },
        { title: "True to the ingredients", text: "Modern cosmetic science only where it helps: a mild cleanser, water-free formulas, a gentle preservative." },
        { title: "Made by hand", text: "In small batches in Thiruvananthapuram." }
      ]
    },
    sub: "Things for the bath, each with the ritual that goes with it: what to use, how to use it, and in its right order. Choose a ritual and everything it needs comes with it.",   // PROVISIONAL
    sequenceTitle: "Choose your ritual",
    sequenceIntro: "Five rituals, from washing the face to the whole bath, head to toe. Tap one to see its steps; one button adds the whole set to your bath.",
    /* The rituals as steps down into the kulam: the face at the top, head to toe in the water. */
    kadavu: ["mukham", "ennum", "thechukuli", "kuli", "adimudi"],
    kadavuTop: "Tap a step. The face is at the top; head to toe is down in the water.",
    kadavuWater: "The kulam",
    chooserCaption: "Ulo rituals: the products in each, in the order you use them",
    builderTitle: "Build your bath",
    builderIntro: "One product for each step. Change any of the choices, then add the lot.",
    sequence: ["ennum", "thechukuli", "kuli", "adimudi", "mukham"]
  },

  story: {
    title: "Our story",
    /* The story page: short sections, plain words. A section is
       { title, text: [paragraphs] } and may add `list: [lines]` or
       `track: true` (shows the launch-stage track). PROVISIONAL copy,
       taken mostly from the pamphlet (Ulo-Pamphlet-2pp.pdf). */
    lede: "ULO makes bath products from the old household bathing traditions of Keralam. We are a small business started by three co-founders in Vellayani, Thiruvananthapuram, and we are not on sale yet.",
    sections: [
      { title: "Why we started",
        text: ["ULO began out of necessity. After a serious illness, one of us could no longer use the skincare she had always relied on. She went back to how the bath was made at home in Keralam: fresh coconut milk, crushed hibiscus, rice, green gram, a spoon of oil. It suited her skin, and we wanted to keep that knowledge from dying out."] },
      { title: "What we make",
        text: ["Eleven products, head to toe. Eight are our first edition, Neeraattu, the Keralam Edition:"],
        list: ["Mulla: conditioning shampoo butter",
               "Podi: green gram face wash powder",
               "Chembarathi: hibiscus and coconut milk body wash",
               "Enna: coconut cleansing oil",
               "Chamba: red rice, coconut milk and rose geranium mask polish, once or twice a week",
               "Venna: kokum body balm, for all year",
               "Elam: sal butter and cardamom balm, for colder weather",
               "Veru: mango butter foot balm, at night",
               "And three more from Ulo: Poovu, a shankhupushpam (butterfly pea) gel for the face; Kunkumam, a saffron night balm for the face; and Kaappi, a coffee scrub for the body"] },
      { title: "How we make them",
        text: ["We stay as close as we can to the original ingredients. Modern cosmetic science comes in only where it helps: a mild cleanser in place of harsh soap, water-free formulas that do not spoil, and a gentle preservative where one is needed.",
               "We are not selling Ayurveda as a label. This is how the bath was done in ordinary Keralam homes, by women who never called it anything."] },
      { title: "Where we are now",
        text: ["We are trying the products at home with our first users and collecting their feedback. They have not been lab-tested yet, and nothing is for sale. We will sell only once the cosmetic manufacturing licence is issued and the products have passed safety and stability testing."],
        track: true },
      { title: "What we tell you, and what we do not claim",
        text: ["Each product page shows the main ingredients. The full ingredient list, including preservatives, is printed on the pack.",
               "Our products are cosmetics. They clean and condition skin and hair. They do not treat or cure anything."] },
      { title: "Who we are",
        text: ["Supriya (founder and managing director) with co-founders Nithin and Apoorva. Ulo is the Igbo word for home. Our aim is to make the products in our own licensed unit in Keralam, run by women we train. We have not started that yet; we will say so here when we do."] }
    ],
    /* The team, shown as a row of photos under "Who we are", in this order
       (Supriya in the middle). Only members with a `photo` are shown.
       All three photos in (Apoorva added 13 Dec 2026). */
    team: {
      members: [
        { name: "Apoorva",    role: "Co-founder", areas: "Brand & Design",
          photo: { src: "images/apoorva.jpg", alt: "Apoorva holding sunflowers" } },
        { name: "Supriya", role: "Founder", areas: "Managing Director",
          photo: { src: "images/supriya.jpg", alt: "Supriya holding Maakri the cat" } },
        { name: "Nithin",     role: "Co-founder", areas: "Operations & Growth",
          photo: { src: "images/nithin.jpg", alt: "Nithin" } }
      ]
    },
    /* "Who's at home": the pets, after the team. A member with no `photo`
       shows a line drawing (`kind`: "cat" or "dog") until a photo is added. To add one:
       put the picture in images/ (square, about 900 px) and set
       photo: { src: "images/<name>.jpg", alt: "..." }.  PROVISIONAL copy. */
    family: {
      title: "Who's at home",
      intro: "Ulo means home, and our homes are not only the three of us. These are the ones who share them with the trials.",
      members: [
        { name: "Maakri", kind: "cat", note: "Cat", photo: null },
        { name: "Aakri",  kind: "cat", note: "Cat", photo: null },
        { name: "Peekri", kind: "cat", note: "Cat", photo: null },
        { name: "Butter", kind: "dog", note: "Apoorva's dog", photo: null },
        { name: "Bubbly", kind: "dog", note: "Apoorva's dog", photo: null }
      ]
    },
    pull: "When we say ritual, we mean traditional plants and the knowledge of how to use them, brought into modern life.",
    teaserLabel: "Where it began",
    teaser: "ULO began at home, with a daughter whose skin could no longer take scrubs and soaps, and a grandmother's bath of rice, coconut milk and a few plants from the backyard.",
    portrait: { src: "images/supriya.jpg", alt: "Supriya holding Maakri the cat", w: 900, h: 900,
                caption: "Supriya, founder and managing director, with Maakri." },
    lead: { src: "images/coconut-milk.jpg", alt: "Hands cracking a coconut, milk pouring out", w: 1200, h: 800,
            caption: "Stock photograph by Roberto Muñoz." }
  },

  /* ------------------------------------------------------------------
     LAUNCH STAGE. Change `stage` to move the whole site forward:
       "home-trials" -> "bench-test" -> "pilot" -> "open"
     Every piece of stage wording on the site (top notice, buttons, the
     list page, the "where we are" track) is read from here. A stage
     only needs to list the wording that differs from `defaults`.
  ------------------------------------------------------------------ */
  launch: {
    stage: "home-trials",
    trackTitle: "Where we are",
    defaults: {
      cta: "Tell me when it opens",
      cartCta: "Tell me when it opens",
      priceNote: "Prices are not set yet.",
      listEyebrow: "The last step, for now",
      submit: "Put me on the list",
      terms: [
        "No payment is taken.",
        "Your number is used only to tell you when we open.",
        "We will sell only once the cosmetic manufacturing licence is issued and the products have passed safety and stability testing."
      ]
    },
    stages: [
      {
        id: "home-trials",
        name: "Home trials",
        note: "We are collecting feedback from the first set of our users.",
        notice: ["Not on sale yet. We are still trialling these at home.", "No payment is taken."],
        bandTitle: "We are at the home trial stage",
        bandText: "The products are still being trialled at home and have not been lab-tested. Leave your name and contact details and we will inform you when they are ready. This is only a list: nothing is on sale and no payment is taken.",
        listTitle: "Tell me when it opens",
        listBody: "Nothing is for sale yet. We are a new company and the products are still being trialled at home; they have not been lab-tested. After the home trials comes a bench test, then a small pilot, then sale. We cannot yet say when. Leave your name and WhatsApp number and we will message you when you can buy.",
        done: "We will message {phone} when you can buy. Nothing has been charged, and nothing is on sale yet."
      },
      {
        id: "bench-test",
        name: "Bench test",
        note: "A first small batch, made and checked before anyone buys.",
        notice: ["Not on sale yet. A first small batch is being made and checked.", "No payment is taken."],
        bandTitle: "Not on sale yet",
        bandText: "The home trials are done and a first small batch is being made and checked. Leave your name and we will tell you when you can buy. No payment is taken.",
        listTitle: "Tell me when it opens",
        listBody: "Nothing is for sale yet. The home trials are done and a first small batch is being made and checked. A small pilot comes next, then sale. We cannot yet say when. Leave your name and WhatsApp number and we will message you when you can buy.",
        done: "We will message {phone} when you can buy. Nothing has been charged, and nothing is on sale yet."
      },
      {
        id: "pilot",
        name: "Pilot",
        note: "A small batch for the first people on the list.",
        notice: ["The pilot: a small first batch, for people on the list.", "Payment only at dispatch."],
        bandTitle: "Join the pilot",
        bandText: "We are selling a small pilot batch to people on the list. Leave your name and we will message you. Payment only at dispatch.",
        cta: "Join the pilot",
        cartCta: "Reserve in the pilot",
        priceNote: "Prices are confirmed when we message you.",
        listTitle: "Join the pilot",
        listBody: "We are a new company, and we are excited and curious to know what you think of our products. We are starting with a small pilot batch. Leave your name and WhatsApp number and we will message you when your products are ready, and we will be glad to hear how you find them. No payment is taken now.",
        done: "We will message {phone} about the pilot batch. Nothing has been charged."
      },
      {
        id: "open",
        name: "On sale",
        note: "Open to everyone.",
        notice: ["Now on sale.", "Ships across India."],
        bandTitle: "Now on sale",
        bandText: "Leave your name and WhatsApp number and we will confirm your order.",
        cta: "Order on WhatsApp",
        cartCta: "Place the order",
        priceNote: "",
        listTitle: "Place the order",
        listBody: "Leave your name and WhatsApp number and we will message you to confirm the order.",
        done: "We will message {phone} to confirm your order."
      }
    ]
  },

  legal: {
    disclaimer: "Disclaimer: Our products are cosmetics. They clean and condition skin and hair. They do not treat or cure any condition. Most contain coconut; each product's cautions say what it contains. Full ingredient lists, including preservatives, are printed on the pack.",
    photos: "Photographs by Roberto Muñoz and Polina Tankilevitch (Pexels), and Krzysztof Ziarnek, Sanjay Acharya, Phadke09, Debuapriyo and Salil Kumar Mukherjee (Wikimedia Commons, CC BY-SA), Alex Lomas (Wikimedia Commons, CC BY) and Greek Food Ta Mystika (Wikimedia Commons, CC0). Each is credited under its picture."
  }
};
