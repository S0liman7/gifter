/**
 * Every piece of interface text in Gifter.
 *
 * To add Arabic later: copy `en` to a new object `ar: Strings`, translate the values,
 * add it to `dictionaries`, then set `locale: "ar"` and `direction: "rtl"` in config/site.ts.
 * Reason phrases use verb tokens like {loves}; English turns them into "loves"/"love"
 * depending on the subject (see `grammar` below). Another language can ignore the tokens
 * and write full phrases instead.
 */
import { siteConfig, type Locale, type LookName, type WrapName } from "@/config/site";
import type { AgeBand, Budget, CollectionSlug, Interest, Occasion, Relationship, SubInterestId } from "@/lib/types";

type SubInterestText = { label: string; reason: string };

/** The words, story and notes of one gift edit. `words` and `notes` follow the edit's three picks. */
type EditCopy = {
  title: string;
  words: readonly [string, string, string];
  tagline: string;
  quote: string;
  story: readonly string[];
  notes: readonly [string, string, string];
  /** Written on the gift tag of the edit's box. */
  tag: string;
};

const en = {
  meta: {
    homeTitle: `${siteConfig.name}: find the perfect gift for a friend`,
    quizTitle: "Find a gift",
    resultsTitle: "Your gift ideas",
    resultsTitleFor: "Gift ideas for a {relationship} who loves {interest}",
    savedTitle: "Saved gifts",
    notFoundTitle: "Page not found",
    aboutTitle: "How Gifter works",
    aboutDescription: "How Gifter turns seven quick answers into ranked gift ideas: the scoring, the safety rules, budgets and how the site earns money.",
    collectionsTitle: "Gift edits",
    collectionsDescription: "Small, hand-picked gift collections: three ideas that belong together for gamers, cooks, readers, adventurers, new homes and music lovers.",
    editTitle: "{title}: three gift ideas",
    privacyTitle: "Privacy",
    privacyDescription: "What Gifter stores, where it stores it and how to clear it. No accounts, no analytics, and names never go into links.",
  },

  common: {
    back: "Back",
    skip: "Skip",
    continue: "Continue",
    done: "Done",
    close: "Close",
    edit: "Edit",
    save: "Save",
    saved: "Saved",
    remove: "Remove",
    viewOnAmazon: "View on Amazon",
    opensInNewTab: "(opens Amazon in a new tab)",
    share: "Share",
    copyLink: "Copy link",
    linkCopied: "Link copied",
    copyFailed: "Couldn’t copy. Select the link and copy it yourself.",
    startQuiz: "Find a gift",
    loading: "Loading…",
    tryAgain: "Try again",
    goHome: "Go to the home page",
  },

  nav: {
    skipToContent: "Skip to content",
    home: `${siteConfig.name} home`,
    saved: "Saved",
    savedCount: "{count} saved",
    about: "How it works",
    collections: "Gift edits",
    privacy: "Privacy",
    findGift: "Find a gift",
    savedGifts: "Saved gifts",
    main: "Main",
    footer: "Footer",
  },

  /** The button in the header that changes the colors of the whole site. */
  paper: {
    button: "Change the paper",
    title: "Wrap the site in",
    looks: {
      green: "Mint and evergreen",
      blue: "Blue and white",
      gold: "Black and gold",
    } satisfies Record<LookName, string>,
  },
  home: {
    title: "Find a gift they’ll actually love.",
    lead: "Answer seven quick questions. We wrap up a ranked list of gift ideas, each one ready to open on Amazon.",
    cta: "Find a gift",
    firstQuestion: "Start here",
    stepsTitle: "How it works",
    steps: [
      { title: "Tell us about them", body: "Who they are, what they love, the occasion and your budget." },
      { title: "Watch the gift wrap itself", body: "Every answer changes the paper, the ribbon and the tag." },
      { title: "Pick from 12 ideas", body: "A best match plus eleven more, each with the reason it fits." },
    ],
    privacy: "No sign-up. Their name stays on your device and is never added to a link.",
    facts: {
      ideas: "{count} gift ideas",
      range: "{interests} interests · {occasions} occasions",
      ages: "Ages 0 to 60+",
    },
    interestsTitle: "Browse by interest",
    interestsLead: "Pick what they love. The quiz starts with it already chosen.",
    interestCount: "{count} ideas",
    whyTitle: "What makes Gifter different",
    why: [
      {
        icon: "shield",
        title: "Safe for their age",
        body: "Age is a hard rule. An idea only appears if it suits the youngest age in the range you pick, so a toddler never gets a gift meant for teens.",
      },
      {
        icon: "wallet",
        title: "Stays inside your budget",
        body: "Every idea sits in the price band you choose. If too few fit, we add the next band and tell you we did.",
      },
      {
        icon: "chat",
        title: "A reason for every idea",
        body: "Each idea says why it fits, written from your answers: \u201cBecause she loves cats and just moved home.\u201d",
      },
      {
        icon: "lock",
        title: "Private by design",
        body: "No account, no analytics. Their name only appears on the gift tag on your screen and never goes into a link.",
      },
    ],
    boxesTitle: "Every answer changes the wrapping",
    boxesLead: "Their interests pick the paper, the occasion picks the ribbon and their name goes on the tag.",
    /** Names used only on the example boxes on the home page. */
    exampleNames: ["Sam", "Lina"],
    ctaTitle: "Ready when you are",
    ctaBody: "Seven questions, about a minute. Their gift ideas are waiting inside the box.",
  },

  faq: {
    title: "Questions and answers",
    items: [
      {
        q: "How does Gifter choose the ideas?",
        a: "Every idea gets a score out of 100 from your answers: their interests (40 points), what they are into within those interests (25), the occasion (15), your relationship (10) and gender (10). Age and budget are strict filters, and the list is mixed so it isn’t five of the same thing.",
      },
      {
        q: "Is Gifter free?",
        a: "Yes. There is nothing to sign up for, install or pay.",
      },
      {
        q: "How does Gifter make money?",
        a: "As an Amazon Associate, Gifter earns from qualifying purchases made through its links. It doesn’t change the price you pay, and it never affects which ideas are shown or in what order.",
      },
      {
        q: "Why don’t I see prices?",
        a: "Prices change all the time, so instead of guessing, Gifter shows the budget band each idea belongs to. You’ll see the current price on Amazon.",
      },
      {
        q: "Do you keep their name?",
        a: "Only in this browser tab, to write it on the gift tag. It is cleared when you close the tab and it is never added to a link you share.",
      },
      {
        q: "Can I change an answer without starting over?",
        a: "Yes. On the results page every answer is a chip. Tap one, change it, and the ideas update straight away.",
      },
      {
        q: "How do I share ideas with someone?",
        a: "Use Share on the results page to send a link that brings back the same answers, or save the ideas you like and share your saved list.",
      },
    ],
  },

  about: {
    title: "How Gifter works",
    lead: "Gifter turns seven quick answers into a short, ranked list of gift ideas. Here is exactly what happens inside the box.",
    onThisPage: "On this page",
    quizTitle: "Seven quick questions",
    quizBody: "Who it’s for (and their name, if you like), gender or no preference, age, up to three interests, a follow-up for each interest, the occasion and your budget. Interests, follow-ups and the occasion are optional: skip them and you still get good ideas.",
    rankingTitle: "Scoring every idea",
    rankingBody: "Each idea gets a score out of 100. The highest scores come first.",
    rankingColumnPart: "What it checks",
    rankingColumnPoints: "Points",
    rankingRows: {
      interest: "Shares one of their interests",
      subInterest: "Fits what they’re into (your follow-up answers)",
      occasion: "Suits the occasion",
      relationship: "Right for your relationship",
      gender: "Suits them (ideas for anyone always get these points)",
    },
    rankingTotal: "Total",
    rulesTitle: "Hard rules",
    rules: [
      {
        title: "Age",
        body: "Every idea has a minimum and maximum age. It only appears if it suits the youngest age in the range you pick. Ideas with blades, lasers, lighters, fireworks, alcohol and similar items are never marked as suitable for children.",
      },
      {
        title: "Budget",
        body: "Every idea belongs to one price band. You only see your band, unless fewer than {minimum} ideas match their interests: then we add the neighbouring band and say so at the top of the results.",
      },
      {
        title: "Variety",
        body: "If one kind of item (say, mugs) or one interest crowds the top of the list, similar ideas move down so you see a real choice. \u201cShow me different ideas\u201d brings the next {count}.",
      },
    ],
    sourceTitle: "Where the ideas come from",
    sourceBody: "Gifter has {count} gift ideas across {interests} interests, each written by hand with an age range, a price band and the occasions it suits. Every idea opens an Amazon search for that kind of product, so you choose the exact one you like. Gifter never invents prices, ratings or reviews.",
    moneyTitle: "How Gifter earns money",
    moneyBody: "As an Amazon Associate, Gifter earns from qualifying purchases made through its links. You pay the same price. Commissions play no part in the ranking: the score above is the only thing that orders the list.",
    privacyTitle: "Your privacy",
    privacyBody: "No account and no analytics. Their name stays in your browser tab and never goes into a link.",
    privacyLink: "Read the privacy page",
  },

  privacy: {
    title: "Privacy",
    lead: "Gifter has no accounts, sets no cookies of its own and runs no analytics. Here is everything it keeps, and where.",
    items: [
      {
        title: "Your answers",
        body: "Kept in this browser tab (session storage) so Back and the results page work. They are cleared when you close the tab.",
      },
      {
        title: "Their name",
        body: "Stays with your answers in this tab. It is only shown on the gift tag and in the reasons, and it is never added to a link, so a shared link can’t reveal it.",
      },
      {
        title: "Saved gifts",
        body: "Kept on this device (local storage) until you remove them. A shared list link contains gift ids only.",
      },
      {
        title: "The paper you pick",
        body: "If you change the colors of the site, your choice is kept on this device (local storage) so the site still wears it next time.",
      },
      {
        title: "Share links",
        body: "Contain your answers (relationship, gender, age band, interests, occasion and budget) and never a name.",
      },
      {
        title: "Amazon",
        body: "Opening an idea takes you to Amazon, which has its own privacy notice and cookies. Links carry Gifter’s Associates tag so Amazon can credit qualifying purchases.",
      },
      {
        title: "Live product details",
        body: "If the site owner turns on Amazon product data, lookups happen on Gifter’s server. Your browser only asks Gifter about the ideas on your screen.",
      },
    ],
    clearTitle: "Clear your data",
    clearBody: "Remove your saved gifts, quiz answers and picked colors from this browser.",
    clearButton: "Clear my data",
    cleared: "Done. Gifter has nothing stored in this browser now.",
  },

  collections: {
    title: "Gift edits",
    lead: "Small collections we put together by hand: three gifts that belong together, from a small treat to the big one.",
    eyebrow: "Edit {number}",
    picksCount: "3 picks",
    open: "See the edit",
    seePicks: "See the three picks",
    storyTitle: "Why these three",
    picksTitle: "The three picks",
    picksLead: "Each one works on its own, so give one now and save the next for another day. They all open on Amazon.",
    pickLabel: "{number} · {word}",
    personalTitle: "Shopping for someone in particular?",
    personalBody: "Take the one-minute quiz with {interest} already picked. You’ll get twelve ideas ranked for them, each with the reason it fits.",
    personalButton: "Start the quiz",
    moreTitle: "More edits",
    allEdits: "See all edits",
    homeTitle: "Gift edits",
    homeLead: "Three gifts that belong together, picked by hand. A quick start when you already know what they love.",
    note: "Picks come from Gifter’s own list of {count} ideas. Nobody paid to be in an edit.",
  },

  edits: {
    gamer: {
      title: "The Gamer Edit",
      words: ["Setup", "Play", "Level up"],
      tagline: "Three upgrades for the desk where they spend their evenings.",
      quote: "Good gear won’t win the match. It just leaves them nothing to blame.",
      story: [
        "We built this edit around one desk and the three things a player notices most: the surface under the mouse, the sound in their ears and the screen in front of them.",
        "Start small with the mat, pick the headset for a bigger birthday, or go all in with the monitor they keep putting off.",
      ],
      notes: [
        "The easy one: a small change they’ll notice every single day.",
        "The birthday one: for late nights with the sound turned up.",
        "The big one: the upgrade they keep putting off.",
      ],
      tag: "For a gamer",
    },
    "home-cook": {
      title: "The Home Cook Edit",
      words: ["Prep", "Cook", "Serve"],
      tagline: "For the friend who reads recipes for fun and always makes too much.",
      quote: "Everything tastes better when someone made it for you.",
      story: [
        "A good cook already has the basics. This edit adds what turns a Sunday in the kitchen into an event: new flavors to try, one pot that does it all and a board that turns dinner into a spread.",
        "All three suit a beginner too, so it’s a safe pick when you’re not sure how much they cook.",
      ],
      notes: [
        "The easy one: a trip around the world for the spice rack.",
        "The one they’ll keep: it will outlast every other pan in the kitchen.",
        "The sociable one: for when dinner turns into a party.",
      ],
      tag: "For a cook",
    },
    reader: {
      title: "The Reader’s Edit",
      words: ["Find", "Read", "Keep"],
      tagline: "For the person who always has a book on the go and another one waiting.",
      quote: "A reader is never really bored. They’re just between chapters.",
      story: [
        "Readers are hard to buy books for: they’ve read it already, or they have their own list. So this edit is about everything around the books: what to read next, a better way to read and somewhere to keep the favorites.",
        "The poster is a playful start, the Kindle is the big one, and the bookends suit any shelf.",
      ],
      notes: [
        "The playful one: a reading list that doubles as wall art.",
        "The big one: a whole library that fits in a coat pocket.",
        "The finishing touch: for the shelf that’s always one book too full.",
      ],
      tag: "For a reader",
    },
    outdoors: {
      title: "The Weekend Away Edit",
      words: ["Pack", "Hike", "Camp"],
      tagline: "For the friend who checks the forecast on Thursday and is gone by Saturday.",
      quote: "The best weekends start with someone saying, \u201cLet’s just go.\u201d",
      story: [
        "This edit follows one weekend outside: the light they pack first, the poles that make the long climb easier and the tent they sleep in at the end of the day.",
        "Each one is useful on its own, so give one now and the next one at the next birthday.",
      ],
      notes: [
        "The first thing in the bag, and the one they’ll thank you for at dusk.",
        "For the long climbs, and even more for the way back down.",
        "The big one: a roof for the night that fits in a backpack.",
      ],
      tag: "For an explorer",
    },
    "new-home": {
      title: "The New Home Edit",
      words: ["Move in", "Settle", "Host"],
      tagline: "For the first weeks in a new place, when the boxes are still open.",
      quote: "A house becomes a home the first time you invite people over.",
      story: [
        "Moving is a hundred small jobs before a place feels like yours. This edit follows the first weeks: sorting the boxes, bringing in something alive and setting the table for the first guests.",
        "Pick one for a housewarming, or bring all three if you’re the one helping them move.",
      ],
      notes: [
        "For week one, when nobody can find anything.",
        "For week two: something green that asks for very little.",
        "For the first dinner with friends in the new place.",
      ],
      tag: "For a new home",
    },
    music: {
      title: "The Music Lover Edit",
      words: ["Listen", "Play", "Record"],
      tagline: "For the friend who has a song for every moment, and an opinion about it.",
      quote: "Some people listen to music. Others can’t help joining in.",
      story: [
        "Music lovers move from listening to playing to making their own. This edit has one gift for each step: a turntable for the records, a ukulele to learn on and a microphone for the first recordings.",
        "Start wherever they are. The ukulele is the easy surprise; the turntable is the one they’ll keep for years.",
      ],
      notes: [
        "For the listener with records waiting to be played.",
        "For the one who’s always humming: the easiest way to start playing.",
        "For the one who wants to make their own: vocals, podcasts, first demos.",
      ],
      tag: "For a music fan",
    },
  } satisfies Record<CollectionSlug, EditCopy> as Record<CollectionSlug, EditCopy>,

  quiz: {
    progress: "Question {current} of {total}",
    optional: "Optional",
    steps: {
      relationship: { title: "Who is it for?", hint: "Pick one to keep going." },
      gender: { title: "Are you shopping for a man or a woman?", hint: "Most ideas suit anyone; this only fine-tunes the list." },
      age: { title: "How old are they?", hint: "We only show gifts that are safe for their age." },
      interests: { title: "What do they like?", hint: "Pick up to 3." },
      followUp: { title: "Tell us a little more", hint: "Pick any that fit. This sharpens the top results." },
      occasion: { title: "What’s the occasion?", hint: "This picks the ribbon." },
      budget: { title: "What’s your budget?", hint: "We’ll stay inside it." },
    },
    nameLabel: "Their name",
    namePlaceholder: "e.g. Maya",
    nameHint: "Optional. Only shown on the gift tag; never added to a link.",
    interestsCount: "{count} of {max} picked",
    interestsFull: "That’s 3. Unselect one to swap it.",
    followUpEmpty: "You skipped interests, so there’s nothing to ask here.",
    finishing: "Wrapping up your ideas…",
    stepSkipped: "Skipped",
  },

  options: {
    relationships: {
      friend: "Friend",
      partner: "Partner",
      parent: "Parent",
      sibling: "Sibling",
      colleague: "Colleague",
    } satisfies Record<Relationship, string>,
    relationshipNouns: {
      friend: "friend",
      partner: "partner",
      parent: "parent",
      sibling: "sibling",
      colleague: "colleague",
    } satisfies Record<Relationship, string>,
    genders: { male: "Male", female: "Female", any: "No preference" },
    ages: {
      "0-3": "0–3",
      "4-7": "4–7",
      "8-12": "8–12",
      "13-17": "13–17",
      "18-25": "18–25",
      "26-40": "26–40",
      "41-60": "41–60",
      "60plus": "60+",
    } satisfies Record<AgeBand, string>,
    ageNotes: {
      "0-3": "Baby & toddler",
      "4-7": "Little kid",
      "8-12": "Kid",
      "13-17": "Teen",
      "18-25": "Young adult",
      "26-40": "Adult",
      "41-60": "Adult",
      "60plus": "Older adult",
    } satisfies Record<AgeBand, string>,
    interests: {
      gaming: "Gaming",
      animals: "Animals",
      sports: "Sports",
      music: "Music",
      reading: "Reading",
      cooking: "Cooking",
      tech: "Tech",
      fashion: "Fashion",
      beauty: "Beauty",
      art: "Art",
      travel: "Travel",
      home: "Home",
      outdoors: "Outdoors",
      cars: "Cars",
    } satisfies Record<Interest, string>,
    occasions: {
      birthday: "Birthday",
      graduation: "Graduation",
      wedding: "Wedding",
      "new-home": "New home",
      "thank-you": "Thank you",
      "just-because": "Just because",
    } satisfies Record<Occasion, string>,
    budgets: {
      under25: "Under $25",
      "25-50": "$25–50",
      "50-100": "$50–100",
      "100-200": "$100–200",
      "200plus": "$200+",
    } satisfies Record<Budget, string>,
    /** Budgets in the middle of a sentence ("we added ideas from under $25"). */
    budgetsInline: {
      under25: "under $25",
      "25-50": "$25–50",
      "50-100": "$50–100",
      "100-200": "$100–200",
      "200plus": "$200+",
    } satisfies Record<Budget, string>,
    budgetNotes: {
      under25: "Small but thoughtful",
      "25-50": "A classic gift",
      "50-100": "Something special",
      "100-200": "A big moment",
      "200plus": "Going all out",
    } satisfies Record<Budget, string>,
    genderNotes: {
      male: "Fine-tunes a few ideas",
      female: "Fine-tunes a few ideas",
      any: "Show me everything",
    },
  },

  followUps: {
    gaming: "How do they play?",
    animals: "Tell us about the animals in their life",
    sports: "Which sports?",
    music: "How do they enjoy music?",
    reading: "What do they read?",
    cooking: "What do they like to make?",
    tech: "What kind of tech?",
    fashion: "What’s their style?",
    beauty: "What’s in their routine?",
    art: "What do they make?",
    travel: "How do they travel?",
    home: "What do they love at home?",
    outdoors: "What do they do outside?",
    cars: "How are they into cars?",
  } satisfies Record<Interest, string>,

  subInterests: {
    "gaming:pc": { label: "PC", reason: "{plays} on PC" },
    "gaming:playstation": { label: "PlayStation", reason: "{plays} on PlayStation" },
    "gaming:xbox": { label: "Xbox", reason: "{plays} on Xbox" },
    "gaming:nintendo": { label: "Nintendo", reason: "{loves} Nintendo games" },
    "gaming:mobile": { label: "Phone or tablet", reason: "{plays} games on the go" },
    "gaming:tabletop": { label: "Board games", reason: "{loves} board games" },

    "animals:dog": { label: "Dog", reason: "{loves} dogs" },
    "animals:cat": { label: "Cat", reason: "{loves} cats" },
    "animals:bird": { label: "Bird", reason: "{loves} birds" },
    "animals:fish": { label: "Fish", reason: "{keeps} fish" },
    "animals:no-pet": { label: "Loves animals, no pet", reason: "{loves} animals" },

    "sports:soccer": { label: "Soccer / football", reason: "{loves} soccer" },
    "sports:basketball": { label: "Basketball", reason: "{plays} basketball" },
    "sports:running": { label: "Running", reason: "{is} a runner" },
    "sports:fitness": { label: "Gym & fitness", reason: "{is} into fitness" },
    "sports:yoga": { label: "Yoga & stretching", reason: "{does} yoga" },
    "sports:fan": { label: "Watches more than plays", reason: "{is} a big sports fan" },

    "music:listener": { label: "Listens to everything", reason: "{is} always listening to music" },
    "music:vinyl": { label: "Vinyl records", reason: "{collects} vinyl" },
    "music:guitar": { label: "Plays guitar", reason: "{plays} guitar" },
    "music:keys": { label: "Plays piano or keys", reason: "{plays} piano" },
    "music:singer": { label: "Sings", reason: "{loves} to sing" },
    "music:producer": { label: "Makes music on a computer", reason: "{makes} music" },

    "reading:fiction": { label: "Novels", reason: "{loves} a good novel" },
    "reading:fantasy": { label: "Fantasy & sci-fi", reason: "{reads} fantasy and sci-fi" },
    "reading:mystery": { label: "Mystery & thrillers", reason: "{loves} a good mystery" },
    "reading:nonfiction": { label: "Non-fiction", reason: "{reads} non-fiction" },
    "reading:comics": { label: "Comics & manga", reason: "{reads} comics and manga" },
    "reading:ebooks": { label: "Reads on a screen", reason: "{prefers} e-books" },

    "cooking:baking": { label: "Baking", reason: "{loves} to bake" },
    "cooking:grilling": { label: "Grilling & BBQ", reason: "{loves} to grill" },
    "cooking:coffee": { label: "Coffee", reason: "{loves} good coffee" },
    "cooking:tea": { label: "Tea", reason: "{loves} tea" },
    "cooking:spicy": { label: "Spicy & world food", reason: "{loves} bold flavors" },
    "cooking:beginner": { label: "Just starting out", reason: "{is} learning to cook" },

    "tech:smarthome": { label: "Smart home", reason: "{loves} smart-home gadgets" },
    "tech:audio": { label: "Headphones & speakers", reason: "{loves} great sound" },
    "tech:photo": { label: "Photos & video", reason: "{loves} taking photos" },
    "tech:phone": { label: "Phone accessories", reason: "{loves} phone gadgets" },
    "tech:maker": { label: "Builds & tinkers", reason: "{loves} to tinker" },
    "tech:desk": { label: "Desk setup", reason: "{loves} a good desk setup" },

    "fashion:sneakers": { label: "Sneakers & streetwear", reason: "{loves} sneakers" },
    "fashion:minimal": { label: "Classic & minimal", reason: "{has} a classic style" },
    "fashion:jewelry": { label: "Jewelry", reason: "{loves} jewelry" },
    "fashion:watches": { label: "Watches", reason: "{loves} watches" },
    "fashion:bags": { label: "Bags", reason: "{loves} a good bag" },
    "fashion:cozy": { label: "Cozy & comfy", reason: "{loves} being cozy" },

    "beauty:skincare": { label: "Skincare", reason: "{loves} skincare" },
    "beauty:makeup": { label: "Makeup", reason: "{loves} makeup" },
    "beauty:hair": { label: "Hair & grooming", reason: "{is} into hair care and grooming" },
    "beauty:fragrance": { label: "Fragrance", reason: "{loves} fragrance" },
    "beauty:nails": { label: "Nails", reason: "{loves} doing nails" },
    "beauty:bath": { label: "Bath & relaxing", reason: "{loves} a long bath" },

    "art:drawing": { label: "Drawing & sketching", reason: "{loves} to draw" },
    "art:painting": { label: "Painting", reason: "{loves} to paint" },
    "art:crafts": { label: "Crafts & DIY", reason: "{loves} making things" },
    "art:yarn": { label: "Knitting & sewing", reason: "{loves} to knit and sew" },
    "art:clay": { label: "Clay & pottery", reason: "{loves} working with clay" },
    "art:digital": { label: "Digital art", reason: "{makes} digital art" },

    "travel:flyer": { label: "Flies a lot", reason: "{flies} a lot" },
    "travel:backpacker": { label: "Backpacking", reason: "{loves} backpacking" },
    "travel:roadtrip": { label: "Road trips", reason: "{loves} road trips" },
    "travel:comfort": { label: "Travels in comfort", reason: "{likes} to travel in comfort" },
    "travel:planner": { label: "Loves planning trips", reason: "{loves} planning trips" },

    "home:plants": { label: "Plants", reason: "{loves} plants" },
    "home:decor": { label: "Decorating", reason: "{loves} decorating" },
    "home:nightsin": { label: "Cozy nights in", reason: "{loves} cozy nights in" },
    "home:organizing": { label: "Tidy & organized", reason: "{loves} an organized home" },
    "home:hosting": { label: "Hosting friends", reason: "{loves} hosting" },

    "outdoors:hiking": { label: "Hiking", reason: "{loves} hiking" },
    "outdoors:camping": { label: "Camping", reason: "{loves} camping" },
    "outdoors:gardening": { label: "Gardening", reason: "{loves} gardening" },
    "outdoors:fishing": { label: "Fishing", reason: "{loves} fishing" },
    "outdoors:water": { label: "Beach & water", reason: "{loves} the water" },
    "outdoors:stars": { label: "Stargazing", reason: "{loves} stargazing" },

    "cars:detailing": { label: "Keeps it spotless", reason: "{keeps} the car spotless" },
    "cars:commuter": { label: "Drives every day", reason: "{drives} every day" },
    "cars:motorsport": { label: "Motorsport fan", reason: "{loves} motorsport" },
    "cars:models": { label: "Model cars & LEGO", reason: "{loves} model cars" },
    "cars:mechanic": { label: "Fixes it themselves", reason: "{fixes} cars" },
    "cars:newdriver": { label: "New driver", reason: "{is} a new driver" },
  } satisfies Record<SubInterestId, SubInterestText> as Record<SubInterestId, SubInterestText>,

  interestReasons: {
    gaming: "{loves} gaming",
    animals: "{loves} animals",
    sports: "{loves} sports",
    music: "{loves} music",
    reading: "{loves} reading",
    cooking: "{loves} to cook",
    tech: "{loves} tech",
    fashion: "{loves} fashion",
    beauty: "{loves} beauty and self-care",
    art: "{loves} making art",
    travel: "{loves} to travel",
    home: "{loves} a cozy home",
    outdoors: "{loves} the outdoors",
    cars: "{loves} cars",
  } satisfies Record<Interest, string>,

  /** null = this occasion adds nothing to the reason line. */
  occasionReasons: {
    birthday: "{has} a birthday coming up",
    graduation: "just graduated",
    wedding: "{is} getting married",
    "new-home": "just moved home",
    "thank-you": "{deserves} a big thank-you",
    "just-because": null,
  } satisfies Record<Occasion, string | null>,

  reasons: {
    because: "Because {subject} {clause}",
    and: "{first} and {second}",
    fallback: {
      friend: "An easy win for a friend",
      partner: "A thoughtful pick for a partner",
      parent: "A thoughtful pick for a parent",
      sibling: "An easy win for a sibling",
      colleague: "A safe, thoughtful pick for a colleague",
    } satisfies Record<Relationship, string>,
    fallbackAny: "A thoughtful all-rounder",
    subjects: { male: "he", female: "she", any: "they" },
  },

  grammar: {
    /** Plural forms used with "they". Any token not listed drops its final "s" (loves → love). */
    pluralVerbs: { is: "are", has: "have", does: "do", flies: "fly", fixes: "fix" } as Record<string, string>,
  },

  box: {
    label: "Your gift box",
    tagDefault: "For someone",
    tagName: "For {name}",
    tags: {
      friend: "For a friend",
      partner: "For my partner",
      parent: "For a parent",
      sibling: "For my sibling",
      colleague: "For a colleague",
    } satisfies Record<Relationship, string>,
    tagsGendered: {
      parent: { male: "For Dad", female: "For Mom" },
      sibling: { male: "For my brother", female: "For my sister" },
    } as Partial<Record<Relationship, { male: string; female: string }>>,
    describePlain: "A plain gift box, waiting for your answers.",
    describeDressed: "A gift box with a {ribbon}, waiting for your answers.",
    describe: "Gift box in {paper} paper{ribbon}{tag}.",
    describeRibbon: " with a {ribbon}",
    describeTag: ", tagged \u201c{tag}\u201d",
    papers: {
      plain: "plain",
      gaming: "game-controller",
      animals: "paw-print",
      sports: "ball",
      music: "music-note",
      reading: "open-book",
      cooking: "whisk",
      tech: "lightning-bolt",
      fashion: "hanger",
      beauty: "sparkle",
      art: "paintbrush",
      travel: "paper-plane",
      home: "little-house",
      outdoors: "pine-tree",
      cars: "car",
    } satisfies Record<Interest | "plain", string>,
    ribbons: {
      plain: "{color} ribbon",
      birthday: "{color} birthday bow",
      graduation: "{color} ribbon and tassel",
      wedding: "{color} wedding bow",
      "new-home": "{color} twine bow with a key charm",
      "thank-you": "{color} rosette",
      "just-because": "{color} ribbon with curly ends",
    } satisfies Record<Occasion | "plain", string>,
    /** What the seven gift-box colors of each look (config/site.ts) are called. */
    colorNames: {
      green: {
        pale: "mint-white",
        tint: "mint",
        mid: "emerald",
        vivid: "leaf-green",
        deep: "forest-teal",
        dark: "dark-evergreen",
        metal: "sage",
      },
      blue: {
        pale: "white",
        tint: "pale blue",
        mid: "sky-blue",
        vivid: "bright blue",
        deep: "royal-blue",
        dark: "navy",
        metal: "silver-blue",
      },
      gold: {
        pale: "cream",
        tint: "champagne",
        mid: "gold",
        vivid: "dark gold",
        deep: "bronze",
        dark: "black",
        metal: "copper",
      },
    } satisfies Record<LookName, Record<WrapName, string>>,
    opening: "Opening your gift…",
    opened: "Your gift box is open.",
  },

  /** The /dev/box page: every state of the 3D box, for checking how it looks. Not linked from the site. */
  dev: {
    metaTitle: "Gift box lab",
    title: "Gift box lab",
    lead: "Every state of the 3D gift box, for checking how it looks before it goes on the site. This page is not linked anywhere.",
    answers: "Answers",
    sceneTitle: "Moments",
    upTo: "Show answers up to",
    allSteps: "Every step (home and results)",
    name: "Name on the tag",
    arabicName: "Try an Arabic name",
    none: "Not answered",
    interests: "Interests (up to 3)",
    followUps: "Follow-ups",
    hover: "Hover: lift the lid",
    hoverOff: "Stop hovering",
    shake: "Shake twice",
    revealFull: "Open (2.5 s)",
    revealShort: "Open (0.6 s)",
    skip: "Skip opening",
    dock: "Move to the corner",
    preview: "Back to the big view",
    saved: "A gift lands in the box",
    random: "Random answers",
    reset: "Clear answers",
    stats: "Renderer",
    mode: "Mode",
    modes: { svg: "Flat SVG box", loading: "Loading 3D…", ready: "3D box" },
    reasons: {
      "reduced-motion": "Reduce motion is on, so the flat box stays.",
      "save-data": "Data saver is on, so the flat box stays.",
      "no-webgl": "This browser has no WebGL, so the flat box stays.",
      "turned-off": "3D was turned off with ?box=flat. Open this page with ?box=3d to turn it back on.",
      failed: "WebGL failed or was lost, so the flat box came back.",
    },
    triangles: "Triangles",
    calls: "Draw calls",
    textures: "Textures",
    geometries: "Geometries",
    fps: "Frames per second",
    dpr: "Pixel ratio",
    budget: "Budget: under {triangles} triangles and {calls} draw calls.",
    withinBudget: "Within budget",
    overBudget: "Over budget",
    statsNote: "Numbers update while something moves. Hover or open the box to refresh them.",
    previewLabel: "Gift box preview",
    cornerLabel: "Corner",
  },

  results: {
    heading: "Gift ideas for {who}",
    headingDefault: "Your gift ideas",
    whoName: "{name}",
    whoRelationship: "your {relationship}",
    answersLabel: "Your answers (tap to change)",
    chips: {
      relationship: "For",
      gender: "Gender",
      age: "Age",
      interests: "Likes",
      followUp: "Into",
      occasion: "Occasion",
      budget: "Budget",
      notSet: "Any",
      none: "Not set",
    },
    editTitle: "Change: {field}",
    bestMatch: "Best match",
    bestMatchNext: "Top pick in this set",
    showingIdeas: "Showing ideas {from}–{to} of {total}",
    moreIdeas: "More ideas",
    differentIdeas: "Show me different ideas",
    differentIdeasEnd: "That was every idea for these answers, so we started again from the top.",
    allShown: "These are all the ideas for these answers.",
    widened:
      "Only {count} ideas matched {budget}, so we added some from {added}.",
    widenedNone: "Nothing matched {budget} exactly, so we added ideas from {added}.",
    widenedFew: "Only {count} ideas fit these answers. Try changing the budget or interests for more.",
    filtersLabel: "Filter ideas",
    filterBudget: "Budget",
    filterInterest: "Interest",
    filterAllInterests: "All",
    filterReset: "Reset filters",
    yourBudget: "your budget",
    resultsCount: "{count} ideas",
    emptyTitle: "Nothing fits these filters",
    emptyBody: "Turn a budget back on or choose a different interest.",
    noneTitle: "No ideas fit yet",
    noneBody: "Try another budget or a different interest; the box is ready when you are.",
    shareTitle: "Share these ideas",
    shareBody: "The link brings back these answers. Their name is never included.",
    shareCopied: "Link copied. It brings back these answers, never their name.",
    shareText: "Gift ideas from {site}",
    missingTitle: "A few answers are missing",
    missingBody: "We need who it’s for, their age and your budget to pick gifts.",
    missingCta: "Finish the quiz",
    invalidTitle: "We couldn’t read that link",
    invalidBody: "It may be incomplete. Start the quiz and you’ll have ideas in a minute.",
    priceAsOf: "{price} on Amazon as of {time}",
    priceNote: "Prices and availability can change; the price on Amazon at purchase applies.",
    fitsLabel: "Why it fits",
    agesFrom: "Ages {min}+",
    agesRange: "Ages {min}–{max}",
    agesAll: "All ages",
    howWePick: "How we pick ideas",
    amazonTitle: "On Amazon: {title}",
    budgetBand: "Budget: {band}",
    illustrationNote: "Illustration",
    and: "and",
    resultsLiveFiltered: "{count} ideas match. {showing}",
  },

  /** The results "big moment" and the corner box. */
  reveal: {
    opening: "Opening your gift box…",
    skipHint: "Tap or press any key to skip",
    dockLabel: "Saved gifts: {count}",
    dockEmpty: "Saved gifts: none yet",
  },

  feedback: {
    love: "Love it",
    reject: "Not for them",
    loveLabel: "Love it: {name}. Similar ideas move up.",
    rejectLabel: "Not for them: {name}. It is swapped for another idea.",
    lovedNote: "Got it. Ideas like {name} moved up.",
    replaced: "{old} is hidden. In its place: {new}.",
    removedNoMore: "{old} is hidden. There are no more ideas for these answers.",
    hiddenCount: "Show {count} hidden ideas again",
    hiddenOne: "Show 1 hidden idea again",
    restored: "Hidden ideas are back in the list.",
  },

  sets: {
    title: "Or make it a gift set",
    lead: "{count} smaller gifts that go together and stay inside your budget.",
    totalUpTo: "Together: up to {max}",
    totalRange: "Together: about {min}–{max}",
    bandNote: "Totals come from each idea’s budget band, not from live prices. Check prices on Amazon.",
    item: "Gift {index} of {count}",
    another: "Try another set",
    saveAll: "Save the set",
    savedAll: "Set saved",
    savedToast: "Saved {count} gifts from the set",
  },

  compare: {
    add: "Compare",
    addLabel: "Compare {name}",
    full: "You can compare up to 3 ideas. Remove one first.",
    tray: "{count} of 3 to compare",
    open: "Compare",
    clear: "Clear",
    title: "Compare ideas",
    remove: "Remove from compare",
    rows: {
      idea: "Idea",
      why: "Why it fits",
      matches: "Matches",
      budget: "Budget band",
      ages: "Ages",
      occasions: "Good for",
    },
    noMatches: "—",
  },

  message: {
    title: "Write the card",
    lead: "A message to start from. Change any word, then copy it.",
    toneLabel: "Tone",
    tones: {
      warm: "Warm",
      funny: "Funny",
      short: "Short",
    },
    fieldLabel: "Card message",
    another: "Another one",
    copy: "Copy message",
    copied: "Message copied",
    nameNote: "Their name comes from this device only and is never sent anywhere.",
    templates: {
      birthday: {
        warm: [
          "Happy birthday{, name}! I hope this year brings you as much joy as you bring everyone around you.",
          "Wishing you the happiest of birthdays{, name}. Thank you for being exactly who you are.",
          "Happy birthday{, name}! Here’s to another year of good days, good people and plenty of cake.",
        ],
        funny: [
          "Happy birthday{, name}! Don’t worry about getting older: you’re still younger than you’ll be next year.",
          "Another year older{, name}, and somehow still cooler than me. Happy birthday!",
          "Happy birthday{, name}! I got you a gift, and I only thought about keeping it twice.",
        ],
        short: [
          "Happy birthday{, name}! Have a wonderful day.",
          "Many happy returns{, name}!",
          "Happy birthday{, name}. Enjoy every minute.",
        ],
      },
      graduation: {
        warm: [
          "Congratulations{, name}! All that hard work paid off, and I couldn’t be prouder of you.",
          "You did it{, name}! I can’t wait to see where you go from here.",
          "Congratulations on graduating{, name}. The future is lucky to have you.",
        ],
        funny: [
          "Congratulations{, name}! You’re now officially too qualified to ask me for help with homework.",
          "You graduated{, name}! Time to frame that diploma and finally sleep in.",
          "Congrats{, name}! All those late nights finally come with a certificate.",
        ],
        short: [
          "Congratulations{, name}! So proud of you.",
          "Well done{, name}! On to the next adventure.",
          "Congratulations on your graduation{, name}!",
        ],
      },
      wedding: {
        warm: [
          "Congratulations on your wedding{, name}! Wishing you a lifetime of love and laughter together.",
          "Congratulations{, name}! May your life together be full of happy days and kind words.",
          "Congratulations{, name}! Here’s to a marriage as wonderful as the two of you.",
        ],
        funny: [
          "Congratulations{, name}! May your love last longer than the wedding playlist.",
          "Congratulations{, name}! Here’s to a lifetime of arguing about the thermostat, together.",
          "Congratulations{, name}! Marriage is a sleepover that never ends. Enjoy it!",
        ],
        short: [
          "Congratulations{, name}! Wishing you both every happiness.",
          "Happy wedding day{, name}!",
          "Congratulations{, name}! Love always.",
        ],
      },
      "new-home": {
        warm: [
          "Congratulations on your new home{, name}! May it be full of laughter, friends and good food.",
          "Welcome home{, name}! Wishing you many happy years in your new place.",
          "Congratulations{, name}! A new home is a new beginning, and I hope it’s a wonderful one.",
        ],
        funny: [
          "Congratulations on the new place{, name}! I’ll bring snacks; you bring the spare key.",
          "A new home{, name}? Great. I’ve already picked my spot on the sofa.",
          "Congratulations{, name}! May your Wi-Fi be strong and your boxes few.",
        ],
        short: [
          "Happy new home{, name}!",
          "Congratulations on your new home{, name}!",
          "Welcome home{, name}!",
        ],
      },
      "thank-you": {
        warm: [
          "Thank you{, name}. Your kindness meant more than I can put into words.",
          "Thank you so much{, name}. I’m lucky to have you in my life.",
          "Thank you{, name}, for everything you did. It truly made a difference.",
        ],
        funny: [
          "Thank you{, name}! This makes you officially my favorite person this week.",
          "Thanks a million{, name}! (The gift cost a little less than a million.)",
          "Thank you{, name}! I owe you one, and here it is.",
        ],
        short: [
          "Thank you so much{, name}!",
          "Thanks for everything{, name}.",
          "With heartfelt thanks{, name}.",
        ],
      },
      "just-because": {
        warm: [
          "Hello{, name}! No special reason, I just wanted to make you smile.",
          "Thinking of you{, name}. I hope this brightens your day.",
          "Hi{, name}! You deserve something nice, so here it is.",
        ],
        funny: [
          "Hi{, name}! It’s not your birthday. I checked. This is just because.",
          "Surprise{, name}! No occasion needed when someone is this great.",
          "Hi{, name}! I saw this and thought of you, which says a lot about both of us.",
        ],
        short: [
          "Just because{, name}.",
          "Thinking of you{, name}!",
          "A little something for you{, name}.",
        ],
      },
    } satisfies Record<Occasion, Record<"warm" | "funny" | "short", readonly string[]>>,
  },

  reminder: {
    title: "Never miss their birthday",
    lead: "Add a yearly reminder to your calendar, a week before the day, so there is time to order.",
    month: "Month",
    day: "Day",
    months: [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ],
    download: "Download reminder (.ics)",
    downloaded: "Reminder downloaded. Open it to add it to your calendar.",
    invalid: "That date doesn’t exist. Pick another day.",
    pick: "Pick the month and the day first.",
    eventName: "{name}'s birthday",
    eventRelationship: "Your {relationship}'s birthday",
    eventDefault: "Birthday",
    eventDescription: "Time to find a gift: {site}",
    privacy: "The file is made on this device. Nothing is sent to us.",
    fileName: "birthday-reminder.ics",
  },

  saved: {
    title: "Saved gifts",
    lead: "Ideas you saved on this device. Open any of them on Amazon, or share the whole list with someone who is helping you choose.",
    count: "{count} saved",
    emptyTitle: "No saved gifts yet",
    emptyBody: "Tap Save on any idea and it will wait for you here.",
    shareList: "Share list",
    shareText: "My gift shortlist from {site}",
    sharedTitle: "Gift ideas shared with you",
    sharedLead: "Someone sent you this shortlist.",
    saveAll: "Save all to my list",
    savedAll: "Saved to your list",
    viewMine: "View my saved gifts",
    sharedEmpty: "This shared list is empty or out of date.",
    removed: "Removed {name}",
    savedToast: "Saved {name}",
    unsavedToast: "Removed {name} from saved",
    clearAll: "Remove all",
  },

  footer: {
    disclosure: "As an Amazon Associate I earn from qualifying purchases.",
    note: "Gift ideas are suggestions. Check details, sizes and age guidance on Amazon before you buy.",
    explore: "Explore",
    goodToKnow: "Good to know",
    rights: "© {year} {site}",
  },

  errors: {
    notFoundTitle: "This page wandered off",
    notFoundBody: "The link may be old or mistyped. The gift finder is still right here.",
    genericTitle: "Something went wrong",
    genericBody: "Sorry about that. Try again, or head back home and start fresh.",
  },
};

export type Strings = typeof en;

const dictionaries: Record<Locale, Strings> = { en };

export const t: Strings = dictionaries[siteConfig.locale];

/** Replaces {placeholders} in a string. Unknown placeholders are left as they are. */
export function format(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}

/**
 * Label and reason for a follow-up answer. Every known id has text (a unit test checks this);
 * the fallback only keeps the page readable if a new id is added without text.
 */
export function subInterestText(id: SubInterestId, strings: Strings = t): SubInterestText {
  return strings.subInterests[id] ?? { label: id.slice(id.indexOf(":") + 1), reason: "" };
}
