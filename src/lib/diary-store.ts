// Local-storage backed diary store. Will swap to Lovable Cloud later.

export type Mood = "happy" | "excited" | "calm" | "sad" | "tired" | "motivated" | "angry";

export type DiaryEntry = {
  date: string; // YYYY-MM-DD
  title: string;
  content: string; // HTML from contentEditable
  mood: Mood | null;
  goals: { id: string; text: string; done: boolean }[];
  priorities: { id: string; text: string; done: boolean }[];
  todos: { id: string; text: string; done: boolean }[];
  water: number; // 0-8
  gratitude: string;
  schedule: { hour: string; text: string }[];
  stickers: { id: string; kind: "teddy" | "heart" | "star" | "paw"; x: number; y: number; rotation: number; scale: number }[];
};

const KEY = "secret-diary-entries-v1";

export function todayKey(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function shiftDate(date: string, days: number): string {
  const [y, m, d] = date.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  return todayKey(dt);
}

export function prettyDate(date: string): string {
  const [y, m, d] = date.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric", year: "numeric" });
}

const HOURS = ["6 AM", "7 AM", "8 AM", "9 AM", "10 AM", "11 AM", "12 PM", "1 PM", "2 PM", "3 PM", "4 PM", "5 PM", "6 PM", "7 PM", "8 PM", "9 PM", "10 PM", "11 PM"];

export function emptyEntry(date: string): DiaryEntry {
  return {
    date,
    title: "",
    content: "",
    mood: null,
    goals: [
      { id: "g1", text: "", done: false },
      { id: "g2", text: "", done: false },
      { id: "g3", text: "", done: false },
    ],
    priorities: [
      { id: "p1", text: "", done: false },
      { id: "p2", text: "", done: false },
      { id: "p3", text: "", done: false },
    ],
    todos: Array.from({ length: 6 }, (_, i) => ({ id: `t${i}`, text: "", done: false })),
    water: 0,
    gratitude: "",
    schedule: HOURS.map((h) => ({ hour: h, text: "" })),
    stickers: [],
  };
}

type Store = Record<string, DiaryEntry>;

function read(): Store {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "{}") as Store;
  } catch {
    return {};
  }
}

function write(s: Store) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(s));
}

export function getEntry(date: string): DiaryEntry {
  const s = read();
  return s[date] ?? emptyEntry(date);
}

export function saveEntry(entry: DiaryEntry) {
  const s = read();
  s[entry.date] = entry;
  write(s);
}

export function listEntries(): DiaryEntry[] {
  return Object.values(read()).sort((a, b) => a.date.localeCompare(b.date));
}

// ---- PIN ----
const PIN_KEY = "secret-diary-pin-v1";
const RECOVERY_KEY = "secret-diary-recovery-v1";

export function hasPin(): boolean {
  if (typeof window === "undefined") return false;
  const p = localStorage.getItem(PIN_KEY);
  return !!p && p.length >= 4;
}

export function checkPin(pin: string): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(PIN_KEY) === pin;
}

export function setPin(pin: string) {
  if (typeof window === "undefined") return;
  localStorage.setItem(PIN_KEY, pin);
}

export function clearPin() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(PIN_KEY);
  localStorage.removeItem(RECOVERY_KEY);
}

// ---- PIN recovery (forgot PIN) ----
type Recovery = { question: string; answer: string };

export function hasRecovery(): boolean {
  if (typeof window === "undefined") return false;
  return !!localStorage.getItem(RECOVERY_KEY);
}

export function getRecoveryQuestion(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(RECOVERY_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Recovery;
    return parsed.question || null;
  } catch {
    return null;
  }
}

export function setRecovery(question: string, answer: string) {
  if (typeof window === "undefined") return;
  if (!question.trim() || !answer.trim()) return;
  const data: Recovery = { question: question.trim(), answer: answer.trim().toLowerCase() };
  localStorage.setItem(RECOVERY_KEY, JSON.stringify(data));
}

export function checkRecoveryAnswer(answer: string): boolean {
  if (typeof window === "undefined") return false;
  try {
    const raw = localStorage.getItem(RECOVERY_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as Recovery;
    return parsed.answer === answer.trim().toLowerCase();
  } catch {
    return false;
  }
}
