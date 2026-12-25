export type Media = { src: string; alt: string; w: number; h: number; video?: boolean };
export type Link = { label: string; href: string };
export type Project = {
  slug?: string; // has a page at /projects/<slug>
  title: string;
  kind: string;
  year: string;
  summary: string;
  tech: string[];
  featured?: boolean;
  demo?: "call" | "device" | "lab" | "bottling" | "monitor"; // the interactive part
  play?: Link; // opens a full interactive page
  cover?: Media[];
  links?: Link[];
  lede?: string;
  overview?: { title: string; text: string };
  highlights?: string[];
  metrics?: { value: string; label: string }[];
  steps?: { title: string; text: string; image: Media }[];
  notes?: { title: string; items: string[] };
  gallery?: Media[];
};

const asl = (file: string, alt: string, w: number, h: number, video = false): Media => ({
  src: `/projects/asl-translator/${file}`, alt, w, h, video,
});
const carcare = (file: string, alt: string, w: number, h: number): Media => ({
  src: `/projects/carcare/screens/${file}`, alt, w, h,
});
const PAGES = "https://nahian-sajid.github.io/nahian-sajid";

export const projects: Project[] = [
  {
    slug: "hiantra-receptionist",
    title: "Hiantra Receptionist",
    kind: "AI voice and chat",
    year: "2026",
    featured: true,
    demo: "call",
    summary: "An AI receptionist for local businesses. It answers when they can't, takes the message and tells the owner right away.",
    tech: ["Node.js", "Express", "WebSockets", "Claude API", "Raspberry Pi"],
    cover: [{ src: "/projects/hiantra/receptionist.webp", alt: "Hiantra Receptionist demo page with a sample call for a hair salon", w: 1264, h: 790 }],
    links: [
      { label: "Hear a sample call", href: "https://nahian-sajid.github.io/hiantra-site/demo/" },
      { label: "Hiantra website", href: "https://nahian-sajid.github.io/hiantra-site/" },
    ],
    lede: "Small businesses lose customers when nobody picks up. This receptionist answers, sticks to what the business told it, and passes on the message.",
    overview: {
      title: "It would rather take a message than guess.",
      text: "Each business gets its own receptionist with its own knowledge, hours and login. Every reply is checked before it goes out: a price or phone number that isn't in the business's own information is replaced with an offer to have someone confirm it.",
    },
    highlights: [
      "Answers only from each client's own information.",
      "Guards against prompt injection and invented prices.",
      "Hands off to a person, and flags urgent messages straight away.",
      "Tracks what every conversation costs, per client.",
      "Gets attacked and graded by automated tests, and prompt changes are A/B tested.",
    ],
  },
  {
    slug: "hiantra-platform",
    title: "Hiantra Platform",
    kind: "AI operations platform",
    year: "2026",
    featured: true,
    summary: "The system I run my company on: a dashboard, a phone app and a Telegram bot that share one searchable memory, hosted on a Raspberry Pi 5.",
    tech: ["Node.js", "Express", "WebSockets", "Three.js", "Claude API", "Ollama", "PyTorch", "Raspberry Pi"],
    cover: [{ src: "/projects/hiantra/brain.webp", alt: "3D brain view of the notes in the platform, each region a different topic", w: 908, h: 568 }],
    lede: "One place for notes, tasks, invoices and AI agents, running on a computer the size of a playing card.",
    overview: {
      title: "Agents can plan the work. A person approves it.",
      text: "Give it a job and it plans the steps, runs the independent ones at the same time, then stops and shows what it wants to change. Nothing is written or sent until I say yes.",
    },
    highlights: [
      "Search that combines keywords and meaning, reranks the results and cites the note it used.",
      "A test harness that compares keyword, vector and combined search on the same questions.",
      "An AI gateway with retries, fallback models and circuit breakers.",
      "Small open models fine-tuned with QLoRA on synthetic receipts and distilled conversations, served locally to cut API costs.",
    ],
  },
  {
    slug: "vug-social",
    title: "VUG Social",
    kind: "Mobile app and website",
    year: "2025 to now",
    featured: true,
    summary: "An app for sending virtual hugs to friends or strangers, live on the App Store and Google Play. I work on the app and co-built the website.",
    tech: ["React Native", "Expo", "TypeScript", "JavaScript", "Firebase", "Google Cloud", "Astro", "GitHub Actions"],
    cover: [{ src: "/projects/vug-social/website.webp", alt: "VUG Social website with the headline When you can't say it, VUG it", w: 1264, h: 770 }],
    links: [
      { label: "Visit the site", href: "https://givevugs.com" },
      { label: "App Store", href: "https://apps.apple.com/ca/app/vug-social/id1566899770" },
    ],
    lede: "My work at Tekarra: features for the cross-platform app, and a website where you can make a VUG before you download anything.",
    overview: {
      title: "A sticker card packed into a link.",
      text: "The website has a VUG maker. Pick stickers, a background and a message, then save it as a picture or share it. The whole card is stored in the link itself, so there is no account and no server behind it.",
    },
    highlights: [
      "Built user-facing app features end to end in React Native and Expo.",
      "Connected Firebase and Google Cloud for sign-in, live sync and secure storage.",
      "Set the website's playful visual direction.",
      "Built the VUG maker, which saves to PNG and shares by link.",
      "Deployed the site with GitHub Actions.",
    ],
  },
  {
    slug: "portable-english-asl-translator",
    title: "Portable English-ASL Translator",
    kind: "Assistive technology",
    year: "2025 to 2026",
    featured: true,
    demo: "device",
    summary: "A handheld device that translates both ways between English and sign language, with no internet. Our capstone project.",
    tech: ["Python", "Raspberry Pi", "MediaPipe", "VOSK", "TensorFlow"],
    cover: [
      asl("translator-front.jpg", "Front of the handheld translator", 960, 1280),
      asl("translator-open.jpg", "Raspberry Pi and wiring inside the translator", 960, 1280),
    ],
    links: [{ label: "GitHub", href: "https://github.com/nahian-sajid/Two-Way-ASL-Translator" }],
    lede: "A two-way offline translator on a Raspberry Pi 5. It listens to speech and signs it back, or watches signs and writes them out.",
    overview: {
      title: "Built for real-world accessibility and portability.",
      text: "We combined offline speech processing, gesture recognition and embedded hardware in a handheld device. The goal was a system that works without cloud services and still feels responsive and practical to use.",
    },
    metrics: [
      { value: "1 to 3 s", label: "to answer" },
      { value: "2+ hours", label: "on battery" },
      { value: "0", label: "internet needed" },
    ],
    highlights: [
      "Two-way: English to signs, and signs to English.",
      "Runs on a Raspberry Pi 5 in its own portable enclosure.",
      "VOSK for offline speech to text, with local text to speech.",
      "MediaPipe hand landmarks feeding a lightweight sign classifier.",
      "Built around quick replies and battery power.",
    ],
    gallery: [
      asl("translator-demo.mp4", "Demo of the translator in use", 0, 0, true),
      asl("translator-ui-demo.webp", "Translator interface during sign recognition", 990, 704),
      asl("translator-screen.png", "Device screen showing the signing figure", 854, 1267),
      asl("translator-battery.jpg", "Battery and display inside the device", 960, 1280),
      asl("translator-demo-2.mp4", "Second demo of the translator", 0, 0, true),
      asl("translator-team.jpeg", "The team with the finished translator", 1536, 2048),
    ],
  },
  {
    slug: "approximate-radix-4-booth-multiplier",
    title: "Approximate Booth Multiplier",
    kind: "Chip design",
    year: "2025",
    demo: "lab",
    summary: "An 8-bit multiplier for neural networks that gives up a little accuracy to save area and power.",
    tech: ["Verilog", "Quartus Prime", "QuestaSim", "Python"],
    links: [
      { label: "GitHub", href: "https://github.com/nahian-sajid/multiplexerbooth" },
      { label: "Report (PDF)", href: "/projects/booth-multiplier/Approximate-Radix-4-Booth-Multiplier.pdf" },
    ],
    lede: "An 8-bit radix-4 Booth multiplier in Verilog. It approximates the lowest bits of the result, where neural networks barely notice.",
    overview: {
      title: "Neural networks can live with small errors.",
      text: "The five lowest partial product columns are replaced with a fixed 10000 pattern, and the hardware that would have worked them out is gone. The important upper bits stay exact. This was a five-person team project.",
    },
    metrics: [
      { value: "12%", label: "less area" },
      { value: "11%", label: "less power" },
      { value: "95%", label: "accuracy, approximate in the last layer" },
      { value: "84%", label: "accuracy, approximate in every layer" },
    ],
    notes: {
      title: "The trade-off",
      items: [
        "The exact design reached 96 percent accuracy, so using the approximate one in the last layer costs about a point.",
        "Delay went up slightly after synthesis, from 0.81 to 0.87 nanoseconds.",
        "The area and power savings make it a good fit for accelerators with a tight budget.",
      ],
    },
  },
  {
    slug: "carcare-mobile-application",
    title: "CarCare",
    kind: "Mobile app",
    year: "2025",
    summary: "Point your phone at a dashboard light and it explains what's wrong. It also remembers where you parked.",
    tech: ["React Native", "Expo", "Google Cloud", "Jest"],
    cover: [carcare("symbols-flow.png", "Warning light list and details in CarCare", 754, 720)],
    links: [
      { label: "Try it in your browser", href: `${PAGES}/carcare/` },
      { label: "GitHub", href: "https://github.com/nahian-sajid/carcare370" },
      { label: "Presentation (PDF)", href: "/projects/carcare/CarCare-Final-Presentation.pdf" },
    ],
    lede: "A light comes on and you have no idea what it means. CarCare tells you, remembers where you parked and keeps your service records.",
    overview: {
      title: "One app for the stressful parts of owning a car.",
      text: "Drivers shouldn't need five apps to understand a warning light, find their parking spot, keep service records and get help nearby. Our team of five put those in one.",
    },
    steps: [
      { title: "Understand a warning light", text: "Take or upload a photo of a dashboard symbol to see what it means and what to do next.", image: carcare("symbols-flow.png", "Symbol scanning and details screens", 754, 720) },
      { title: "Save your parking spot", text: "Drop your location on the map and come back to it later.", image: carcare("parking-flow.png", "Saved parking spot on a map", 637, 793) },
      { title: "Track service history", text: "Oil changes, repairs and service dates in one place.", image: carcare("service-history.png", "Service history with active records", 505, 773) },
      { title: "Find a mechanic", text: "Search nearby shops by what you need done.", image: carcare("mechanics-flow.png", "Mechanic filters and nearby results", 742, 729) },
    ],
    notes: {
      title: "What was next on our list",
      items: [
        "Smoother transitions and a more polished interface.",
        "Sync service history and accounts through Firebase.",
        "Recognize more symbols from more car makers.",
      ],
    },
  },
  {
    slug: "predictive-analysis-chronic-kidney-disease",
    title: "Kidney Disease Prediction",
    kind: "Machine learning",
    year: "2026",
    summary: "Can a medical model run on a tiny computer? I trained one and compared a PC with a Raspberry Pi.",
    tech: ["Python", "TensorFlow", "Pandas", "Raspberry Pi"],
    cover: [{ src: "/projects/interactive/kidney.webp", alt: "Interactive version of the network, separating two groups of points", w: 1226, h: 682 }],
    links: [
      { label: "Shrink the network yourself", href: `${PAGES}/kidney/` },
      { label: "Report (PDF)", href: "/projects/chronic-kidney-disease/CME465-IEEE-Report.pdf" },
      { label: "Notebook", href: "/projects/chronic-kidney-disease/Predictive-Analysis-Chronic-Kidney-Disease.ipynb" },
    ],
    lede: "Predicting chronic kidney disease from clinical measurements, and asking which models still make sense on a Raspberry Pi.",
    overview: {
      title: "Accuracy is only half the question.",
      text: "I compared logistic regression, a decision tree and a neural network on prediction quality, and also on the time and memory they need. A model that fits on cheap hardware can help places without much equipment.",
    },
    metrics: [
      { value: "400", label: "patient records" },
      { value: "87%", label: "logistic regression accuracy" },
      { value: "0.91", label: "ROC-AUC" },
      { value: "89%", label: "neural network accuracy on the Pi" },
    ],
    highlights: [
      "Filled in missing values, encoded categories and normalized every measurement before training.",
      "The neural network scored 87 percent on a PC and 89 percent on the Pi.",
      "Serum creatinine and blood pressure were among the strongest predictors.",
      "This was a university study, not a medical tool.",
    ],
  },
  {
    title: "Camera That Reports In",
    kind: "Embedded vision",
    year: "2025",
    summary: "A Raspberry Pi 4 camera that sends a short note about what it sees instead of the video.",
    tech: ["Python", "Raspberry Pi", "YOLO", "MQTT"],
    links: [{ label: "Try it", href: `${PAGES}/camera/` }],
  },
  {
    title: "Chip Test Bench",
    kind: "Verification",
    year: "2025",
    summary: "A self-checking test bench that finds faults in a multiplier with random and corner-case inputs.",
    tech: ["SystemVerilog", "QuestaSim", "Bash"],
    links: [{ label: "Try it", href: `${PAGES}/testbench/` }],
  },
  {
    slug: "robotic-bottling-line",
    title: "Robotic Bottling Line",
    kind: "FPGA control",
    year: "2025",
    demo: "bottling",
    summary: "FPGA control for a robotic arm and conveyors, with safety interlocks and a camera that rejects bad bottles.",
    tech: ["SystemVerilog", "OpenCV", "FPGA"],
    lede: "Control logic for a bottling line, written in hardware. It moves, fills, inspects and sorts, and it stops safely when something goes wrong.",
    overview: {
      title: "Stopping is the important part.",
      text: "Anyone can make a machine run. The harder job is making sure it stops for the right reasons and doesn't start again by surprise. Each step is a state, and every state can only move on when its conditions are met.",
    },
    highlights: [
      "State machines run the conveyors and the robotic arm.",
      "Interlocks hold the line whenever a safety condition isn't met.",
      "A watchdog stops everything if a heartbeat goes missing.",
      "A fault register remembers what went wrong until someone resets it.",
      "An edge AI camera check sorts out the bad bottles.",
    ],
  },
  {
    slug: "industrial-asset-monitoring",
    title: "Industrial Asset Monitoring",
    kind: "Digital twin",
    year: "2025",
    demo: "monitor",
    summary: "Streams sensor data from equipment and spots unusual behaviour before something breaks.",
    tech: ["Python", "MQTT", "TensorFlow", "Docker"],
    lede: "A live digital copy of a machine. It learns what normal looks like, then speaks up when the readings stop matching.",
    overview: {
      title: "A fixed limit is too late.",
      text: "Most alarms go off when a reading crosses a line, and by then the damage is often done. Watching for behaviour that's unusual for this particular machine gives you time to plan the repair.",
    },
    highlights: [
      "Sensor readings stream in live over MQTT.",
      "TensorFlow anomaly detection flags readings that don't fit.",
      "The digital twin mirrors the state of the equipment.",
      "Built for predictive maintenance, and packaged with Docker.",
    ],
  },
];

export const bySlug = (slug: string) => projects.find((p) => p.slug === slug);
export const hrefOf = (p: Project) => (p.slug ? `/projects/${p.slug}` : p.links?.[0].href);
