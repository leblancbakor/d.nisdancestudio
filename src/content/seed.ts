// Seed dataset, written in Sanity document shape.
//
// Two jobs:
// 1. `npm run seed:export` turns it into seed/dataset.ndjson for
//    `sanity dataset import`, so the Studio starts filled in.
// 2. While no Sanity project ID is set, the site runs the same GROQ
//    queries against these documents (groq-js), so there is one code path.
//
// Copy comes from the approved wireframes. Text in [brackets] is still to
// be confirmed with Dinan and must not ship.

type Doc = { _id: string; _type: string; [key: string]: unknown };

let n = 0;
const k = () => `k${(n++).toString(36)}`;
const link = (label: string, href: string, extra: Record<string, unknown> = {}) => ({
  _type: "link",
  _key: k(),
  label,
  href,
  ...extra,
});
const feature = (title: string, body: string) => ({ _type: "feature", _key: k(), title, body });
const ref = (id: string) => ({ _type: "reference", _ref: id });
const slug = (current: string) => ({ _type: "slug", current });

// Placeholder photos from the wireframes, in public/media. On import Sanity
// uploads them as real assets (`_sanityAsset`); export-seed swaps the root
// token for the absolute project path. Without Sanity, the content layer
// serves the same files from /media.
export const SEED_ROOT = "__SEED_ROOT__";
const img = (file: string, alt = "") => ({
  _type: "imageWithAlt",
  alt,
  _sanityAsset: `image@file://${SEED_ROOT}/public/media/${file}`,
});

const TRIAL = "/classes#free-trial";

