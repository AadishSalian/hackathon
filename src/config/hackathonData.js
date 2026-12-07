/**
 * ==============================================================================
 * VICE CITY HACKATHON // CONFIGURATION & CONTENT DATA
 * ==============================================================================
 * EDIT THIS FILE to customize your hackathon name, dates, tracks, prizes,
 * schedule, sponsors, FAQs, and registration links.
 *
 * All placeholders are clearly indicated with bracket comments:
 * [HACKATHON NAME], [CITY NAME], [EVENT DATE], etc.
 * ==============================================================================
 */

export const HACKATHON_CONFIG = {
  // [HACKATHON NAME] - Primary Title
  name: "VICE HACKS 2026",
  tagline: "CODE THE CITY. OWN THE NIGHT.",
  edition: "EDITION VI // 48-HOUR INFILTRATION",

  // [CITY NAME] - Setting & Lore
  cityName: "VICE CITY",
  district: "OCEAN DRIVE // NEON DISTRICT",

  // [EVENT DATE] - Format: YYYY-MM-DDTHH:mm:ss (Local Time)
  eventDate: "2026-11-20T18:00:00",
  displayDate: "NOVEMBER 20 - 22, 2026",

  // [REGISTRATION URL] - Target link for the main CTA button
  registrationUrl: "/register",

  // [RESOURCES] - Add file paths (e.g. "/docs/brochure.pdf") or URLs when provided
  resources: {
    brochureUrl: "",
    pptTemplateUrl: "",
  },

  // Mission Brief / About section content
  about: {
    title: "THE HEIST",
    headline: "THE ULTIMATE TECH INFILTRATION",
    missionCode: "OPERATION: NEON OVERLOAD",
    story: "Vice City's underground digital cartel is opening its vaults. For 48 continuous hours, 500 elite hackers, designers, and systems architects will assemble under the neon palms to execute the biggest digital heist of the decade. Bring your crew, crack high-stakes bounties, exploit emerging protocols, and leave with the bag.",
    stats: [
      { label: "CREW MEMBERS", value: "500+" },
      { label: "HOURS ON CLOCK", value: "48 HRS" },
      { label: "TOTAL BOUNTY", value: "$75,000" },
      { label: "ACCEPTED HACKS", value: "100+" }
    ]
  },

  // [TRACK 1], [TRACK 2], [TRACK 3], [TRACK 4]
  // 3D holographic cards and track details
  tracks: [
    {
      id: "ai-syndicate",
      tag: "TRACK 01",
      title: "AI & AUTONOMOUS AGENTS",
      shortTitle: "AI AGENTS",
      icon: "Cpu",
      color: "#FF2E93", // Neon Pink
      description: "Deploy autonomous agent swarms, multimodal synthetic intelligence, and zero-shot reasoning models that outsmart legacy surveillance.",
      bounty: "$25,000",
      skills: ["LLMs", "Multi-Agent Systems", "Voice AI", "Vision"]
    },
    {
      id: "cyber-heist",
      tag: "TRACK 02",
      title: "WEB3 & DECENTRALIZED PROTOCOLS",
      shortTitle: "CYBER VAULT",
      icon: "ShieldAlert",
      color: "#1FE5D4", // Neon Teal
      description: "Build unhackable cryptographic rails, zero-knowledge smart vaults, privacy proofs, and decentralized liquidity engines.",
      bounty: "$20,000",
      skills: ["ZK Proofs", "Smart Contracts", "DeFi", "Wallets"]
    },
    {
      id: "neon-spatial",
      tag: "TRACK 03",
      title: "SPATIAL COMPUTING & 3D WORLDS",
      shortTitle: "SPATIAL 3D",
      icon: "Globe",
      color: "#FF8A3D", // Neon Orange
      description: "Craft immersive WebGL/WebGPU universes, VR/AR tactical HUDs, real-time physics simulations, and generative 3D environments.",
      bounty: "$15,000",
      skills: ["Three.js", "WebGPU", "Spatial Audio", "XR"]
    },
    {
      id: "hardware-underground",
      tag: "TRACK 04",
      title: "HARDWARE & CYBER-PHYSICAL",
      shortTitle: "HARDWARE",
      icon: "Zap",
      color: "#7B2FF7", // Neon Purple
      description: "Wire custom IoT surveillance decks, drone telemetry systems, edge microcontrollers, and retrofitted tactical hardware.",
      bounty: "$15,000",
      skills: ["Embedded C++", "ESP32", "Sensors", "Robotics"]
    }
  ],

  // [DAY/TIME + EVENT] - Mission Log & Schedule Checkpoints
  schedule: [
    {
      checkpoint: "CP-01",
      day: "FRIDAY // DAY 1",
      time: "17:00 EST",
      title: "THE BRIEFING & CREW FORMATION",
      description: "Check-in at the safehouse, badge allocation, team matchmaking, and opening keynote."
    },
    {
      checkpoint: "CP-02",
      day: "FRIDAY // DAY 1",
      time: "19:00 EST",
      title: "HACKING COMMENCES: BREACH THE GATE",
      description: "Clock starts ticking. Dinner served, cloud credits unlocked, API keys distributed."
    },
    {
      checkpoint: "CP-03",
      day: "SATURDAY // DAY 2",
      time: "10:00 EST",
      title: "MIDNIGHT SNACKS & SPONSOR WORKSHOPS",
      description: "Deep dive workshops with sponsor engineers, technical office hours, mentor triage."
    },
    {
      checkpoint: "CP-04",
      day: "SATURDAY // DAY 2",
      time: "20:00 EST",
      title: "THE PACING TEST: ALPHA DEMOS",
      description: "Voluntary mentor test-runs, midnight arcade tournament, and energy drink drop."
    },
    {
      checkpoint: "CP-05",
      day: "SUNDAY // DAY 3",
      time: "12:00 EST",
      title: "CODE FREEZE & VAULT LOCKDOWN",
      description: "GitHub commits locked, Devpost submissions closed. No exceptions."
    },
    {
      checkpoint: "CP-06",
      day: "SUNDAY // DAY 3",
      time: "14:30 EST",
      title: "THE GRAND SHOWCASE & SCOREBOARD",
      description: "Top 8 finalists pitch live on the main stage. Winner payout & afterparty."
    }
  ],

  // [1ST], [2ND], [3RD] - Prize Tiers ("THE SCORE")
  prizes: {
    grandTotal: "$75,000",
    tiers: [
      {
        place: "1ST PLACE",
        title: "THE MASTERMIND // GRAND PRIZE",
        amount: "$30,000",
        numericAmount: 30000,
        color: "#FFE600", // Gold / Yellow
        perks: [
          "Direct VC seed meeting intro",
          "Custom engraved Vice City trophies",
          "Fast-track accelerator interview",
          "Exclusive Syndicate swag bag & hardware"
        ]
      },
      {
        place: "2ND PLACE",
        title: "THE WHEELMAN // RUNNER UP",
        amount: "$15,000",
        numericAmount: 15000,
        color: "#1FE5D4", // Teal
        perks: [
          "Cloud credits ($10k value)",
          "Hardware lab kit bundle",
          "Runner-up neon trophies",
          "Direct sponsor recruiter chats"
        ]
      },
      {
        place: "3RD PLACE",
        title: "THE SPECIALIST // BRONZE",
        amount: "$8,000",
        numericAmount: 8000,
        color: "#FF8A3D", // Orange
        perks: [
          "Cloud credits ($5k value)",
          "Vice City hardware bundle",
          "Bronze medallion set",
          "Full feature on official channels"
        ]
      }
    ],
    bounties: [
      { title: "BEST AI AGENT HACK", amount: "$5,000" },
      { title: "MOST CREATIVE 3D/SHADERS", amount: "$5,000" },
      { title: "BEST CYBERSECURITY PROTOCOL", amount: "$5,000" },
      { title: "PEOPLE'S CHOICE AWARD", amount: "$4,000" },
      { title: "BEST HARDWARE PROTOTYPE", amount: "$3,000" }
    ]
  },

  // [SPONSORS] - "THE CREW"
  // You can customize sponsor tiers and logos here
  sponsors: [
    {
      tier: "TITLE SYNDICATE",
      members: [
        { name: "APEX MATRIX", role: "Primary Cloud Partner", tag: "HOST", color: "#FF2E93" },
        { name: "NEON VENTURES", role: "Venture Fund & Seed Partner", tag: "SEED", color: "#1FE5D4" }
      ]
    },
    {
      tier: "TECHNICAL BACKERS",
      members: [
        { name: "TENSOR CORE", role: "AI Compute Infrastructure", tag: "COMPUTE", color: "#FF8A3D" },
        { name: "ETHER VAULT", role: "Smart Contract Oracle", tag: "WEB3", color: "#7B2FF7" },
        { name: "CYBER DYNAMICS", role: "Autonomous Systems", tag: "ROBOTICS", color: "#FFE600" },
        { name: "QUANTUM SHIFT", role: "Developer Cloud", tag: "INFRA", color: "#1FE5D4" }
      ]
    }
  ],

  // [FAQ] - "INTEL" (In-game smartphone messages)
  faqs: [
    {
      sender: "THE CONTACT",
      avatar: "🕵️‍♂️",
      question: "WHO IS ELIGIBLE TO JOIN THE CREW?",
      answer: "Any developer, designer, student, hacker, or creative thinker from anywhere in the world! Whether you're a seasoned operative or this is your first mission, all skill levels are welcomed."
    },
    {
      sender: "THE WHEELMAN",
      avatar: "🏎️",
      question: "DO I NEED A CREW BEFORE REGISTERING?",
      answer: "Negative! You can register solo or as a squad (up to 4 operatives). We host a dedicated crew matchmaking session right after the opening briefing to help solo agents find the perfect team."
    },
    {
      sender: "QUARTERMASTER",
      avatar: "💻",
      question: "WHAT GEAR DO I NEED TO BRING?",
      answer: "Bring your laptop, charger, toiletries, sleeping bag (if staying on-site), and government-issued ID. We supply high-speed optical Wi-Fi, power strips, 24/7 food & drinks, and tactical hardware equipment."
    },
    {
      sender: "CHIEF OF POLICE",
      avatar: "🚨",
      question: "DOES IT COST ANYTHING TO ATTEND?",
      answer: "Zero dollars. Admission, food, drinks, compute credits, hardware kits, and hackathon swag are 100% free thanks to our sponsors."
    },
    {
      sender: "THE BROKER",
      avatar: "💼",
      question: "WHO OWNS THE INTELLECTUAL PROPERTY?",
      answer: "You and your crew retain 100% ownership of everything you build during the 48 hours. What you forge in Vice City belongs entirely to you."
    }
  ],

  // Navigation map & checkpoints
  sections: [
    { id: "hero", label: "START", number: "01" },
    { id: "about", label: "HEIST", number: "02" },
    { id: "tracks", label: "TRACKS", number: "03" },
    { id: "timeline", label: "LOG", number: "04" },
    { id: "prizes", label: "SCORE", number: "05" },
    { id: "sponsors", label: "CREW", number: "06" },
    { id: "faq", label: "INTEL", number: "07" },
    { id: "register", label: "JOIN", number: "08" }
  ]
};
