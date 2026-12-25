import { demo } from "@/lib/data/demo-data";
import type {
  AiAnswer,
  AdminOverview,
  ChatMessage,
  Delivery,
  HomeData,
  LeaderboardEntry,
  Match,
  MatchState,
  Prediction,
  PredictionRecord,
} from "@/lib/types";

/*
 * Data-service boundary.
 *
 * Every screen reads and writes data through this interface only. Today it is backed by the
 * in-repo demonstration data. When the Express/Socket.IO backend is ready, implement
 * `httpDataService` against the same signatures (fetch with NEXT_PUBLIC_API_URL, no secrets in
 * the browser) and switch `dataService` below. No screen code needs to change.
 *
 * Errors: operations reject with an Error whose message is safe to show to the user.
 */
export interface DataService {
  getHome(): Promise<HomeData>;
  getMatch(id: string): Promise<Match | null>;
  /** The match the app features on home, predictions and the admin console. */
  getFeaturedMatchId(): Promise<string>;
  /** All match IDs the app can render (used for static generation). */
  listMatchIds(): Promise<string[]>;
  getMatchState(matchId: string): Promise<MatchState | null>;
  getDeliveries(matchId: string): Promise<Delivery[]>;
  getPredictions(matchId: string): Promise<{ open: Prediction[]; history: PredictionRecord[] }>;
  submitPrediction(predictionId: string, optionId: string): Promise<Prediction>;
  /** Admin/demo control: marks the bowler's run-up for the next over as started, which locks predictions. */
  setNextOverStarted(matchId: string, started: boolean): Promise<MatchState | null>;
  getLeaderboard(): Promise<LeaderboardEntry[]>;
  getChat(matchId: string): Promise<ChatMessage[]>;
  sendChat(matchId: string, text: string): Promise<ChatMessage>;
  askMatchAi(matchId: string, question: string): Promise<AiAnswer>;
  getAdminOverview(): Promise<AdminOverview>;
  signIn(input: { email: string; password: string }): Promise<{ ok: true } | { ok: false; message: string }>;
  signUp(input: { name: string; email: string; password: string }): Promise<{ ok: true } | { ok: false; message: string }>;
}

const latency = (ms = 180) => new Promise<void>((resolve) => setTimeout(resolve, ms));

const LOCKED_NOTE = "Predictions for this over are locked. The bowler has started his run-up.";

function matchStateFor(match: Match): MatchState {
  return {
    matchId: match.id,
    completedOver: match.lastOver ?? null,
    nextOver: match.nextOver ?? null,
    nextOverStarted: demo.state.nextOverStarted,
  };
}

/** Applies the lock rule to a stored prediction: locked once the next over has started. */
function withLockState(prediction: Prediction): Prediction {
  if (!demo.state.nextOverStarted) return { ...prediction };
  return { ...prediction, status: "locked", lockNote: LOCKED_NOTE };
}

const demoDataService: DataService = {
  async getHome() {
    await latency();
    return demo.home();
  },
  async getMatch(id) {
    await latency();
    return demo.matches.find((m) => m.id === id) ?? null;
  },
  async getFeaturedMatchId() {
    await latency(60);
    return demo.home().featured.id;
  },
  async listMatchIds() {
    await latency(60);
    return demo.matches.map((m) => m.id);
  },
  async getMatchState(matchId) {
    await latency(120);
    const match = demo.matches.find((m) => m.id === matchId);
    return match ? matchStateFor(match) : null;
  },
  async getDeliveries(matchId) {
    await latency();
    // Only the featured demo match has a ball-by-ball feed; other matches return an empty feed.
    return matchId === "ind-aus-t20i-3" ? demo.deliveries : [];
  },
  async getPredictions(matchId) {
    await latency(120);
    return {
      open: demo.predictions.filter((p) => p.matchId === matchId).map(withLockState),
      history: demo.predictionHistory,
    };
  },
  async submitPrediction(predictionId, optionId) {
    await latency(300);
    const found = demo.predictions.find((p) => p.id === predictionId);
    if (!found) throw new Error("This prediction is no longer available.");
    if (demo.state.nextOverStarted) throw new Error("Predictions for this over are locked.");
    if (!found.options.some((o) => o.id === optionId)) throw new Error("Choose one of the listed run ranges.");
    found.submittedOptionId = optionId;
    return withLockState(found);
  },
  async setNextOverStarted(matchId, started) {
    await latency(150);
    demo.state.nextOverStarted = started;
    const match = demo.matches.find((m) => m.id === matchId);
    return match ? matchStateFor(match) : null;
  },
  async getLeaderboard() {
    await latency();
    return demo.leaderboard;
  },
  async getChat(matchId) {
    await latency();
    return matchId === "ind-aus-t20i-3" ? demo.chat : [];
  },
  async sendChat(_matchId, text) {
    await latency(150);
    const message: ChatMessage = { id: `c-${demo.chat.length + 1}-${text.length}`, author: "You", initials: "AS", time: "Just now", text, isYou: true };
    demo.chat.push(message);
    return message;
  },
  async askMatchAi(_matchId, question) {
    await latency(700);
    const hit = demo.answers.find((a) => a.match.test(question));
    if (hit) return { ...hit.answer, question };
    return { ...demo.unavailable, question };
  },
  async getAdminOverview() {
    await latency();
    return demo.adminOverview;
  },
  async signIn({ email }) {
    await latency(500);
    // Demo only: nothing is sent anywhere and no credentials are stored.
    if (!email.includes("@")) return { ok: false, message: "Enter a valid email address." };
    return { ok: true };
  },
  async signUp({ email }) {
    await latency(500);
    if (!email.includes("@")) return { ok: false, message: "Enter a valid email address." };
    return { ok: true };
  },
};

export const dataService: DataService = demoDataService;
