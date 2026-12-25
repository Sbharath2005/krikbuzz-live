/*
 * DEMONSTRATION DATA ONLY.
 * This is hand-written sample content modelled on the Figma designs. It is not a live cricket feed,
 * and scores, players and results must not be presented as real-world results.
 */
import type {
  AdminOverview,
  AiAnswer,
  ChatMessage,
  Delivery,
  HomeData,
  LeaderboardEntry,
  Match,
  Prediction,
  PredictionRecord,
} from "@/lib/types";

const indAus: Match = {
  id: "ind-aus-t20i-3",
  series: "ICC T20 Champions Series · Melbourne",
  cardSeries: "3rd T20I · MCG",
  venue: "Melbourne Cricket Ground",
  title: "India vs Australia",
  status: "live",
  statusLabel: "Live · 2nd innings",
  innings: [
    { team: "AUS", teamName: "Australia", score: "211/6", overs: "20.0" },
    { team: "IND", teamName: "India", score: "194/4", overs: "18.0" },
  ],
  battingTeam: "IND",
  summary: "India need 18 runs from 12 balls. Virat Kohli is 78* off 44 and Starc bowls Over 19.",
  target: 212,
  currentRunRate: 10.78,
  requiredRunRate: 9.0,
  winProbability: { IND: 64, AUS: 36 },
  fanCount: 14820,
  recentBalls: ["0", "6", "W", "2", "0", "0"],
  lastOver: { over: 18, bowler: "Hazlewood", runs: 9, wickets: 1 },
  nextOver: { over: 19, bowler: "M. Starc" },
  scorecard: {
    batters: [
      { name: "Gill", runs: 9, balls: 7, notOut: false, dismissal: "c Head b Hazlewood" },
      { name: "Iyer", runs: 33, balls: 19, notOut: false, dismissal: "st Carey b Zampa" },
      { name: "Dube", runs: 19, balls: 11, notOut: false, dismissal: "c Green b Cummins" },
      { name: "A. Yadav", runs: 31, balls: 14, notOut: false, dismissal: "b Hazlewood" },
      { name: "Kohli", runs: 78, balls: 44, notOut: true },
      { name: "H. Pandya", runs: 24, balls: 17, notOut: true },
    ],
    bowlers: [
      { name: "Cummins", overs: "4.0", maidens: 0, runs: 40, wickets: 1 },
      { name: "Zampa", overs: "4.0", maidens: 0, runs: 30, wickets: 1 },
      { name: "Hazlewood", overs: "4.0", maidens: 0, runs: 44, wickets: 2 },
      { name: "M. Starc", overs: "3.0", maidens: 0, runs: 38, wickets: 0 },
      { name: "Maxwell", overs: "3.0", maidens: 0, runs: 42, wickets: 0 },
    ],
    fallOfWickets: [
      { wicket: 1, score: 9, batter: "Gill", over: "1.5" },
      { wicket: 2, score: 52, batter: "Iyer", over: "8.1" },
      { wicket: 3, score: 120, batter: "Dube", over: "13.3" },
      { wicket: 4, score: 192, batter: "A. Yadav", over: "18.3" },
    ],
    partnership: { runs: 2, balls: 3, between: ["Kohli", "Pandya"] },
  },
  squads: [
    { team: "IND", teamName: "India", players: ["Gill", "Iyer", "Dube", "A. Yadav", "Kohli", "H. Pandya", "Bumrah", "Sundar"] },
    { team: "AUS", teamName: "Australia", players: ["Head", "Carey", "Green", "Maxwell", "Hazlewood", "Cummins", "Zampa", "M. Starc"] },
  ],
  stats: [
    { label: "Current run rate", value: "10.78" },
    { label: "Required run rate", value: "9.00" },
    { label: "Balls remaining", value: "12" },
    { label: "Wickets in hand", value: "6" },
  ],
};

