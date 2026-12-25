/* Domain types shared by the UI and the data service. Keep this file free of runtime code. */

export type TeamCode = "IND" | "AUS" | "ENG" | "NZ" | "SA" | "PAK";

export type BallOutcome = "0" | "1" | "2" | "3" | "4" | "6" | "W" | "WD" | "NB";

export type MatchStatus = "live" | "upcoming" | "completed";

export interface TeamInnings {
  team: TeamCode;
  teamName: string;
  score: string; // e.g. "211/6"
  overs: string; // e.g. "20.0"
}

export interface Batter {
  name: string;
  runs: number;
  balls: number;
  notOut: boolean;
  dismissal?: string;
}

export interface Bowler {
  name: string;
  overs: string;
  maidens: number;
  runs: number;
  wickets: number;
}

export interface FallOfWicket {
  wicket: number;
  score: number;
  batter: string;
  over: string;
}

export interface OverSummary {
  over: number;
  bowler: string;
  runs: number;
  wickets: number;
}

export interface NextOver {
  over: number;
  bowler: string;
}

/** Match state used by prediction windows: the last completed over and the upcoming over. */
export interface MatchState {
  matchId: string;
  completedOver: OverSummary | null;
  nextOver: NextOver | null;
  nextOverStarted: boolean;
}

export interface Match {
  id: string;
  series: string;
  /** Shorter series label used on list cards, e.g. "3rd T20I · MCG". Falls back to `series`. */
  cardSeries?: string;
  venue: string;
  title: string;
  status: MatchStatus;
  statusLabel: string;
  innings: TeamInnings[];
  battingTeam: TeamCode;
  summary: string;
  target: number | null;
  currentRunRate: number;
  requiredRunRate: number | null;
  winProbability: Partial<Record<TeamCode, number>> | null;
  fanCount: number;
  recentBalls: BallOutcome[];
  scorecard: {
    batters: Batter[];
    bowlers: Bowler[];
    fallOfWickets: FallOfWicket[];
    partnership: { runs: number; balls: number; between: [string, string] } | null;
  };
  squads: { team: TeamCode; teamName: string; players: string[] }[];
  stats: { label: string; value: string }[];
  lastOver?: OverSummary | null;
  nextOver?: NextOver | null;
}

export interface Delivery {
  id: string;
  over: string; // e.g. "18.4"
  bowler: string;
  batter: string;
  outcome: BallOutcome;
  outcomeLabel: string;
  text: string;
  isNewest?: boolean;
  summary?: { title: string; detail: string };
}

export interface Prediction {
  id: string;
  matchId: string;
  overLabel: string; // e.g. "Over 19"
  question: string;
  options: { id: string; label: string }[];
  status: "open" | "locked" | "settled";
  lockNote: string;
  submittedOptionId?: string;
  correctOptionId?: string;
}

export interface PredictionRecord {
  id: string;
  match: string;
  over: string;
  call: string;
  result: "correct" | "wrong" | "pending";
  points: number;
}

export interface LeaderboardEntry {
  rank: number;
  name: string;
  handle: string;
  initials: string;
  accuracy: number; // 0-100
  points: number;
  isYou?: boolean;
}

export interface ChatMessage {
  id: string;
  author: string;
  initials: string;
  time: string;
  text: string;
  isYou?: boolean;
}

export interface AiCitation {
  over: string;
  text: string;
}

export interface AiAnswer {
  question: string;
  answer: string;
  available: boolean;
  citations: AiCitation[];
}

export interface HomeData {
  featured: Match;
  liveMatches: Match[];
  upcoming: { id: string; series: string; title: string; startsIn: string; isMatchable: boolean }[];
  popular: { id: string; title: string; detail: string; href: string }[];
}

export interface AdminOverview {
  kpis: { label: string; value: string; detail: string }[];
  events: { id: string; title: string; detail: string; time: string; tone: "live" | "neutral" | "warning" }[];
  controls: { id: string; title: string; detail: string }[];
}
