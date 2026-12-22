/*
 * ============================================================
 *  SITE CONTENT — edit this file to update the website.
 * ============================================================
 *  - Text in [square brackets] is a placeholder for you to replace.
 *  - Photos live in assets/img/. Reference them by file name only.
 *  - Goals & assists per season: data/stats.js (imported from your Google Sheet).
 *  - Optional game-by-game goal log: data/goals.js.
 */

window.SITE = {
  name: "Coach Jeremy Harley",
  tagline: "Youth, high school & futsal soccer coach",
  email: "coachjeremyharley@gmail.com",
  youtube: "https://www.youtube.com/@CoachJeremyHarley",

  // Booking: paste a Calendly / Google Calendar booking link to use it.
  // Leave as "" and the button opens a pre-filled email instead.
  booking: {
    privateTraining: "",
    filmSession: "",
  },

  // Homepage bio. Each string is one paragraph.
  bio: [
    "[Write your coaching bio here — where you started, the clubs and schools you've coached for, and what you love about developing players.]",
    "[Add a second paragraph about your coaching philosophy: how you train, what you emphasize (technique, decision-making, mentality), and what players and parents can expect.]",
    "[Optional: licenses, playing background, and anything else you want people to know.]",
  ],

  // Short highlight chips shown under the bio. Edit freely.
  highlights: ["ASA", "McDonough High School", "SMYO", "Futsal champion"],

  // Order of the season tiles on the homepage, newest first (season ids).
  // Seasons left out of this list show after these, in TEAMS order.
  homeOrder: [
    "asa-0910-red-futsal-2027",
    "asa-0910-white-fall-2026",
    "asa-0809-girls-2025-26",
    "smyo-legacy-futsal-2026",
    "smyo-legacy-spring-2025",
    "smyo-panthers-futsal-2025",
    "smyo-kings-futsal-2025",
    "mcdonough-boys-fall-2024",
    "smyo-legacy-fall-2024",
    "smyo-legacy-spring-2024",
    "smyo-kings-futsal-2024",
    "smyo-knights-2023",
    "smyo-u15-girls-phoenix-spring-2023"
  ],

  // Homepage photo gallery
  gallery: [
    {
      src: "coach-jeremy-champion.jpg",
      alt: "Coach Jeremy holding a championship trophy",
    },
    {
      src: "coach-jeremy-whiteboard.jpg",
      alt: "Coach Jeremy at the whiteboard",
    },
    {
      src: "coach-jeremy-coaching-girls.jpg",
      alt: "Coach Jeremy coaching a girls team",
    },
    {
      src: "coach-jeremy-futsal-coaching.jpg",
      alt: "Coach Jeremy coaching futsal",
    },
    {
      src: "coach-jeremy-mcdonough-announcement.jpg",
      alt: "Welcome to Ram Nation — Coach Jeremy Harley",
    },
    {
      src: "coach-jeremy-smyo-headshot.jpg",
      alt: "Coach Jeremy SMYO headshot",
    },
  ],
};

/*
 * TEAMS — grouped as team → seasons. Each season gets its own page.
 *
 * type: "outdoor" or "futsal" (decides which Stats tab its goals appear on)
 *
 * Season fields (all optional except id + label):
 *   id        unique, used in links and in data/goals.js  (no spaces)
 *   label     e.g. "Fall 2024"
 *   photos    [{ src, alt }]  first photo is the page's banner
 *   video     file in assets/video/
 *   youtube   link to this season's YouTube playlist or a game video (adds a "Watch film" button)
 *   summary   ["paragraph", "paragraph"]
 *   moments   ["memorable moment", ...]
 *   honors    ["League champions", ...]
 *   record    { w: 0, l: 0, d: 0 }  — wins, losses, ties; used only if `results` is empty
 *   results   [{ date: "2024-09-14", opponent: "Team", gf: 3, ga: 1, note: "" }]
 *             add pks: [4, 3] (ours, theirs) to a game that was level and went to PKs
 *   roster    [{ number: 10, name: "Player Name", position: "MF" }]
 *             optional — anyone with goals/assists in data/stats.js is listed automatically
 */