const engNz: Match = {
  id: "eng-nz-2nd-odi",
  series: "ODI Series · Lord's",
  cardSeries: "2nd ODI · Lord's",
  venue: "Lord's, London",
  title: "England vs New Zealand",
  status: "live",
  statusLabel: "Live · 1st innings",
  innings: [
    { team: "ENG", teamName: "England", score: "286/5", overs: "43.2" },
    { team: "NZ", teamName: "New Zealand", score: "0/0", overs: "" },
  ],
  battingTeam: "ENG",
  summary: "Root 112* (98) · CRR 6.60",
  target: null,
  currentRunRate: 6.6,
  requiredRunRate: null,
  winProbability: null,
  fanCount: 6410,
  recentBalls: ["2", "1", "4", "0", "1", "6"],
  scorecard: {
    batters: [
      { name: "Root", runs: 112, balls: 98, notOut: true },
      { name: "Stokes", runs: 48, balls: 33, notOut: false, dismissal: "c Latham b Boult" },
    ],
    bowlers: [{ name: "Boult", overs: "8.0", maidens: 0, runs: 59, wickets: 1 }],
    fallOfWickets: [{ wicket: 1, score: 96, batter: "Stokes", over: "18.3" }],
    partnership: { runs: 88, balls: 71, between: ["Root", "Buttler"] },
  },
  squads: [{ team: "ENG", teamName: "England", players: ["Root", "Stokes", "Buttler", "Brook"] }],
  stats: [{ label: "Run rate", value: "6.60" }],
};

const saPak: Match = {
  id: "sa-pak-1st-test",
  series: "1st Test · Cape Town",
  venue: "Newlands, Cape Town",
  title: "South Africa vs Pakistan",
  status: "live",
  statusLabel: "Live · Day 3",
  innings: [
    { team: "SA", teamName: "South Africa", score: "342 & 118/2", overs: "" },
    { team: "PAK", teamName: "Pakistan", score: "298", overs: "" },
  ],
  battingTeam: "SA",
  summary: "Day 3 · South Africa lead by 162 runs.",
  target: null,
  currentRunRate: 3.1,
  requiredRunRate: null,
  winProbability: null,
  fanCount: 4190,
  recentBalls: ["0", "0", "1", "0", "W", "4"],
  scorecard: {
    batters: [{ name: "Markram", runs: 52, balls: 81, notOut: true }],
    bowlers: [{ name: "Shaheen", overs: "12.0", maidens: 2, runs: 41, wickets: 1 }],
    fallOfWickets: [],
    partnership: null,
  },
  squads: [{ team: "SA", teamName: "South Africa", players: ["Markram", "Rabada", "Bavuma"] }],
  stats: [{ label: "Lead", value: "162 runs" }],
};

const matches: Match[] = [indAus, engNz, saPak];

const deliveries: Delivery[] = [
  { id: "d-18-6", over: "18.6", bowler: "Hazlewood", batter: "Kohli", outcome: "0", outcomeLabel: "Dot", text: "Pushed to cover and worked back to the bowler; Over 18 is complete.", isNewest: true },
  { id: "d-18-5", over: "18.5", bowler: "Hazlewood", batter: "Kohli", outcome: "0", outcomeLabel: "Dot", text: "Full and straight, defended firmly to mid-off." },
  { id: "d-18-4", over: "18.4", bowler: "Hazlewood", batter: "Kohli", outcome: "2", outcomeLabel: "2 runs", text: "Whipped crisply through deep mid-wicket; Kohli pushes hard for the second to keep strike." },
  { id: "d-18-3", over: "18.3", bowler: "Hazlewood", batter: "A. Yadav", outcome: "W", outcomeLabel: "Wicket", text: "Full and swinging, the edge carries to first slip. Yadav departs for 31 (14)." },
  { id: "d-18-2", over: "18.2", bowler: "Hazlewood", batter: "A. Yadav", outcome: "6", outcomeLabel: "Six", text: "Picked up cleanly off the pads and launched 92 metres into the second tier over fine leg." },
  { id: "d-18-w", over: "18.1 (wd)", bowler: "Hazlewood", batter: "A. Yadav", outcome: "WD", outcomeLabel: "Wide", text: "Strays down the leg side chasing the swing; umpire signals wide. Extra run, not a legal ball." },
  { id: "d-18-1", over: "18.1", bowler: "Hazlewood", batter: "A. Yadav", outcome: "0", outcomeLabel: "Dot", text: "Full and straight, defended back to the bowler." },
  { id: "s-18", over: "18", bowler: "", batter: "", outcome: "0", outcomeLabel: "Over", text: "", summary: { title: "End of over 18", detail: "9 runs · 1 wicket · Hazlewood" } },
  { id: "d-17-6", over: "17.6", bowler: "Zampa", batter: "Kohli", outcome: "4", outcomeLabel: "Four", text: "Thread-the-needle cover drive races across the lightning MCG outfield to the rope." },
  { id: "d-17-5", over: "17.5", bowler: "Zampa", batter: "Pandya", outcome: "1", outcomeLabel: "1 run", text: "Nudged into the leg side; quick single keeps the required rate in check." },
  { id: "d-17-4", over: "17.4", bowler: "Zampa", batter: "Kohli", outcome: "0", outcomeLabel: "Dot", text: "Full and straight, defended back to the bowler." },
];