export const seedDocuments: Doc[] = [
  // ---------------------------------------------------------- settings
  {
    _id: "siteSettings",
    _type: "siteSettings",
    name: "D.NIS Dance Studio",
    announcement: {
      enabled: false,
      text: "Christmas break: no classes from 19 December to 8 January. See you on Friday 9 January!",
      link: link("See the agenda", "/agenda"),
    },
    logoLines: ["D.NIS", "Dance", "Studio"],
    tagline: "Create. Move. Evolve.",
    slogan: "There is room for all of us.",
    address: {
      street: "Ruiterskwartier 41",
      postcode: "8911 BP",
      city: "Leeuwarden",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=Ruiterskwartier+41+8911+BP+Leeuwarden",
    },
    kvk: "99845539",
    scheduleSummary: "Every Friday 18:00 – 21:00",
    social: {
      instagram: "https://www.instagram.com/d.nisdancestudio/",
      tiktok: "https://www.tiktok.com/@d.nisdancestudio",
      youtube: "https://www.youtube.com/@d.nisdancestudio",
    },
    nav: {
      homeDesktop: [link("Schedule", "/#schedule"), link("Prices", "/prices"), link("Free trial", TRIAL, { accent: true })],
      homeMobile: [link("Prices", "/prices"), link("Free trial", TRIAL, { accent: true })],
      innerMobile: [link("Free trial", TRIAL, { accent: true })],
      overlay: [
        link("Home", "/"),
        link("Classes", "/classes"),
        link("Prices", "/prices"),
        link("Agenda", "/agenda"),
        link("Community", "/community"),
        link("About", "/about"),
        link("Contact", "/contact"),
        link("Book us", "/book-us"),
      ],
      footerPages: [
        link("About us", "/about", { shortLabel: "About" }),
        link("Classes", "/classes"),
        link("Prices", "/prices"),
        link("Agenda", "/agenda"),
        link("Community", "/community"),
        link("Contact", "/contact"),
      ],
      legal: [link("Privacy", "/privacy"), link("Terms", "/terms")],
    },
    overlayCta: link("Book your free trial", TRIAL, { accent: true }),
    hero: { still: img("hero-still.jpg"), darken: 45 },
    booking: {
      trialWeeksAhead: 4,
      cutoffHours: 2,
      trialSpotsPerClass: 8,
      closedDates: [
        { _key: "xmas1", date: "2026-12-25", note: "Christmas break" },
        { _key: "xmas2", date: "2027-01-01", note: "Christmas break" },
      ],
    },
    seoDescription:
      "Dance classes every Friday in Leeuwarden: K-pop, Urban Experienced and Foundations, taught by Dinan Seerden. First class is free.",
  },

  // ---------------------------------------------------------- people
  {
    _id: "person-dinan",
    _type: "person",
    name: "Dinan Seerden",
    slug: slug("dinan-seerden"),
    role: "Founder",
    label: "Founder · Est. 2026",
    portrait: img("dinan.jpg", "Dinan Seerden"),
    bio: [
      "D.NIS Dance Studio was founded in 2026 by Dinan Seerden while he was only 18 years old at the time, a dancer, performer and teacher with over 10 years of experience in the dance industry. What started as a passion for movement and self-expression has grown into a journey filled with competitions, performances, teaching and continuous development.",
      "Throughout the years, Dinan has participated in multiple national & international dance competitions, performed on various stages, including the Ziggo Dome alongside artists such as De Bankzitters, and gained extensive experience teaching different dance styles and levels. His passion for dance goes beyond performing. He enjoys sharing his knowledge, helping others discover their potential and seeing dancers develop their own identity and confidence.",
      "Alongside teaching and running DDS, Dinan continues to invest in his own growth as a performer at Lucia Marthas Institute of Performing Arts. He believes that learning never stops, and that there is always something new to explore, whether you're just starting out or have been dancing for years.",
      "With DDS, Dinan wanted to create more than just a place to take dance classes. His vision was to build an open and supportive community where dancers with different backgrounds, experiences and ambitions could come together, but also where other dance studios can come together. A place where you can challenge yourself, learn from others, make connections and, most importantly, enjoy dancing.",
      "For Dinan, every dancer has their own journey. His goal is to help each individual grow in their own way, while creating an environment where everyone feels welcome, encouraged and free to be themselves.",
    ],
  },

  // ---------------------------------------------------------- classes
  {
    _id: "class-kpop",
    _type: "danceClass",
    title: "K-pop",
    slug: slug("k-pop"),
    playlist: "https://open.spotify.com/playlist/37i9dQZF1DX9tPFwDMOaN1",
    level: "all",
    levelLabel: "All levels",
    tagline: "Choreo to current K-pop",
    description:
      "Learn choreography to current K-pop tracks, broken down step by step. Clean execution, performance and your own flavour on top. Open to every level.",
    image: img("class-kpop.jpg", "K-pop class"),
    order: 10,
  },
  {
    _id: "class-urban",
    _type: "danceClass",
    title: "Urban Experienced",
    shortTitle: "Urban Exp.",
    playlist: "https://open.spotify.com/playlist/37i9dQZF1DWY4xHQp97fN6",
    slug: slug("urban-experienced"),
    level: "experienced",
    levelLabel: "Experienced",
    tagline: "Push your limits",
    description:
      "For dancers with experience who want to be challenged. Faster choreography, musicality, texture and freestyle moments. We push your limits and give personal feedback every class.",
    image: img("class-urban.jpg", "Urban Experienced class"),
    order: 20,
  },
  {
    _id: "class-foundations",
    _type: "danceClass",
    title: "Foundations",
    slug: slug("foundations"),
    level: "beginner",
    levelLabel: "Beginners",
    tagline: "Technique and basics",
    description:
      "Where you start. Grooves, basics, body control and how to pick up choreography. No experience needed. Just show up. There is room for all of us.",
    image: img("class-foundations.jpg", "Foundations class"),
    order: 30,
  },

  // ---------------------------------------------------------- schedule
  { _id: "slot-kpop-fri", _type: "scheduleSlot", danceClass: ref("class-kpop"), weekday: 5, start: "18:00", end: "19:00", active: true },
  { _id: "slot-urban-fri", _type: "scheduleSlot", danceClass: ref("class-urban"), weekday: 5, start: "19:00", end: "20:00", active: true },
  { _id: "slot-foundations-fri", _type: "scheduleSlot", danceClass: ref("class-foundations"), weekday: 5, start: "20:00", end: "21:00", active: true },

  // ---------------------------------------------------------- prices
  {
    _id: "plan-1x",
    _type: "pricePlan",
    title: "1x per week",
    sku: slug("monthly-1x"),
    kind: "monthly",
    price: 28,
    unitLabel: "Per month",
    unitShort: "/ month",
    subtitle: "K-pop / Urban / Foundations",
    description: "One class a week. K-pop, Urban Experienced or Foundations.",
    classesPerWeek: 1,
    ctaLabel: "Choose",
    order: 10,
  },
  {
    _id: "plan-2x",
    _type: "pricePlan",
    title: "2x per week",
    sku: slug("monthly-2x"),
    kind: "monthly",
    price: 42,
    unitLabel: "Per month",
    unitShort: "/ month",
    subtitle: "2 classes by choice",
    description: "Two classes by choice every week.",
    classesPerWeek: 2,
    ctaLabel: "Choose",
    order: 20,
  },
  {
    _id: "plan-unlimited",
    _type: "pricePlan",
    title: "Unlimited",
    sku: slug("monthly-unlimited"),
    kind: "monthly",
    price: 67,
    unitLabel: "Per month",
    unitShort: "/ month",
    subtitle: "3+ classes per week",
    description: "3+ classes per week. All three classes, every Friday.",
    highlight: true,
    highlightLabel: "best value!",
    ctaLabel: "Choose",
    order: 30,
  },
  {
    _id: "plan-single",
    _type: "pricePlan",
    title: "Single class",
    sku: slug("single-class"),
    kind: "single",
    price: 12,
    unitLabel: "Per class",
    subtitle: "Tag along whenever",
    ctaLabel: "Book",
    order: 40,
  },
  {
    _id: "plan-pass-5",
    _type: "pricePlan",
    title: "5-class pass",
    sku: slug("pass-5"),
    kind: "pass",
    price: 50,
    unitLabel: "For 5 classes",
    subtitle: "Valid for 3 months · €10 per class",
    credits: 5,
    validityMonths: 3,
    ctaLabel: "Buy",
    order: 50,
  },

  // ---------------------------------------------------------- pages
  {
    _id: "homePage",
    _type: "homePage",
    heroScript: "There is room for all of us.",
    heroCta: {
      heading: "First class\nis free.",
      primary: link("Book your free trial", TRIAL, { accent: true }),
      secondary: link("See prices", "/prices"),
    },
    ticker: [
      "Create. Move. Evolve.",
      "There is room for all of us",
      "Every Friday · Leeuwarden",
      "K-pop · Urban · Foundations",
    ],
    positioning: {
      heading: "Taught by Dinan Seerden.\nBuilt for your growth.",
      body: [
        "D.NIS Dance Studio focuses on personal development: we watch each dancer closely and give personal feedback, so you grow where you have the most potential.",
        "Most of our dancers already have some experience, and every class is tailored to its level. New to dance? Foundations is where you start, and your first class is free. Classes are in English.",
      ],
    },
    sections: {
      classes: "Classes",
      classesLink: link("All classes", "/classes"),
      schedule: "Every Friday",
      scheduleLink: link("Full schedule", "/classes"),
      scheduleRowCta: "Book trial",
      prices: "Prices",
      pricesLink: link("All prices", "/prices"),
      agenda: "Agenda",
      agendaLink: link("All events", "/agenda"),
      ticketsLabel: "Tickets",
      freeLabel: "Free · RSVP",
    },
    community: {
      watermark: "DDS",
      script: "not rivals, a community",
      heading: "There is room for all of us.",
      body: [
        "A group chat with studio updates and dance news for everyone in the North of the Netherlands. Performances, music-video background work, new opportunities first.",
        "International friendly: everything is in English, so students from everywhere dance together without a language barrier.",
      ],
      primary: link("Join the community", "/community"),
      secondary: link("What we stand for", "/about"),
    },
    founder: {
      person: ref("person-dinan"),
      teaser:
        "[3 to 4 lines: background, notable credits, why Dinan opened a studio in Leeuwarden. Our values: growth, equality, positivity, with respect, safety, discipline and a passion for dance.]",
      link: link("About the studio", "/about"),
    },
    socialHeading: "@d.nisdancestudio",
    socialFallback: [
      { ...img("social-1.jpg", "Dancers in the studio"), _key: k() },
      { ...img("social-2.jpg", "A dancer mid-move in front of graffiti"), _key: k() },
      { ...img("social-3.jpg", "Class at D.NIS Dance Studio"), _key: k() },
      { ...img("social-4.jpg", "The D.NIS community"), _key: k() },
    ],
  },
  {
    _id: "aboutPage",
    _type: "aboutPage",
    header: { title: "About us", script: "founded 2026 by Dinan Seerden" },
    introHeading: "A dance studio that focuses on personal development.",
    introBody: [
      "We carefully observe the dancer and give personal feedback. We help dancers grow in the areas where they have the most potential, so they build confidence, strengthen their performance and develop their own unique style.",
      "We mainly work with dancers who already have some experience, so each class is tailored to the appropriate level. Our main objective is to support personal growth and a deeper understanding and stronger execution of dance.",
    ],
    photo: img("social-1.jpg", "Class at D.NIS"),
    photoCaption: "Friday class · Leeuwarden",
    pillars: [
      feature("Mission", "Help dancers grow where they have the most potential: confidence, performance and a style of their own. Every class is tailored to its level."),
      feature("Vision", "A supportive environment that challenges dancers to push their limits and become the best version of themselves. We want to reach as many dancers as possible."),
      feature("Values", "Growth, equality and positivity. With respect, safety, discipline and a passion for dance."),
    ],
    founder: ref("person-dinan"),
    founderScript: "create. move. evolve.",
    closing: {
      _type: "closing",
      heading: "Come dance\nwith us.",
      primary: link("Book your free trial", TRIAL, { accent: true }),
      secondary: link("Join the community", "/community"),
    },
  },
  {
    _id: "classesPage",
    _type: "classesPage",
    header: {
      title: "Classes",
      script: "every Friday in Leeuwarden",
      intro: "Three classes, one evening. Pick the one that fits your level, or try one for free. Classes are taught in English.",
    },
    ticker: ["18:00 K-pop", "19:00 Urban Experienced", "20:00 Foundations", "Every Friday"],
    trialCta: "Book your free trial",
    regularCta: "Sign up for regular classes",
    signupHeading: "Sign up",
    signupScript: "first time? your first class is free",
    trialForm: {
      heading: "Trial class",
      body: "Your first class is free. One class to see if it fits.",
      submit: "Book my free trial",
      success: "You're booked. See you in class!",
    },
    regularForm: {
      heading: "Regular classes",
      body: "Pick a plan, choose your class(es), pay by iDEAL. Monthly plans renew automatically; cancel any month.",
      submit: "Continue to payment · iDEAL",
    },
  },
  {
    _id: "pricesPage",
    _type: "pricesPage",
    header: {
      title: "Prices",
      script: "no yearly contract",
      intro: "Monthly plans renew automatically and can be cancelled every month. Passes and single classes are pay-as-you-go. All payments by iDEAL.",
    },
    monthlyHeading: "Monthly",
    paygHeading: "Pay as you go",
    faqHeading: "Good to know",
    faq: [
      feature("Trial class", "Free. Book one on the Classes page and just show up."),
      feature("Payment", "iDEAL for everything. Monthly plans: first month by iDEAL, then automatic collection."),
      feature("Cancelling", "[Monthly, before the [1st] of the next month, confirm.]"),
      feature("Holidays", "[Studio holidays and how plans are handled, confirm.]"),
    ],
    closing: {
      _type: "closing",
      kicker: "Not sure yet?",
      heading: "First one is free.",
      primary: link("Book your free trial", TRIAL, { accent: true }),
    },
  },
  {
    _id: "agendaPage",
    _type: "agendaPage",
    header: { title: "Agenda", script: "workshops, showcases, open days" },
    subscribe: link("Add to my calendar", "#subscribe"),
    follow: link("Follow for updates", "https://www.instagram.com/d.nisdancestudio/"),
    allFilterLabel: "All",
    emptyText: "Nothing planned right now. Follow us on Instagram for new dates.",
    classesNote: "Classes every Friday 18:00 – 21:00",
    pastHeading: "Already happened",
    pastScript: "you should have been there",
  },
  {
    _id: "communityPage",
    _type: "communityPage",
    header: {
      title: "There is room for all of us.",
      script: "not rivals, a community",
      intro:
        "We believe we should work and bond together over the thing we are passionate about, instead of being each other's rivals.\n\nA space to develop your skills while having fun and connecting, whether you want to keep moving through the week or become a professional dancer.",
    },
    watermark: "DDS",
    photo: img("social-4.jpg", "The D.NIS community"),
    primary: link("Join the group chat", "#group-chat", { accent: true }),
    secondary: link("See opportunities", "#opportunities"),
    groupChat: {
      heading: "The group chat",
      body: "Updates about the studio, plus dance-related news for all dancers in the North of the Netherlands: new opportunities, auditions, workshops, jams. Everything in English so nobody is left out.",
      cta: link("Join on WhatsApp", "/contact"),
    },
    music: {
      heading: "What we dance to",
      script: "know the music before you come",
      body: "The songs from our classes, updated as we go. Have a listen so you know the vibe before your first class.",
      playlist: "https://open.spotify.com/playlist/37i9dQZF1DX0XUsuxWHRQd",
    },
    opportunitiesHeading: "Opportunities",
    opportunitiesScript: "add your own spice",
    opportunities: [
      feature("Performances", "Get on stage. Showcases, festivals and events across Friesland. We bring our dancers along."),
      { ...feature("Music videos", "Background-dancer spots on music videos. Calls go out in the group chat first."), image: img("social-2.jpg") },
      feature("Your own style", "We encourage you to find your own style and always add your own spice. Growth, equality, positivity."),
      { ...feature("International friendly", "Communication is in English, so international students in the area can dance without a language barrier."), highlight: true },
    ],
    closing: {
      _type: "closing",
      heading: "Come as\nyou are.",
      primary: link("Book your free trial", TRIAL, { accent: true }),
    },
  },
  {
    _id: "contactPage",
    _type: "contactPage",
    header: { title: "Contact us", script: "WhatsApp is fastest" },
    formHeading: "Send a message",
    subjectPlaceholder: "Trial class, prices, bookings…",
    submitLabel: "Send",
    successText: "Thanks! We'll get back to you soon. For anything urgent, WhatsApp is fastest.",
    mapHeading: "Ruiterskwartier 41, Leeuwarden",
    mapWatermark: "058",
  },
  {
    _id: "bookUsPage",
    _type: "bookUsPage",
    header: {
      title: "Book DDS",
      script: "on stage, in the studio, at your event",
      intro:
        "Festivals, showcases, school and company workshops, choreography for your music video. Dinan Seerden and the D.NIS crew bring energy, skill and a show people remember.\n\nWorkshops happen at our studio in Leeuwarden or wherever you need us, across Friesland and the rest of the Netherlands.",
    },
    servicesHeading: "What we do",
    servicesScript: "you name it, we move it",
    services: [
      { ...feature("Performances & showcases", "A live show for your festival, event, opening or party. From a short opening act to a full showcase with the crew."), highlight: true },
      feature("Workshops", "K-pop, urban or foundations workshops for any level. At our studio in Leeuwarden or at your location, from one hour to a full day."),
      feature("Schools & youth", "Dance workshops for schools, youth centres and holiday programmes. Active, fun and open to complete beginners."),
      feature("Company events & team building", "Get your team moving. A workshop that ends in a short routine everyone can do, as a team outing or part of your event."),
      feature("Choreography", "Original choreography for music videos, shows, weddings or your own crew. Including rehearsals if you want them."),
      feature("Judging & guest classes", "A judge for your battle or competition, or a guest class at your studio or dance school."),
    ],
    stepsHeading: "How it works",
    steps: [
      feature("Send your request", "Fill in the form or message us. Tell us what, when and where. A rough idea is fine."),
      feature("Get a proposal", "Within two working days you get our ideas, the options and a quote that fits your plans."),
      feature("We bring the show", "We confirm the details, plan the music and timing with you, and show up ready."),
    ],
    formHeading: "Request a booking",
    formBody: "The more you tell us, the better we can plan. Not sure yet? Send what you have and we'll figure it out together.",
    submitLabel: "Send request",
    successText: "Thanks! We'll get back to you within two working days with ideas and a quote.",
    faqHeading: "Good to know",
    faq: [
      feature("Where do you perform?", "Anywhere in Friesland and the north of the Netherlands. Further away is possible too; travel costs are part of the quote."),
      feature("How far ahead should I book?", "Preferably 4 weeks or more. Something sooner? Ask anyway and we'll see what's possible."),
      feature("What does it cost?", "Every booking is different, so we make a quote based on what you need: length, number of dancers, location and preparation."),
      feature("What do you need from us?", "For a performance: a stage or open floor and a sound system. For a workshop: enough space to move. We bring the music."),
      feature("Can you adapt to our audience?", "Yes. From kids and complete beginners to experienced dancers, we shape the show or workshop around who's there."),
    ],
    closing: {
      _type: "closing",
      heading: "Let's make\nit move.",
      primary: link("Request a booking", "#request", { accent: true }),
    },
  },
  {
    _id: "privacyPage",
    _type: "privacyPage",
    header: {
      title: "Privacy",
      intro:
        "[Draft: have this checked before launch.] D.NIS Dance Studio only collects what it needs to book your classes and answer your messages. No tracking cookies, no ads.",
    },
    sections: [
      feature(
        "What we collect",
        "When you book a trial class: your name, email, phone number, the class and the date, and whether you want the newsletter.\n\nWhen you sign up for a plan: your name, email, phone number, the plan and classes you chose, whether you want the newsletter, and the status of your payments. Your bank details are handled by our payment provider Mollie; we never see them.\n\nWhen you send a message: your name, email and what you wrote.",
      ),
      feature("Why", "To book and confirm your classes, collect payments for your plan, and reply to you. We don't use your details for anything else and never sell them."),
      feature(
        "Who processes it",
        "Hosting: Vercel. Bookings and orders: Supabase (EU data centre). Payments: Mollie (Netherlands). Email: Resend. Website content: Sanity (holds no personal data).",
      ),
      feature(
        "How long we keep it",
        "Trial bookings and messages: up to 12 months. Orders and payment records: 7 years, because Dutch tax law requires it.",
      ),
      feature(
        "Your rights",
        "You can ask to see, correct or delete your details at any time: email [studio email]. If you think we handle your data wrongly, you can complain to the Autoriteit Persoonsgegevens.",
      ),
      feature(
        "Newsletter",
        "If you tick the newsletter box when you book a trial class or sign up, we use your name and email address to send you the DDS newsletter with new classes, workshops and events. You can unsubscribe at any time by replying to a newsletter or emailing us, and we'll remove you from the list.",
      ),
      feature(
        "Visitor statistics",
        "We count visits to this website anonymously, to see which pages are read and how people find us: the page, the website you came from, your device type (phone, tablet or computer) and your country. We do this without cookies and without storing your IP address; visitors can't be identified or followed from day to day. We also use Vercel Web Analytics, which works the same way, without cookies.",
      ),
      feature("Cookies", "This site uses no tracking or advertising cookies. Payment pages from Mollie may use cookies that are needed for the payment to work."),
    ],
  },
  {
    _id: "termsPage",
    _type: "termsPage",
    header: { title: "Terms", intro: "[Draft: confirm with Dinan before launch.]" },
    sections: [
      feature("Trial class", "Your first class at D.NIS Dance Studio is free. One free trial per person."),
      feature(
        "Monthly plans",
        "You pay the first month by iDEAL; after that the amount is collected every month by direct debit. Plans continue until you cancel. There is no yearly contract.",
      ),
      feature("Cancelling", "[How and by when to cancel, e.g. by message before the 1st of the next month.]"),
      feature("Holidays and missed classes", "[What happens to plans during studio holidays, and whether missed classes can be made up.]"),
      feature("Class passes", "A 5-class pass is valid for 3 months from the date of purchase. Unused classes expire after that."),
      feature("Health and safety", "You dance at your own risk. Tell us about injuries before class so we can adapt. Follow the teacher's instructions in the studio."),
      feature("Photos and video", "We sometimes film classes for our socials. Don't want to be in it? Tell us before class and we'll keep you out of frame."),
    ],
  },
];