window.TEAMS = [
  {
    id: "asa-0910-red",
    name: "ASA 2009/10 Boys Red",
    club: "ASA",
    type: "futsal",
    seasons: [
      {
        id: "asa-0910-red-futsal-2027",
        label: "2027",
        photos: [],
        youtube: "",
        summary: ["[Season in progress \u2014 add a recap.]"],
        moments: ["[Memorable moment.]"],
        record: { w: 0, d: 0, l: 0 },
        results: [],
        roster: [],
      },
    ],
  },
  {
    id: "asa-0910-white",
    name: "ASA 2009/10 Boys White",
    club: "ASA",
    type: "outdoor",
    seasons: [
      {
        id: "asa-0910-white-fall-2026",
        label: "Fall 2026",
        honors: ["Champions"],
        photos: [
          {
            src: "asa-09-10-white-team-championship-picture.jpg",
            alt: "ASA 09/10 Boys White championship team photo",
          },
          { src: "asa-09-10-white-team-huddle.jpg", alt: "Team huddle" },
          {
            src: "asa-09-10-white-team-halloween.jpg",
            alt: "Halloween team photo",
          },
          {
            src: "coach-jeremy-champion.jpg",
            alt: "Coach Jeremy with the trophy",
          },
        ],
        video: "asa-09-10-white-team-championship-celebration.mp4",
        youtube: "",
        summary: ["[How did the season go? Write a short recap here.]"],
        moments: [
          "[Championship win \u2014 describe the final.]",
          "[Another memorable moment.]",
        ],
        record: { w: 0, d: 0, l: 0 },
        results: [],
        roster: [],
      },
    ],
  },
  {
    id: "asa-0809-girls-red",
    name: "ASA 2008/09 Girls Red",
    club: "ASA",
    type: "outdoor",
    seasons: [
      {
        id: "asa-0809-girls-2025-26",
        label: "Fall 2025 & Spring 2026",
        photos: [
          { src: "asa-08-09-girls.jpg", alt: "ASA 08/09 Girls Red team photo" },
          {
            src: "asa-08-09-girls-wsh-spirit-game.jpg",
            alt: "Team at a Washington Spirit game",
          },
          {
            src: "coach-jeremy-coaching-girls.jpg",
            alt: "Coach Jeremy coaching",
          },
        ],
        youtube: "",
        summary: ["[Season recap.]"],
        moments: ["[Team trip to the Washington Spirit game.]"],
        record: { w: 0, d: 0, l: 0 },
        results: [],
        roster: [],
      },
    ],
  },
  {
    id: "smyo-legacy-futsal",
    name: "SMYO Legacy",
    club: "SMYO",
    type: "futsal",
    seasons: [
      {
        id: "smyo-legacy-futsal-2026",
        label: "2026",
        photos: [
          {
            src: "smyo-legacy-futsal-2026.jpg",
            alt: "SMYO Legacy futsal 2026",
          },
        ],
        youtube: "",
        summary: ["[Season recap.]"],
        moments: ["[Memorable moment.]"],
        record: { w: 0, d: 0, l: 0 },
        results: [],
        roster: [],
      },
    ],
  },
  {
    id: "smyo-legacy",
    name: "SMYO Legacy",
    club: "SMYO",
    type: "outdoor",
    seasons: [
      {
        id: "smyo-legacy-spring-2025",
        label: "Spring 2025",
        photos: [
          {
            src: "smyo-legacy-spring-2025.jpg",
            alt: "SMYO Legacy Spring 2025",
          },
        ],
        youtube: "",
        summary: ["[Season recap.]"],
        moments: ["[Memorable moment.]"],
        record: { w: 0, d: 0, l: 0 },
        results: [
          { date: "", opponent: "@ La Plata Newcastle", gf: 5, ga: 0, note: "Nate Kirby 3G, Ryan Casas 1G 1A, Keziah George 2A, Chris Sbordone 1G, Ethan Marsh 1A, Joe-Ben Afful 1A, AJ Scott 1A, Caleb Madden 1A" },
          { date: "", opponent: "vs Waldorf Sharks", gf: 1, ga: 1, note: "Caleb Madden 1G" },
          { date: "", opponent: "@ Waldorf Sharks", gf: 4, ga: 2, note: "Nate Kirby 2G 1A, Chris Sbordone 1G 2A, Ryan Casas 3A, Caleb Madden 1G, Omar Sillah 1A, AJ Scott 1A" },
          { date: "", opponent: "vs Waldorf Vipers", gf: 3, ga: 1, note: "Gavin Carrino 3G, Colton Scott 1A, Chris Sbordone 1A" },
          { date: "", opponent: "vs La Plata Newcastle", gf: 1, ga: 1, note: "Ryan Casas 1G, Chris Sbordone 1A, Joe-Ben Afful 1A" },
          { date: "", opponent: "@ SMYO Velocity", gf: 6, ga: 0, note: "Chris Sbordone 2G 2A, Ryan Casas 2G 2A, Jquorie Robinson 1G, Caleb Madden 1G, Keziah George 1A" },
          { date: "", opponent: "vs Waldorf Panthers", gf: 2, ga: 0, note: "Caleb Madden 2G, Ryan Casas 2A, Ethan Marsh 1A, Nate Kirby 1A" },
          { date: "", opponent: "vs Pisgah Bulldogs", gf: 1, ga: 0, note: "Gavin Carrino 1G" },
          { date: "", opponent: "@ SMYO Velocity", gf: 5, ga: 0, note: "Group stage · Caleb Madden 2G 1A, Chris Sbordone 1G 1A, Nate Kirby 1G, Ryan Casas 1G, Gavin Carrino 1A, Jeyden Smith 1A" },
          { date: "", opponent: "vs Waldorf Vipers", gf: 6, ga: 1, note: "Group stage · Gavin Carrino 2G 1A, Caleb Madden 2G, Chris Sbordone 2G, Ethan Marsh 1A, AJ Scott 1A, Nate Kirby 1A, Ayden Madden 1A" },
          { date: "", opponent: "vs Waldorf Panthers", gf: 0, ga: 1, note: "Final" },
        ],
        roster: [
          { name: "Isaiah Goodson" },
        ],
      },
      {
        id: "smyo-legacy-fall-2024",
        label: "Fall 2024",
        photos: [
          { src: "smyo-legacy-fall-2024.jpg", alt: "SMYO Legacy Fall 2024" },
        ],
        youtube: "",
        summary: ["[Season recap.]"],
        moments: ["[Memorable moment.]"],
        record: { w: 0, d: 0, l: 0 },
        results: [
          { date: "", opponent: "vs Waldorf Sharks", gf: 3, ga: 1, note: "Goals: Nate Kirby (2), Jquorie Robinson" },
          { date: "", opponent: "@ Waldorf Panthers", gf: 3, ga: 3, note: "Goals: Nate Kirby (3)" },
          { date: "", opponent: "@ Waldorf Vipers", gf: 6, ga: 0, note: "Goals: Nate Kirby (3), Keziah George (2), Moses Pine" },
          { date: "", opponent: "vs La Plata Newcastle", gf: 3, ga: 4, note: "Goals: Jeyden Smith, Moses Pine, Zackary Mayo" },
          { date: "", opponent: "@ Waldorf Sharks", gf: 3, ga: 6, note: "Goals: Moses Pine (2), Nana Boateng" },
          { date: "", opponent: "vs Waldorf Panthers", gf: 0, ga: 6, note: "" },
          { date: "", opponent: "vs Waldorf Vipers", gf: 2, ga: 2, note: "Goals: Isaiah Goodson, Nate Kirby" },
          { date: "", opponent: "@ La Plata Newcastle", gf: 2, ga: 4, note: "Goals: Nate Kirby (2)" },
        ],
        roster: [
          { name: "Anthoney Galdamez" },
          { name: "Charbel Ngwese Ekabe" },
          { name: "Dylan Yaffie" },
          { name: "Eva-Sherley Djakeu" },
          { name: "Isaiah Goodson" },
          { name: "Jamarion \"JJ\" Butler" },
          { name: "James Perez" },
          { name: "Jeyden Smith" },
          { name: "Johan DeBarros" },
          { name: "Jquorie Robinson" },
          { name: "Keziah George" },
          { name: "Kimberly Umanzor" },
          { name: "Moses Pine" },
          { name: "Nana Boateng" },
          { name: "Nate Kirby" },
          { name: "Nayley Perez" },
          { name: "Roberto Hernandez Jr" },
          { name: "Sasha Marin" },
          { name: "Zackary Mayo" },
        ],
      },
      {
        id: "smyo-legacy-spring-2024",
        label: "Spring 2024",
        photos: [
          {
            src: "smyo-legacy-spring-2024.jpg",
            alt: "SMYO Legacy Spring 2024",
          },
        ],
        youtube: "",
        summary: ["[Season recap.]"],
        moments: ["[Memorable moment.]"],
        record: { w: 0, d: 0, l: 0 },
        results: [
          { date: "", opponent: "@ La Plata Newcastle", gf: 2, ga: 2, note: "Goals: Keziah George, Gavin Carrino" },
          { date: "", opponent: "@ La Plata Rebels", gf: 2, ga: 4, note: "Goals: Chris Sbordone, Nate Kirby" },
          { date: "", opponent: "@ Waldorf Revolution", gf: 2, ga: 0, note: "Goals: Chris Sbordone, Nate Kirby" },
          { date: "", opponent: "vs Pisgah Bulldogs", gf: 2, ga: 4, note: "Goals: Chris Braschler (2)" },
          { date: "", opponent: "vs La Plata Rebels", gf: 1, ga: 0, note: "Goal: Chris Braschler" },
          { date: "", opponent: "@ Pisgah Bulldogs", gf: 0, ga: 5, note: "" },
          { date: "", opponent: "vs Waldorf Pink Panthers", gf: 2, ga: 1, note: "Goals: Chance Freeman, Chris Sbordone" },
          { date: "", opponent: "vs Waldorf Wild Tangerines", gf: 1, ga: 1, note: "Goal: Gavin Carrino" },
          { date: "", opponent: "@ La Plata Rebels", gf: 0, ga: 0, pks: [4, 3], note: "Quarterfinal · Gavin Carrino scored the winning PK" },
          { date: "", opponent: "@ Pisgah Bulldogs", gf: 1, ga: 3, note: "Semifinal · Goal: Chris Braschler" },
        ],
        roster: [],
      },
    ],
  },
  {
    id: "smyo-panthers",
    name: "SMYO Panthers",
    club: "SMYO",
    type: "futsal",
    seasons: [
      {
        id: "smyo-panthers-futsal-2025",
        label: "Winter 2025",
        honors: ["Champions"],
        photos: [
          {
            src: "smyo-panthers-championship-futsal-2025.jpg",
            alt: "SMYO Panthers futsal championship 2025",
          },
          {
            src: "smyo-panthers-championship-dinner.jpg",
            alt: "Championship dinner",
          },
          {
            src: "coach-jeremy-futsal-coaching.jpg",
            alt: "Coach Jeremy coaching futsal",
          },
        ],
        youtube: "",
        summary: ["[Season recap.]"],
        moments: ["[Championship win.]", "[Team championship dinner.]"],
        record: { w: 0, d: 0, l: 0 },
        results: [
          { date: "", opponent: "vs Rush White", gf: 2, ga: 8, note: "Caleb Madden 1G, Nico Silvernans 1G" },
          { date: "", opponent: "@ SMYO Kings", gf: 14, ga: 1, note: "AJ Scott 3G, Caleb Madden 3G 1A, Ayden Madden 2G, Devin \"Booker\" Smith 1G, Ethan Marsh 1G 1A, Jeyden Smith 1G, Keegan Fox 1G, Chris Sbordone 1G 2A, Colton Scott 1A, Nico Silvernans 1G 3A" },
          { date: "", opponent: "@ Pisgah Futsal", gf: 5, ga: 1, note: "Caleb Madden 2G 1A, Jeyden Smith 2G, Nico Silvernans 1G 1A, Ethan Marsh 3A, Colton Scott 1A, Chris Sbordone 1A, Ayden Madden 1A" },
          { date: "", opponent: "@ Waldorf Sharks", gf: 6, ga: 1, note: "Caleb Madden 5G, Ethan Marsh 1G, Chris Sbordone 4A" },
          { date: "", opponent: "vs SMYO Kings", gf: 14, ga: 3, note: "Ethan Marsh 5G 3A, Devin \"Booker\" Smith 2A, Colton Scott 3G 1A, Ayden Madden 2G 1A, Chris Sbordone 2G 1A, Nico Silvernans 1G 2A, AJ Scott 1G 2A, Caleb Madden 1A" },
          { date: "", opponent: "vs Pisgah Futsal", gf: 6, ga: 3, note: "Caleb Madden 5G 1A, Chris Sbordone 1G 1A, Jeyden Smith 2A, Colton Scott 1A, Nico Silvernans 1A" },
          { date: "", opponent: "vs SMYO Kings", gf: 6, ga: 3, note: "Semifinal · Devin \"Booker\" Smith 2G, Jeyden Smith 2G 2A, Colton Scott 1G 3A, Ethan Marsh 1G 1A, Nico Silvernans 2A, Chris Sbordone 1A" },
          { date: "", opponent: "vs Pisgah Futsal", gf: 12, ga: 1, note: "Final · Caleb Madden 3G 2A, Chris Sbordone 3G 1A, Ethan Marsh 2G 2A, Nico Silvernans 1G 2A, Jeyden Smith 1G 1A, Colton Scott 2A, Ayden Madden 1G, Devin \"Booker\" Smith 1G" },
        ],
        roster: [],
      },
    ],
  },
  {
    id: "mcdonough-boys",
    name: "McDonough Boys (Varsity & JV)",
    club: "McDonough High School",
    type: "outdoor",
    seasons: [
      {
        id: "mcdonough-boys-fall-2024",
        label: "Fall 2024",
        photos: [
          {
            src: "mcdonough-varsity-boys-fall-2024.jpg",
            alt: "McDonough Varsity Boys Fall 2024",
          },
          {
            src: "mcdonough-jv-boys-fall-2024.jpg",
            alt: "McDonough JV Boys Fall 2024",
          },
          {
            src: "coach-jeremy-mcdonough-announcement.jpg",
            alt: "Welcome to Ram Nation announcement",
          },
        ],
        youtube: "",
        summary: ["[Season recap — Varsity and JV.]"],
        moments: ["[Memorable moment.]"],
        record: { w: 0, d: 0, l: 0 },
        results: [],
        roster: [],
      },
    ],
  },
  {
    id: "smyo-kings",
    name: "SMYO Kings",
    club: "SMYO",
    type: "futsal",
    seasons: [
      {
        id: "smyo-kings-futsal-2025",
        label: "Winter 2025",
        photos: [
          { src: "smyo-kings-futsal-2025.jpg", alt: "SMYO Kings futsal 2025 logo" },
        ],
        youtube: "",
        summary: ["[Season recap.]"],
        moments: ["[Memorable moment.]"],
        record: { w: 0, d: 0, l: 0 },
        results: [
          { date: "", opponent: "@ Pisgah Futsal", gf: 7, ga: 5, note: "Goals: Nana Boateng (3), Anthoney Galdamez (3), Edwin Dubon Leiva" },
          { date: "", opponent: "vs SMYO Panthers", gf: 1, ga: 14, note: "Goal: Anthoney Galdamez" },
          { date: "", opponent: "vs Waldorf Sharks", gf: 5, ga: 11, note: "Goals: Anthoney Galdamez (3), Jquorie Robinson (2)" },
          { date: "", opponent: "vs Pisgah Futsal", gf: 5, ga: 7, note: "Goals: Nana Boateng (3), Anthoney Galdamez, Zackary Mayo" },
          { date: "", opponent: "@ SMYO Panthers", gf: 3, ga: 14, note: "Goals: Anthoney Galdamez (2), Nana Boateng" },
          { date: "", opponent: "@ Waldorf Sharks", gf: 1, ga: 9, note: "Goal: Nana Boateng" },
          { date: "", opponent: "vs SMYO Panthers", gf: 3, ga: 6, note: "Semifinal · Goals: Kevin Galdamez (guest, 2), Nana Boateng" },
          { date: "", opponent: "vs Waldorf Sharks", gf: 4, ga: 12, note: "Goals: Khloe Cooke, Nana Boateng, Zackary Mayo, Kevin Galdamez (guest)" },
        ],
        roster: [
          { name: "Anthoney Galdamez" },
          { name: "Brianna Pearson" },
          { name: "Edwin Dubon Leiva" },
          { name: "Jquorie Robinson" },
          { name: "Khloe Cooke" },
          { name: "Kimberly Umanzor" },
          { name: "Madison Krupa" },
          { name: "Nana Boateng" },
          { name: "Pari Patel" },
          { name: "Zackary Mayo" },
        ],
      },
      {
        id: "smyo-kings-futsal-2024",
        label: "Winter 2024",
        photos: [
          {
            src: "smyo-kings-futsal-2023-24.jpg",
            alt: "SMYO Kings futsal 2023/24",
          },
        ],
        youtube: "",
        summary: ["[Season recap.]"],
        moments: ["[Memorable moment.]"],
        record: { w: 0, d: 0, l: 0 },
        results: [
          { date: "", opponent: "vs HEL Silver", gf: 13, ga: 3, note: "Goals: Chris Braschler (4), Jeyden Smith (3), Ethan Cline (3), Chris Sbordone (3)" },
          { date: "", opponent: "vs AFCR", gf: 5, ga: 7, note: "Goals: Ethan Cline (3), Joe Whitten (2)" },
          { date: "", opponent: "vs Pisgah", gf: 8, ga: 8, note: "Goals: Jeyden Smith (3), Chris Sbordone (2), Chris Braschler, Joe Whitten, Devin \"Booker\" Smith" },
          { date: "", opponent: "vs HEL Silver", gf: 13, ga: 1, note: "Goals: Chris Sbordone (5), Ethan Cline (3), Jeyden Smith (3), guest player (2)" },
          { date: "", opponent: "vs AFCR", gf: 3, ga: 5, note: "Goals: Ethan Cline (2), Chris Sbordone" },
          { date: "", opponent: "vs Pisgah", gf: 2, ga: 13, note: "Goals: Ethan Cline, Joe Whitten" },
          { date: "", opponent: "vs AFCR", gf: 3, ga: 4, note: "Goals: Ethan Cline (2), Chris Sbordone" },
          { date: "", opponent: "vs HEL Silver", gf: 4, ga: 9, note: "Goals: Jeyden Smith (2), Chris Braschler, Ethan Marsh" },
        ],
        roster: [
          { name: "Madison McCormick" },
        ],
      },
    ],
  },
  {
    id: "smyo-knights",
    name: "SMYO Knights",
    club: "SMYO",
    type: "outdoor",
    seasons: [
      {
        id: "smyo-knights-2023",
        label: "Fall 2023",
        photos: [
          { src: "smyo-knights-fall-2023.jpg", alt: "SMYO Knights Fall 2023" },
          { src: "smyo-knights-logo.jpg", alt: "SMYO Knights logo" },
        ],
        youtube: "",
        summary: ["[Season recap.]"],
        moments: ["[Memorable moment.]"],
        record: { w: 0, d: 1, l: 7 },
        results: [
          { date: "", opponent: "@ La Plata United", gf: 3, ga: 7, note: "Goals: Dixie Carr, John Moussi, Chris Sbordone" },
          { date: "", opponent: "vs Waldorf Sharks", gf: 0, ga: 3, note: "" },
          { date: "", opponent: "@ La Plata United", gf: 0, ga: 3, note: "" },
          { date: "", opponent: "@ Waldorf Sharks", gf: 2, ga: 2, note: "Goals: John Moussi (2)" },
          { date: "", opponent: "vs Waldorf Revolution", gf: 1, ga: 3, note: "Goal: John Moussi" },
          { date: "", opponent: "@ La Plata United", gf: 2, ga: 7, note: "Goals: John Moussi (2)" },
          { date: "", opponent: "vs Waldorf Sharks", gf: 0, ga: 3, note: "" },
          { date: "", opponent: "vs Waldorf Revolution", gf: 1, ga: 5, note: "Goal: Chris Sbordone" },
        ],
        roster: [
          { name: "Abner Gonzalez" },
          { name: "Chris Sbordone" },
          { name: "Chris Braschler" },
          { name: "Devin \"Booker\" Smith" },
          { name: "Dixie Carr" },
          { name: "Ethan Marsh" },
          { name: "Harmony Hamilton" },
          { name: "Jacob Dryden" },
          { name: "Jeyden Smith" },
          { name: "John Moussi" },
          { name: "Josie Davis" },
          { name: "Kayla Praylow" },
          { name: "Madison McCormick" },
          { name: "Savannah Allen" },
        ],
      },
    ],
  },
  {
    id: "smyo-u15-girls-phoenix",
    name: "SMYO U15 Girls Phoenix",
    club: "SMYO",
    type: "outdoor",
    seasons: [
      {
        id: "smyo-u15-girls-phoenix-spring-2023",
        label: "Spring 2023",
        photos: [
          {
            src: "smyo-u15-girls-phoenix-spring-2023.jpg",
            alt: "SMYO U15 Girls Phoenix Spring 2023",
          },
        ],
        youtube: "",
        summary: ["[Season recap.]"],
        moments: ["[Memorable moment.]"],
        record: { w: 0, d: 0, l: 0 },
        results: [],
        roster: [],
      },
    ],
  },
];
