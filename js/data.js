/*
  ULO — the whole catalogue in one file.

  Everything a visitor reads about a product, ritual, step, ingredient or
  caution is rendered from this object. Nothing about any product lives in
  index.html, ulo.css or app.js. To change the catalogue, edit this file only.
  The schema is documented in DESIGN.md.

  Values that are not decided are marked PLACEHOLDER. Search for that word.
  Ingredient lists are names in descending order only: no quantities, no
  percentages and no making steps belong anywhere in this file.
*/
window.ULO = {

  /* ------------------------------------------------------------------ */
  brand: {
    name: "ULO",
    domain: "ulobodycare.com",
    triad: ["Skin", "Soul", "Home"],          // the three words in the logo lockup
    localLang: "ml",                          // language code of the `local` names (Malayalam)
    tagline: "The bath, revisited.",          // PROVISIONAL: the one tagline setting, used in the hero, footer and page title
    line: "Bath care, with its rituals.",     // PROVISIONAL: short descriptive line under the tagline
    stock: "khaki",                           // the brand's own paper colour (hero, pilot card)
    parent: "Radhu's",                        // parent company, shown in the footer
    parentNote: "Supriya is starting Radhu's to bring her mother's ideas to life.",  // PLACEHOLDER wording from the founders
    proprietor: "Supriya AR",
    location: "Vellayani, Thiruvananthapuram, Kerala, India",
    email: "hello@ulobodycare.com",           // PLACEHOLDER: mailbox not confirmed
    whatsapp: "91XXXXXXXXXX",                 // PLACEHOLDER: business WhatsApp number
    copyrightYear: 2026,
    pricePlaceholder: "₹ —",                  // PLACEHOLDER: shown when a product has price: null
    cartName: "Your bath"                     // what the cart is called everywhere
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
    bark:     "#4a4433"
  },

  /* ------------------------------------------------------------------
     COLLECTIONS. A collection is a set of products from one place, like
     a publisher's title. Each product names its collection. Add a new
     entry here when a new collection exists; the shop then groups and
     filters by collection without any design change.
  ------------------------------------------------------------------ */
  collections: [
    {
      id: "paal",
      name: "Paal",
      meaning: "milk",
      origin: "Kerala, India",
      showTitle: false,                       // false hides the big "Collection one / PAAL" title block; the note still shows
      note: "Paal (Malayalam: പാൽ) is the Malayalam word for milk, for the coconut milk in our products."
    }
  ],

  /* ------------------------------------------------------------------
     Ways to browse. Each product names one `when` and one `scent`.
     The shop builds its filters from whichever of these are in use.
  ------------------------------------------------------------------ */
  whens: [
    { id: "daily",  name: "Daily" },
    { id: "weekly", name: "Once a week" },
    { id: "after",  name: "After the bath" }
  ],
  scents: [
    { id: "jasmine",   name: "Jasmine" },
    { id: "patchouli", name: "Patchouli" },
    { id: "cardamom",  name: "Cardamom" },
    { id: "unscented", name: "Unscented" }
  ],

  /* CATEGORIES (optional, unused). If products are ever grouped by kind,
     list the kinds here and give products a `category`; the shop shows a
     filter once two or more are in use. The logo's SKIN / SOUL / HOME is
     the brand triad, not a product category. */
  categories: [],

  /* ------------------------------------------------------------------
     INGREDIENTS: one entry per ingredient, shared by every product that
     uses it. Only `id` and `name` are required. `detail` is a short
     plain gloss shown beside the name; `note` is shown when a product
     marks the ingredient as key.
  ------------------------------------------------------------------ */
  ingredients: [
    { id: "coconut-milk-powder", name: "Coconut milk powder", note: "In every product of the Paal collection. Paal is the Malayalam word for milk." },
    { id: "glycerin",            name: "Glycerin" },
    { id: "sci",                 name: "SCI", detail: "sodium cocoyl isethionate" },
    { id: "hibiscus",            name: "Hibiscus flower powder" },
    { id: "rice-starch",         name: "Rice starch" },
    { id: "grape-seed",          name: "Grape seed extract" },
    { id: "green-tea",           name: "Green tea extract" },
    { id: "euxyl",               name: "Euxyl PE 9010", detail: "preservative" },
    { id: "patchouli-oil",       name: "Patchouli essential oil", note: "The scent." },
    { id: "vitamin-e",           name: "Vitamin E" },
    { id: "chamba-granules",     name: "Chamba rice granules", detail: "roasted", note: "Chamba red rice from the paddy fields of Thrissur." },
    { id: "chamba-flour",        name: "Chamba rice flour", detail: "roasted" },
    { id: "bamboo-silica",       name: "Bamboo silica" },
    { id: "kaolin",              name: "Kaolin" },
    { id: "precipitated-silica", name: "Precipitated silica" },
    { id: "panthenol",           name: "DL-panthenol" },
    { id: "jasmine-oil",         name: "Jasmine essential oil", note: "The scent. Mulla is the small, intoxicatingly fragrant jasmine of Kerala, also worn as flowers in a bride's hair." },
    { id: "niacinamide",         name: "Niacinamide" },
    { id: "licorice",            name: "Licorice root extract" },
    { id: "squalane",            name: "Squalane" },
    { id: "glycine",             name: "Glycine" },
    { id: "allantoin",           name: "Allantoin" },
    { id: "jojoba",              name: "Jojoba oil" },
    { id: "aloe",                name: "Aloe vera powder" },
    { id: "kokum-butter",        name: "Kokum butter" },
    { id: "coconut-oil",         name: "Coconut oil" },
    { id: "cct",                 name: "Caprylic/capric triglyceride" },
    { id: "rice-bran-wax",       name: "Rice bran wax" },
    { id: "isoamyl-laurate",     name: "Isoamyl laurate" },
    { id: "beeswax",             name: "Beeswax" },
    { id: "silica",              name: "Silica" },
    { id: "sal-butter",          name: "Sal butter" },
    { id: "cardamom-oil",        name: "Cardamom essential oil", note: "The scent." },
    { id: "fractionated-coconut-oil", name: "Fractionated coconut oil" },
    { id: "polysorbate-80",      name: "Polysorbate 80" }
  ],

  /* ------------------------------------------------------------------
     SAFETY: the block that applies to every product. Written once,
     shown on every product page and every ritual page.
  ------------------------------------------------------------------ */
  safety: {
    title: "On every ULO product",
    items: [
      "External use only.",
      "Patch-test on the inner forearm before first use.",
      "Stop if irritation occurs.",
      "Not for broken or irritated skin.",
      "Contains coconut.",
      "Body only, never face or scalp.",
      "Keep away from children.",
      "Store below 30 °C, out of sunlight."
    ]
  },

  /* ------------------------------------------------------------------
     PRODUCTS
     `steps` is how the product is used. The ritual pages are built from
     these steps, so the how-to-use is written in one place only.
     `ingredients` is the full list in descending order; an entry is an
     ingredient id, or { id, key: true } to feature it above the list.
  ------------------------------------------------------------------ */
  products: [
    {
      id: "chembarathi",
      name: "Chembarathi",
      local: "ചെമ്പരത്തി",
      descriptor: "Coconut milk and hibiscus wash paste",
      format: "Waterless glycerin paste. Rinse-off body wash.",
      pack: "90 ml tube",
      when: "daily",
      scent: "patchouli",
      collection: "paal",
      status: "available",                    // "available" = can be added, "coming" = shown only
      price: null,                            // PLACEHOLDER
      stock: "hibiscus",
      art: "hibiscus",
      short: "A daily body wash in a waterless paste, made with coconut milk and hibiscus. Add water in your palm and it lathers.",
      steps: [
        { verb: "Squeeze", text: "Squeeze about a tablespoon (15 g) onto a dry palm." },
        { verb: "Lather",  text: "Add a little water and massage over wet skin." },
        { verb: "Leave",   text: "Leave the lather 30–60 seconds behind the ears and on the neck, chest and upper back." },
        { verb: "Rinse",   text: "Rinse well." },
        { verb: "Close",   text: "Close the cap at once." }
      ],
      ingredients: [
        "glycerin", "sci", { id: "hibiscus", key: true }, { id: "coconut-milk-powder", key: true }, "rice-starch",
        "grape-seed", "green-tea", "euxyl", { id: "patchouli-oil", key: true }, "vitamin-e"
      ],
      cautions: [
        "Keep the tube outside the shower, closed, cap up, away from light.",
        "Use within 4 weeks of opening. Discard if it swells, smells sour or shows spots.",
        "Keep out of the eyes. Rinse with water if it gets in.",
        "May tint pale towels and grout. Rinse the floor.",
        "May feel slightly warm on wet skin. That is the glycerin.",
        "Contains patchouli essential oil."
      ]
    },
    {
      id: "enna",
      name: "Enna",
      local: "എണ്ണ",
      descriptor: "Coconut cleansing oil",
      format: "Clear, waterless oil. Rinse-off body cleansing.",
      pack: "90 ml tube",
      when: "daily",
      scent: "patchouli",
      collection: "paal",
      status: "available",
      price: null,                            // PLACEHOLDER
      stock: "oil",
      art: "drop",
      short: "A clear, waterless coconut oil for daily cleansing. Massage it on, add water until it turns milky, then rinse.",
      steps: [
        { verb: "Squeeze", text: "Squeeze a little into dry hands." },
        { verb: "Massage", text: "Massage over dry or damp skin." },
        { verb: "Add water", text: "Add water until it turns milky." },
        { verb: "Rinse",   text: "Rinse." },
        { verb: "Close",   text: "Close the cap at once." }
      ],
      ingredients: [
        { id: "fractionated-coconut-oil", key: true }, "polysorbate-80", "euxyl", { id: "patchouli-oil", key: true }, "vitamin-e"
      ],
      cautions: [
        "Makes the shower floor very slippery. Rinse the floor and take care stepping out.",
        "Keep out of the eyes. Rinse with water if it gets in.",
        "Keep the tube closed and out of the shower. Discard if it turns cloudy or smells off.",
        "Contains patchouli essential oil."
      ]
    },
    {
      id: "chamba",
      name: "Chamba",
      descriptor: "Coconut milk, rice and jasmine mask body polish",
      format: "Dry powder, mixed with water before use. A soapless rinse-off body polish.",
      pack: "100 g sifter, with a desiccant packet",
      when: "weekly",
      scent: "jasmine",
      collection: "paal",
      status: "available",
      price: null,                            // PLACEHOLDER
      stock: "rust",
      art: "grain",
      short: "Our signature body polish, a tropical cousin of the ubtan. Roasted Chamba red rice from the paddy fields of Thrissur and dried coconut milk, in a powder you mix with water into a soft paste. Apply it to the body, leave it on for a few minutes, then massage and rinse: the rice polishes without scratching and cleanses as it goes, so no soap is needed. Try it once a week. Leaves skin smooth and polished.",
      steps: [
        { verb: "Shake",   text: "Shake the closed container. Pour 3 level tablespoons (30 g) into a dry bowl." },
        { verb: "Mix",     text: "Mix with 7 teaspoons (36 ml) of water." },
        { verb: "Apply",   text: "Apply over damp skin with flat hands." },
        { verb: "Leave",   text: "Leave 5–10 minutes. Do not let it dry." },
        { verb: "Massage", text: "Wet your hands and massage in slow circles for 1–2 minutes." },
        { verb: "Rinse",   text: "Rinse lukewarm." }
      ],
      ingredients: [
        { id: "coconut-milk-powder", key: true }, { id: "chamba-granules", key: true }, "chamba-flour", "bamboo-silica", "kaolin",
        "precipitated-silica", "panthenol", { id: "jasmine-oil", key: true }, "niacinamide", "licorice", "squalane", "glycine",
        "euxyl", "allantoin", "jojoba", "vitamin-e", "aloe"
      ],
      cautions: [
        "Once a week only.",
        "Never on broken, sunburnt, freshly shaved or waxed skin.",
        "Fine powder: do not inhale. Pour gently.",
        "Leaves the floor slippery. Rinse the shower floor.",
        "Keep it closed and dry. Never pour with wet hands.",
        "Leave the desiccant packet in. It is not to be eaten or mixed in.",
        "Contains jasmine essential oil."
      ],
      photo: { src: "images/chamba-rice.jpg", alt: "Red rice on a wooden spoon", w: 1200, h: 800,
               caption: "Red rice. Stock photograph by Polina Tankilevitch, until we have our own." }
    },
    {
      id: "mulla",
      name: "Mulla",
      local: "മുല്ല",
      descriptor: "Coconut milk and kokum lotion bar",
      format: "Leave-on bar, made without water.",
      pack: "About 45 g, wrapped in butter paper inside a jar",
      when: "after",
      scent: "jasmine",
      collection: "paal",
      status: "available",
      price: null,                            // PLACEHOLDER
      stock: "kokum",
      art: "flower",
      short: "A moisturising lotion in bar form, for after the bath. Kokum butter, coconut oil and dried coconut milk in a firm, dry-finish bar, without the mess of a liquid or cream lotion. Inspired by the after-bath oil rituals of Kerala homes. Named after mulla, the Kerala jasmine: the same scent as in Chamba, but lighter, so the two pair well.",
      steps: [
        { verb: "Pat",    text: "After the bath, pat skin almost dry." },
        { verb: "Glide",  text: "Glide the bar over arms and legs." },
        { verb: "Smooth", text: "Smooth in with the palms." },
        { verb: "Keep",   text: "Keep it in its paper and jar, out of the bathroom and sun." }
      ],
      ingredients: [
        { id: "kokum-butter", key: true }, "coconut-oil", "cct", "rice-bran-wax", "squalane", "jojoba", "isoamyl-laurate",
        { id: "coconut-milk-powder", key: true }, "rice-starch", "euxyl", { id: "jasmine-oil", key: true }, "vitamin-e"
      ],
      cautions: [
        "Keep off the back and chest.",
        "Softens in heat: not in a car, the sun or a steamy bathroom.",
        "Contains jasmine essential oil."
      ]
    },
    {
      id: "venna",
      name: "Venna",
      local: "വെണ്ണ",
      descriptor: "Coconut milk and kokum balm",
      format: "Unscented leave-on balm with beeswax, made without water.",
      pack: "About 45 g, in a jar",
      when: "after",
      scent: "unscented",
      collection: "paal",
      status: "available",
      price: null,                            // PLACEHOLDER
      stock: "butter",
      art: "wave",
      short: "An unscented balm of kokum butter, with beeswax. Warm a little between your palms and smooth it over skin after the bath.",
      steps: [
        { verb: "Pat",    text: "After the bath, pat skin almost dry." },
        { verb: "Warm",   text: "Warm a little between dry palms." },
        { verb: "Smooth", text: "Smooth over arms and legs." }
      ],
      ingredients: [
        { id: "kokum-butter", key: true }, "cct", "coconut-oil", "squalane", "jojoba", { id: "beeswax", key: true },
        { id: "coconut-milk-powder", key: true }, "silica", "euxyl", "vitamin-e"
      ],
      cautions: [
        "Contains beeswax, so it is not vegan. Unscented.",
        "Keep off the back and chest.",
        "Softens or melts in heat. It may turn grainy if it melts and resets, but is still safe to use.",
        "Scoop with dry hands and keep water out of the jar."
      ]
    },
    {
      id: "elam",
      name: "Elam",
      local: "ഏലം",
      descriptor: "Coconut milk and sal balm",
      format: "Cardamom-scented leave-on balm, for colder weather.",
      pack: "About 45 g, in a jar",
      when: "after",
      scent: "cardamom",
      collection: "paal",
      status: "available",
      price: null,                            // PLACEHOLDER
      stock: "pod",
      art: "seed",
      short: "A cardamom-scented balm of sal butter, for colder weather. Warm a little between your palms and smooth it over skin after the bath.",
      steps: [
        { verb: "Pat",    text: "After the bath, pat skin almost dry." },
        { verb: "Warm",   text: "Warm a little between dry palms." },
        { verb: "Smooth", text: "Smooth over arms and legs." }
      ],
      ingredients: [
        { id: "sal-butter", key: true }, "cct", "coconut-oil", "squalane", "jojoba", { id: "coconut-milk-powder", key: true },
        "rice-bran-wax", "silica", "euxyl", { id: "cardamom-oil", key: true }, "vitamin-e"
      ],
      cautions: [
        "Melts sooner than Venna, so it is a cold-weather balm. It may turn grainy if it melts and resets, but is still safe.",
        "Keep off the back and chest.",
        "Scoop with dry hands and keep water out of the jar.",
        "Contains cardamom essential oil."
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
  rituals: [
    {
      id: "daily-wash",
      name: "The daily wash",
      when: "Every day",
      perWeek: 7,
      intro: "The everyday bath. A wash paste or a cleansing oil: choose the one that suits you.",
      products: ["chembarathi", "enna"],
      pick: "one",
      then: "after-the-bath"
    },
    {
      id: "weekly-polish",
      name: "The weekly polish",
      when: "Once a week",
      perWeek: 1,
      intro: "A ritual, not a rush. Once a week, a paste of rice and coconut milk, applied, left on, massaged in and rinsed off. No soap needed.",
      need: "A dry bowl, a spoon and water.",
      products: ["chamba"],
      then: "after-the-bath"
    },
    {
      id: "after-the-bath",
      name: "After the bath",
      when: "After every bath",
      perWeek: 7,
      intro: "Inspired by the after-bath oil rituals of Kerala homes. A scented bar, an unscented balm, or a cardamom balm for colder weather. It follows the daily wash or the weekly polish.",
      products: ["mulla", "venna", "elam"],
      pick: "one"
    }
  ],

  /* ------------------------------------------------------------------
     HOME PAGE. `sequence` is the run of rituals the home page walks
     through, and the order the cart is shown in.
  ------------------------------------------------------------------ */
  home: {
    sub: "Things for the bath, each with the ritual that goes with it: what to use, how to use it, and in its right order. Choose a ritual and everything it needs comes with it.",   // PROVISIONAL
    sequenceTitle: "The order of things",
    sequenceIntro: "A bath has an order. Here it is, written down: wash, polish once a week, and finish.",
    builderTitle: "Build your bath",
    builderIntro: "One choice for each ritual. Change any of them, then add the lot.",
    sequence: ["daily-wash", "weekly-polish", "after-the-bath"]
  },

  story: {
    title: "Our story",
    paragraphs: [
      "ULO is a skincare brand started with the idea of bringing back bathing rituals, as a way of caring for yourself and reclaiming yourself.",
      "Our founders grew up in Kerala, the land of Ayurveda, with its age-old wisdom: a place blessed with the herbs that grow on the monsoon-fed slopes of the Sahyadri, and with coconut in abundance. Out of these came bathing rituals that nourish the skin and also calm and centre the body. Through these rituals we aim to bring a person back to their core, their body, their ultimate home.",
      "That is why we chose the name Ulo, the Igbo word for home: at Ulo, beauty feels at home. These rituals involve self-massage and touch, so the beauty they make is not merely skin deep; a few unhurried minutes of them can calm you and lift your mood. That is why we say: at Ulo, come home to your body.",
      "ULO began at home, out of necessity. When Supriya's daughter was diagnosed with a deep vein thrombosis and was under treatment, the scrubs and soaps she had always used suddenly became harsh on her skin. So she went looking for what her grandmother had traditionally used: rice, coconut milk and a few plants from the backyard, mixed fresh. She worked out the recipes for herself, batch by batch, and the gentle mixes suited her skin through her recovery. Supriya watched, used them too, and decided the knowledge should not stay in one house.",
      "In Kerala self-care is part of the culture, and bathing was a ritual, not a rush: coconut milk pressed that morning, rice ground at home, and a grandmother who knew the order of things. This led to the beginning of ULO, a small company run from Vellayani, Thiruvananthapuram, by Supriya AR.",
      "Our first collection is called Paal, from the Malayalam word for milk, because it is built around coconut milk, dried to a powder. Coconut milk is traditionally used in Kerala as a gentle cleanser, and it is moisturising and soothing on the skin. The collection has a wash, a cleansing oil, a weekly body polish you mix with water in place of soap, and the bar and balms you use after the bath to keep skin moisturised.",
      "We are transparent about where we buy our ingredients and what goes into each product. The full ingredient list is on every product page.",
      "ULO is started by a family, and we want to build it with women. Our aim is to make the products in Kerala, in our own licensed unit, and to train women from low-income households to run it. We are at the beginning of that, and we will report what we actually do here, not what we hope to do."
    ],
    /* The team. PLACEHOLDER: names and roles to be confirmed by the founders.
       Add `photo: { src, alt }` to a member later; a ring is drawn when there is none. */
    team: {
      title: "The team",
      note: "A family, to begin with.",
      members: [
        { name: "Supriya AR", role: "Co-founder and proprietor" },
        { name: "Apoorva",    role: "Co-founder" },
        { name: "Nithin",     role: "Co-founder, technology and smart manufacturing" }
      ]
    },
    pull: "When we say ritual, we mean traditional plants and the knowledge of how to use them, brought into modern life.",
    teaserLabel: "Where it began",
    teaser: "ULO began at home, with a daughter whose skin could no longer take scrubs and soaps, and a grandmother's bath of rice, coconut milk and a few plants from the backyard.",
    portrait: { src: "images/supriya.jpg", alt: "Supriya AR holding Maakri the cat", w: 900, h: 900,
                caption: "Supriya AR, co-founder and proprietor, with Maakri." },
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
    disclaimer: "Disclaimer: Our products are cosmetics. They clean, smooth and moisturise skin. They do not treat or cure any condition. All contain coconut. Full ingredient lists, including preservatives, are on each product page and printed on the pack.",
    photos: "Photographs by Roberto Muñoz and Polina Tankilevitch, via Pexels."
  }
};