const predictions: Prediction[] = [
  {
    id: "pred-over-19",
    matchId: "ind-aus-t20i-3",
    overLabel: "Over 19",
    question: "Predict runs in Over 19",
    options: [
      { id: "0-7", label: "0–7 runs" },
      { id: "8-10", label: "8–10 runs" },
      { id: "11+", label: "11+ runs" },
    ],
    status: "open",
    lockNote: "Select one range before Starc begins his run-up for Over 19. Correct calls earn +100 points.",
    submittedOptionId: "11+",
  },
];

const predictionHistory: PredictionRecord[] = [
  { id: "h1", match: "IND vs AUS · 3rd T20I", over: "Over 14", call: "8–10 runs", result: "correct", points: 100 },
  { id: "h2", match: "IND vs AUS · 3rd T20I", over: "Over 12", call: "0–7 runs", result: "wrong", points: 0 },
  { id: "h3", match: "IND vs AUS · 3rd T20I", over: "Over 10", call: "11+ runs", result: "correct", points: 100 },
  { id: "h4", match: "ENG vs NZ · 2nd ODI", over: "Over 41", call: "11+ runs", result: "pending", points: 0 },
];

const leaderboard: LeaderboardEntry[] = [
  { rank: 1, name: "Meera Nair", handle: "@meera.cricket", initials: "MN", accuracy: 71, points: 2840 },
  { rank: 2, name: "Rahul Menon", handle: "@rahul_m", initials: "RM", accuracy: 68, points: 2610 },
  { rank: 3, name: "Sana Whitfield", handle: "@sana.w", initials: "SW", accuracy: 66, points: 2475 },
  { rank: 4, name: "Dev Patel", handle: "@devp", initials: "DP", accuracy: 63, points: 2210 },
  { rank: 13, name: "Ritika Sen", handle: "@ritika.s", initials: "RS", accuracy: 59, points: 1765 },
  { rank: 14, name: "Aarav S.", handle: "@aarav", initials: "AS", accuracy: 58, points: 1740, isYou: true },
  { rank: 15, name: "Kiran Rao", handle: "@kiran_r", initials: "KR", accuracy: 57, points: 1698 },
];

const chat: ChatMessage[] = [
  { id: "c1", author: "Rahul M.", initials: "RM", time: "2m", text: "Kohli pacing this chase to perfection! 18 off 12 is very doable." },
  { id: "c2", author: "Sana W.", initials: "SW", time: "1m", text: "Huge wicket from Hazlewood on 18.3! Starc is up next for Over 19, so every ball matters." },
  { id: "c3", author: "You", initials: "AS", time: "Just now", text: "Called 11+ runs for Over 19. Let's go Pandya!", isYou: true },
];

