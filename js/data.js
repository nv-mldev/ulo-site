/*
  ULO - the whole catalogue in one file.

  ULO sells a ritual, not single products: one bath box (Thodi or Akam) plus
  add-ons. Words about baths and products follow Ulo-Ritual-Cards (30 Dec 2026).
  To change them, edit this file only. Schema: DESIGN.md.
  Only main ingredients appear here by name: no full lists, quantities,
  percentages or making steps belong in this file (it is public).
*/
window.ULO = {
  /* ------------------------------------------------------------------ */
  brand: {
    name: "ULO",
    domain: "ulobodycare.com",
    triad: ["Body", "Soul", "Home"],          // the three words in the logo lockup
    localLang: "ml",                          // language code of the `local` names (Malayalam)
    tagline: "Come home to your body.",       // the one tagline setting, used in the footer and page title
    line: "Bath care, with its rituals.",     // PROVISIONAL: short descriptive line under the tagline
    stock: "khaki",                           // the brand's own paper colour (hero, pilot card)
    parent: "House of Raadha LLP",                        // parent company, shown in the footer
    parentNote: "Supriya is starting House of Raadha LLP to bring her mother's ideas to life.",  // PLACEHOLDER wording from the founders
    company: "House of Raadha LLP",           // the legal entity: an LLP, so no proprietor (footer and ©)
    location: "Vellayani, Thiruvananthapuram, Keralam, India",
    email: "hello@ulobodycare.com",           // PLACEHOLDER: mailbox not confirmed
    whatsapp: "917994116171",                 // orders and the list go to the Ulo bot (same number as the guide)
    guideWhatsapp: "917994116171",            // the Ulo guide (WhatsApp bot): +91 79941 16171, footer QR
    copyrightYear: 2026,
    cartName: "Your bath",                    // what the chosen box and add-ons are called
    mascot: { missing: "Maakri seems to have sat on this page." }
  },

  /* Editions. The home page opens with the one marked current; add the next
     edition as another entry here. moreEditions is the line shown under it. */
  moreEditions: "More editions are on the way.",
  collections: [
    {
      id: "neeratu",
      name: "Neeraattu",
      local: "നീരാട്ട്",
      label: "The Keralam Edition",           // shown in place of "Collection one"
      edition: "",                            // no "Edition one": more editions will make the idea clear
      current: true,                          // the edition the home page opens with
      meaning: "the ritual bath",
      origin: "Keralam, India",
      showTitle: false,                       // false hides the big "The Keralam Edition / NEERAATTU" title block; the note still shows
      note: ""                                 // the heading already says it: Keralam Edition, നീരാട്ട്, "the ritual bath"
    }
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
    { id: "coconut-oil", name: "Coconut oil", local: "വെളിച്ചെണ്ണ",
      note: "Velichenna, the oil of every Keralam bath. It is in the coconut body wash and the coffee scrub.",
      photo: { src: "images/coconut-oil.jpg", alt: "A glass jar of white, set coconut oil with a small wooden scoop", w: 1200, h: 800,
               credit: "Stock photograph by Greek Food Ta Mystika, CC0, via Wikimedia Commons",
               href: "https://commons.wikimedia.org/wiki/File:Coconut-oil-on-wooden-spoon.jpg" } },
    { id: "arabica-coffee", name: "Arabica coffee", local: "കാപ്പി",
      note: "Arabica grows in the shade on the hills of the Western Ghats. We use it dry and finely ground, never brewed.",
      photo: { src: "images/arabica-coffee.jpg", alt: "A branch of an arabica coffee plant with ripe red coffee cherries", w: 1200, h: 797,
               credit: "Alex Lomas, CC BY 2.0, via Wikimedia Commons",
               href: "https://commons.wikimedia.org/wiki/File:Coffea_arabica_(3307537718).jpg" } },
    { id: "mango-butter", name: "Mango butter", local: "മാങ്ങാണ്ടി വെണ്ണ",   // maangaandi venna: butter from the mango stone
      note: "Every Keralam yard has a mango tree. The butter is pressed from the kernel inside the mango stone, the maangayandi.",
      photo: { src: "images/mango-butter.jpg", alt: "A mango stone, its golden fibres dried, on a grey surface", w: 900, h: 1200,
               credit: "Mango stone. Salil Kumar Mukherjee, CC BY-SA 4.0, via Wikimedia Commons",
               href: "https://commons.wikimedia.org/wiki/File:%27Chaunsa%27_mango_stone_(seed).jpg" } }
  ],

  /* ------------------------------------------------------------------
     SAFETY: "Good to know", shown on every how-to page.
  ------------------------------------------------------------------ */
  safety: {
    title: "Good to know",
    items: [
      "Before you begin, try each product on your inner forearm once a day for a few days. If you see redness, itching or swelling, stop and don’t use it.",
      "Don’t polish broken, sunburnt or freshly shaved or waxed skin.",
      "Floors get slippery: sit on a steady stool and rinse the floor well.",
      "If you have diabetes or little feeling in your feet, show heel cracks to a doctor.",
      "The Blue Flower Face Mask lives in the fridge. Keep the rest cool, dry and out of the sun. Use dry hands and keep water out of the packs.",
      "For external use only. Keep out of reach of children.",
      "Use within 8 weeks of the date on the pack (Poovu within 4 weeks; Kaappi and Kunkumam about 3 months)."
    ]
  },

  /* ------------------------------------------------------------------
     PRODUCTS. Never sold alone: each sits inside a bath box or an add-on.
     `name` is the Malayalam name, `descriptor` the English name shown first.
     `flag` is a short instruction shown in the box list ("Leave on ...").
  ------------------------------------------------------------------ */
  products: [
    { id: "mulla", name: "Mullappu", local: "മുല്ലപ്പൂ",
      descriptor: "Jasmine Shampoo Butter", note: "Starts both baths", often: "As required", flag: "",
      collection: "neeratu", status: "available", price: null, main: ["kokum", "coconut-milk"],
      why: "A mild cleanser made from coconut lifts oil gently. Kokum butter and coconut milk soften, and a conditioner smooths each strand so wet hair combs easily. Jasmine essential oil scents it.",
      how: "Wet your hair fully. Take an almond-sized scoop with dry fingers, lather at the scalp, draw it through the lengths and rinse." },
    { id: "chembarathi", name: "Chembarathi", local: "ചെമ്പരത്തി",
      descriptor: "Hibiscus Body Wash", note: "Patchouli", often: "Every day", flag: "",
      collection: "neeratu", status: "available", price: null, main: ["hibiscus", "coconut-milk"],
      why: "Glycerin is the base. It holds water, so skin doesn’t feel tight after washing. Hibiscus petals give the deep red and a silky slip. Coconut milk adds softness, and patchouli the scent.",
      how: "Squeeze about a tablespoon into a dry palm, add a little water and massage over wet skin. Rinse." },
    { id: "enna", name: "Enna", local: "എണ്ണ",
      descriptor: "Coconut Body Wash", note: "Coconut and vanilla", often: "Every day", flag: "",
      collection: "neeratu", status: "available", price: null, main: ["coconut-oil"],
      why: "Coconut oil leaves skin soft as you wash. A mild cleanser made from coconut gives the creamy lather. Glycerin holds water, so skin doesn’t feel tight. Scented with coconut and vanilla.",
      how: "Scoop a little with dry fingers, lather on wet skin and rinse." },
    { id: "chamba", name: "Chamba", local: "ചമ്പ",
      descriptor: "Red Rice Body Polish", note: "Mask and scrub. Rose geranium", often: "Once or twice a week", flag: "Leave on for 5 minutes",
      collection: "neeratu", status: "available", price: null, main: ["chamba-rice", "coconut-milk"],
      why: "Roasted red rice does the polishing: small grains to buff, fine flour to soften. Coconut milk cushions the grains. Panthenol helps skin hold moisture. Rose geranium scents it.",
      how: "Mix 3 level tablespoons with 7 teaspoons of water. Spread on damp skin, leave for 5 minutes, massage with wet hands and rinse." },
    { id: "kaappi", name: "Kaappi", local: "കാപ്പി",
      descriptor: "Coffee Body Scrub", note: "Mask and scrub. Coffee", often: "Once or twice a week", flag: "Leave on for 5 minutes",
      collection: "neeratu", status: "available", price: null, main: ["arabica-coffee", "kokum", "green-gram"],
      why: "Ground coffee gives a fine, even scrub. Coconut oil and kokum butter let it glide and leave skin soft. Green gram and oats cushion it.",
      how: "Massage a heaped tablespoon over damp skin in light circles. Leave for 5 minutes, then massage with wet hands and rinse." },
    { id: "elam", name: "Elam", local: "ഏലം",
      descriptor: "Cardamom Body Bar", note: "On wet skin", often: "Every day", flag: "",
      collection: "neeratu", status: "available", price: null, main: ["kokum", "mango-butter"],
      why: "Kokum and mango butters stay firm in the hand and soften on warm skin. Beeswax and lanolin hold in the water left from your bath. Cardamom scents it.",
      how: "Stroke over wet arms and legs, then pat dry. Keep it off your soles." },
    { id: "venna", name: "Venna", local: "വെണ്ണ",
      descriptor: "Vanilla Body Balm", note: "On almost-dry skin", often: "Every day", flag: "",
      collection: "neeratu", status: "available", price: null, main: ["kokum"],
      why: "Kokum butter is firm in the jar and softens on warm skin. Beeswax slows the loss of moisture. Squalane and jojoba keep it light enough to spread. Vanilla scents it.",
      how: "Warm a little between dry fingers and smooth over almost-dry skin." },
    { id: "podi", name: "Payar", local: "പയർ",
      descriptor: "Green Gram Face Wash", note: "Cleanse and polish", often: "Every day", flag: "",
      collection: "neeratu", status: "available", price: null, main: ["green-gram"],
      why: "Green gram and oats soak up oil and dust. We mill them very fine, so they smooth without scratching. Kaolin, a soft clay, takes up shine. Glycerin keeps the paste gentle. Spearmint and frankincense scent it.",
      how: "Squeeze an almond-sized amount into wet hands. Massage over a wet face for 30 to 60 seconds, keeping clear of the eyes. Rinse." },
    { id: "poovu", name: "Poovu", local: "പൂവ്",
      descriptor: "Blue Flower Face Mask", note: "Mask, 5 to 7 minutes", often: "Two or three times a week", flag: "",
      collection: "neeratu", status: "available", price: null, main: [],
      why: "A light cactus gel cools and hydrates. Niacinamide and panthenol keep skin soft and supple. The blue comes from butterfly pea flowers, with no added dye.",
      how: "Smooth on an even layer, keeping clear of the eyes. Leave for 5 to 7 minutes. Rinse, and leave your skin slightly damp." },
    { id: "kunkumam", name: "Kunkumam", local: "കുങ്കുമം",
      descriptor: "Saffron Face Balm", note: "Seal", often: "Every day", flag: "",
      collection: "neeratu", status: "available", price: null, main: [],
      why: "Jojoba and squalane are light and close to skin’s own oils. Beeswax seals in moisture. Rosehip oil softens. Saffron, steeped slowly in argan and jojoba oils, gives the gold.",
      how: "With clean hands, dampen your face and press in a pea-sized amount. It may tint pale fabric." },
    { id: "churul", name: "Churul", local: "ചുരുൾ",
      descriptor: "Curl Conditioner", note: "For curly hair", often: "After the shampoo", flag: "",
      collection: "neeratu", status: "available", price: null, main: ["mango-butter"],
      why: "Mango butter and argan oil soften. A rich conditioner gives slip, so curls untangle easily. Glycerin holds water. Sweet orange and ylang ylang scent it.",
      how: "After the shampoo, squeeze out the water. Work an almond-sized amount through the lengths with splashes of warm water. Leave for 5 minutes, then rinse very well. Keep off the scalp and out of the eyes." },
    { id: "veru", name: "Veru", local: "വേര്",
      descriptor: "Mango Foot Balm", note: "At night only", often: "Last thing at night", flag: "",
      collection: "neeratu", status: "available", price: null, main: ["mango-butter"],
      why: "Mango butter softens. Castor oil is thick, so it stays where you put it. Lanolin and beeswax hold moisture in. Rice starch takes away the greasy feel. A little clove leaf oil scents it.",
      how: "At night only. Massage into damp heels and pull on cotton socks. Slippery on bare floors. Not on open cracks or broken skin." }
  ],

  /* ------------------------------------------------------------------
     RITUALS: what is sold. `kind: "box"` is a bath (choose one);
     `kind: "addon"` goes with either bath. `slots` are the steps in order
     (the WhatsApp bot reads this shape, so keep one list per step).
     `steps` names the four steps of a box, matching `slots`.
  ------------------------------------------------------------------ */
  rituals: [
    { id: "thodi", kind: "box", name: "Thodi", local: "തൊടി", when: "The garden", often: "", colour: "#14603c",
      intro: "Hibiscus, red rice and cardamom.",
      steps: ["Hair", "Cleanse", "Polish", "Seal"],
      slots: [["mulla"], ["chembarathi"], ["chamba"], ["elam"]],
      allergens: "Coconut, rice, mango, beeswax, lanolin (from wool). Oils of jasmine, patchouli, rose geranium and cardamom." },
    { id: "akam", kind: "box", name: "Akam", local: "അകം", when: "The hearth", often: "", colour: "#9e2a1b",
      intro: "Coconut, coffee and vanilla.",
      steps: ["Hair", "Cleanse", "Polish", "Seal"],
      slots: [["mulla"], ["enna"], ["kaappi"], ["venna"]],
      allergens: "Coconut, rice, oats, green gram, soy, coffee, cocoa, beeswax. Oils of jasmine and vanilla; coconut and vanilla fragrance." },
    { id: "kannaadi", kind: "addon", name: "Kannaadi", local: "കണ്ണാടി", when: "Face, 3 steps", often: "", colour: "#26337a",
      intro: "Wash, mask and balm for the face.",
      slots: [["podi"], ["poovu"], ["kunkumam"]],
      allergens: "Coconut, rice, oats, green gram, beeswax, lanolin. Oils of spearmint and frankincense." },
    { id: "curls", kind: "addon", name: "Churul", local: "ചുരുൾ", when: "Curl conditioner, for curly hair", often: "", colour: "#26337a",
      intro: "A conditioner for curly hair, after the shampoo.",
      slots: [["churul"]],
      allergens: "Mango, rice. Oils of sweet orange and ylang ylang." },
    { id: "feet", kind: "addon", name: "Veru", local: "വേര്", when: "Mango foot balm, for feet", often: "", colour: "#26337a",
      intro: "A balm for the heels, last thing at night.",
      slots: [["veru"]],
      allergens: "Mango, rice, coconut, beeswax, lanolin. Clove leaf oil." }
  ],

  /* The home page is a house: the gate, a short path, then two doors.
     PROVISIONAL copy. The "why a ritual" lines are a draft for the founders:
     no health or treatment claims belong here. */
  home: {
    gate: { line: "A bath the way our homes knew it: a few plants, a few steps, and time.",
            enter: "Come in", skip: "See the rituals" },
    path: [
      { id: "began", title: "Where it began",
        text: ["ULO began at home, with a grandmother’s bath of rice, coconut milk and a few plants from the backyard."],
        photo: { src: "images/coconut-milk.jpg", alt: "Hands cracking a coconut, milk pouring out", w: 1200, h: 800, caption: "Stock photograph by Roberto Muñoz." },
        more: "Read our story" },
      { id: "need", title: "Why a ritual",
        text: ["Most days the bath is over in minutes: one bottle, a quick rinse, out of the door.",
               "In our homes it was never only washing. Something from the kitchen, something from the garden, a little waiting, water poured slowly.",
               "A ritual is those few steps, in the same order, until they become a time you keep for yourself."] },
      { id: "way", title: "Our way",
        text: ["One bath in four steps: hair, cleanse, polish, seal. You do not pick bottles. You pick a bath."] }
    ],
    doorsTitle: "Two baths. Which is yours?",
    addonTitle: "Also, if you like",
    principles: [
      { icon: "home", title: "Home recipes" },
      { icon: "leaf", title: "True ingredients" },
      { icon: "hand", title: "Hand made" }
    ]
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
        text: ["One bath in four steps: hair, cleanse, polish, seal. It comes in two boxes, with add-ons for the face, curly hair and the feet. All are in our first edition, Neeraattu, the Keralam Edition."],
        list: ["Thodi, the garden: hibiscus, red rice and cardamom",
               "Akam, the hearth: coconut, coffee and vanilla",
               "Add-ons: Kannaadi for the face, Churul for curly hair, Veru for the feet"] },
      { title: "How we make them",
        text: ["We stay as close as we can to the original ingredients. Modern cosmetic science comes in only where it helps: a mild cleanser in place of harsh soap, water-free formulas that do not spoil, and a gentle preservative where one is needed.",
               "We are not selling Ayurveda as a label. This is how the bath was done in ordinary Keralam homes, by women who never called it anything.",
               "We make them by hand, in small batches, in Thiruvananthapuram."] },
      { title: "Where we are now",
        text: ["We are trying the products at home with our first users and collecting their feedback. They have not been lab-tested yet, and nothing is for sale. We will sell only once the cosmetic manufacturing licence is issued and the products have passed safety and stability testing."],
        track: true },
      { title: "What we tell you, and what we do not claim",
        text: ["The site shows the main ingredients. The full ingredient list, including preservatives, is printed on the pack.",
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
        bandText: "",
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
    photos: "Photographs by Roberto Muñoz and Polina Tankilevitch (Pexels), and Krzysztof Ziarnek, Sanjay Acharya, Phadke09, Salil Kumar Mukherjee and Riyasa hilmy (Wikimedia Commons, CC BY-SA), Alex Lomas (Wikimedia Commons, CC BY) and Greek Food Ta Mystika (Wikimedia Commons, CC0). Each is credited under its picture; the water-lily pads under the rituals are Riyasa hilmy's."
  }
};