const answers: Array<{ match: RegExp; answer: AiAnswer }> = [
  {
    match: /kohli/i,
    answer: {
      question: "How is Kohli batting?",
      available: true,
      answer:
        "Virat Kohli is 78* off 44 balls, the highest score of the chase. His most recent scoring shot was a two off Hazlewood's 18.4 delivery, which kept the strike.",
      citations: [{ over: "18.4", text: "Hazlewood to Kohli, 2 runs" }],
    },
  },
  {
    match: /need|win|chase|required/i,
    answer: {
      question: "What do India need now?",
      available: true,
      answer: "India need 18 runs from 12 balls, with 6 wickets in hand. The required rate is 9.00 against a current rate of 10.78.",
      citations: [{ over: "18.6", text: "India 194/4 after 18 complete overs" }],
    },
  },
  {
    match: /bowl|starc|left/i,
    answer: {
      question: "Which bowler is left?",
      available: true,
      answer:
        "Starc is due to bowl Over 19 and has bowled 3.0 overs for 38 runs. Cummins, Zampa and Hazlewood have completed their four-over spells. Maxwell has one over left.",
      citations: [{ over: "18.3", text: "Hazlewood took the wicket of Yadav" }],
    },
  },
];

const unavailable: AiAnswer = {
  question: "",
  available: false,
  answer:
    "I don't have weather or ground-condition data for this match, so I can't say whether rain will affect the finish. What I can confirm from the scorecard: India need 18 runs from 12 balls.",
  citations: [],
};

const adminOverview: AdminOverview = {
  kpis: [
    { label: "Demo match status", value: "IND 194/4", detail: "2nd innings · Over 19 next" },
    { label: "Last completed over", value: "Over 18", detail: "9 runs · 1 wicket · Hazlewood" },
    { label: "Connected fans", value: "14,820", detail: "+412 in last 5 min" },
    { label: "AI latency", value: "184 ms", detail: "99.98% uptime" },
  ],
  events: [
    { id: "e1", title: "Over 18 complete", detail: "9 runs · 1 wicket · Hazlewood", time: "1 min ago", tone: "neutral" },
    { id: "e2", title: "Wicket · Yadav", detail: "Hazlewood · 18.3 · yorker", time: "2 min ago", tone: "live" },
    { id: "e3", title: "Prediction window opened", detail: "Over 19 · 6,120 entries", time: "4 min ago", tone: "warning" },
  ],
  controls: [
    { id: "sim-start", title: "Start demo feed", detail: "Begins simulated ball-by-ball playback" },
    { id: "sim-pause", title: "Pause demo feed", detail: "Holds playback at the current delivery" },
    { id: "sim-reset", title: "Reset demo match", detail: "Restores the scorecard to the starting state" },
    { id: "chat-review", title: "Review flagged chat", detail: "Open the moderation queue" },
  ],
};

export const demo = {
  /** Demonstration state for the prediction lock. Set when the bowler starts his run-up for the next over. */
  state: { nextOverStarted: false },
  matches,
  deliveries,
  predictions,
  predictionHistory,
  leaderboard,
  chat,
  answers,
  unavailable,
  adminOverview,
  home(): HomeData {
    return {
      featured: indAus,
      liveMatches: [indAus, engNz, saPak],
      upcoming: [
        { id: "mm-vs-ck-m42", series: "Premier T20 League · Match 42", title: "Mumbai Mavericks vs Chennai Kings", startsIn: "Starts in 02h 15m", isMatchable: true },
        { id: "sl-vs-ban-sf2", series: "Asia Trophy · Super Four", title: "Sri Lanka vs Bangladesh", startsIn: "Tomorrow · 14:30 UTC", isMatchable: true },
      ],
      popular: [
        { id: indAus.id, title: "IND vs AUS · 3rd T20I", detail: "14,820 fans in Fan Zone", href: `/matches/${indAus.id}` },
        { id: engNz.id, title: "ENG vs NZ · 2nd ODI", detail: "6,410 fans predicting", href: `/matches/${engNz.id}` },
        { id: saPak.id, title: "SA vs PAK · 1st Test", detail: "4,190 AI queries asked", href: `/matches/${saPak.id}` },
      ],
    };
  },
};
