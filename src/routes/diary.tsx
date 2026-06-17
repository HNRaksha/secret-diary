import { Link, useNavigate } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Droplet,
  Heart as HeartIcon,
  Home,
  Lock,
  KeyRound,
  Save,
} from "lucide-react";
import { TeddyBear, Heart, Star, Paw } from "@/components/diary/TeddyBear";
import { RichEditor } from "@/components/diary/RichEditor";
import { StickerLayer } from "@/components/diary/StickerLayer";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  getEntry,
  saveEntry,
  shiftDate,
  todayKey,
  prettyDate,
  checkPin,
  setPin,
  hasRecovery,
  getRecoveryQuestion,
  setRecovery,
  type DiaryEntry,
  type Mood,
} from "@/lib/diary-store";

const MOODS: { mood: Mood; emoji: string; label: string }[] = [
  { mood: "happy", emoji: "😊", label: "Happy" },
  { mood: "excited", emoji: "🤩", label: "Excited" },
  { mood: "calm", emoji: "😌", label: "Calm" },
  { mood: "motivated", emoji: "💪", label: "Motivated" },
  { mood: "tired", emoji: "😴", label: "Tired" },
  { mood: "sad", emoji: "🥺", label: "Sad" },
  { mood: "angry", emoji: "😤", label: "Angry" },
];

export default function DiaryPage() {
  const [date, setDate] = useState<string>(todayKey());
  const [entry, setEntry] = useState<DiaryEntry>(() => getEntry(todayKey()));
  const [flipDir, setFlipDir] = useState<1 | -1>(1);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    document.title = "Diary — My Secret Planner";
  }, []);

  // Load entry when date changes
  useEffect(() => {
    setEntry(getEntry(date));
  }, [date]);

  // Debounced autosave
  useEffect(() => {
    const t = setTimeout(() => {
      saveEntry(entry);
      setSaved(true);
      const hide = setTimeout(() => setSaved(false), 1200);
      return () => clearTimeout(hide);
    }, 500);
    return () => clearTimeout(t);
  }, [entry]);

  const go = (delta: number) => {
    setFlipDir(delta > 0 ? 1 : -1);
    setDate((d) => shiftDate(d, delta));
  };

  const previousDate = useMemo(() => shiftDate(date, -1), [date]);
  const previousEntry = useMemo(() => getEntry(previousDate), [previousDate]);

  const upd = (patch: Partial<DiaryEntry>) => setEntry((e) => ({ ...e, ...patch }));

  return (
    <main className="min-h-screen px-3 py-6 md:px-8 md:py-10">
      <TopBar date={date} onJump={(d) => { setFlipDir(d > date ? 1 : -1); setDate(d); }} saved={saved} />

      <div className="mx-auto mt-4 max-w-6xl">
        {/* Book */}
        <div className="relative">
          {/* page-flip nav buttons */}
          <button
            onClick={() => go(-1)}
            aria-label="Previous day"
            className="absolute -left-2 top-1/2 z-30 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full border border-border bg-cream text-cocoa-deep shadow-md transition hover:scale-110 active:scale-95 md:-left-6"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            onClick={() => go(1)}
            aria-label="Next day"
            className="absolute -right-2 top-1/2 z-30 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full border border-border bg-cream text-cocoa-deep shadow-md transition hover:scale-110 active:scale-95 md:-right-6"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          <div
            className="relative overflow-hidden rounded-[28px] p-3 md:p-6"
            style={{
              background: "linear-gradient(180deg, oklch(0.4 0.07 48) 0%, oklch(0.32 0.06 45) 100%)",
              boxShadow: "var(--shadow-book)",
            }}
          >
            {/* book spine center */}
            <div className="pointer-events-none absolute inset-y-6 left-1/2 hidden w-px -translate-x-1/2 bg-cocoa-deep/40 md:block" />

            <div className="grid gap-3 md:grid-cols-2 md:gap-6" style={{ perspective: "1800px" }}>
              {/* LEFT PAGE — Yesterday */}
              <div className="hidden md:block">
                <PreviousPage date={previousDate} entry={previousEntry} />
              </div>

              {/* RIGHT PAGE — Today (animated flip) */}
              <AnimatePresence mode="wait" custom={flipDir}>
                <motion.div
                  key={date}
                  custom={flipDir}
                  initial={{ rotateY: flipDir * 80, opacity: 0 }}
                  animate={{ rotateY: 0, opacity: 1 }}
                  exit={{ rotateY: flipDir * -80, opacity: 0 }}
                  transition={{ duration: 0.5, ease: [0.6, 0.05, 0.3, 1] }}
                  style={{ transformOrigin: flipDir > 0 ? "left center" : "right center", transformStyle: "preserve-3d" }}
                >
                  <TodayPage entry={entry} update={upd} />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

function TopBar({ date, onJump, saved }: { date: string; onJump: (d: string) => void; saved: boolean }) {
  const navigate = useNavigate();
  return (
    <header className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 sm:flex sm:flex-wrap sm:justify-between">
      <div className="flex min-w-0 items-center gap-3">
        <Link
          to="/"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-border bg-cream text-cocoa-deep shadow-sm transition hover:scale-105"
          aria-label="Home"
        >
          <Home className="h-4 w-4" />
        </Link>
        <div className="min-w-0">
          <p className="font-hand truncate text-2xl text-cocoa-deep">My Secret Diary</p>
          <p className="font-display text-xs uppercase tracking-[0.25em] text-cocoa/60">{prettyDate(date)}</p>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <button
          onClick={() => navigate({ to: "/" })}
          className="grid h-9 w-9 place-items-center rounded-full border border-border bg-cream text-cocoa-deep shadow-sm transition hover:scale-105 active:scale-95"
          aria-label="Lock diary"
          title="Lock diary"
        >
          <Lock className="h-4 w-4" />
        </button>
        <ChangePinButton />
        <AnimatePresence>
          {saved && (
            <motion.span
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="font-hand flex items-center gap-1 rounded-full bg-cream px-3 py-1 text-sm text-cocoa-deep shadow-sm"
            >
              <Save className="h-3 w-3" /> saved ♡
            </motion.span>
          )}
        </AnimatePresence>
        <label className="flex items-center gap-2 rounded-full border border-border bg-cream px-3 py-1.5 text-sm text-cocoa-deep shadow-sm">
          <CalendarIcon className="h-4 w-4" />
          <input
            type="date"
            value={date}
            onChange={(e) => onJump(e.target.value)}
            className="bg-transparent text-sm font-medium text-cocoa-deep outline-none"
          />
        </label>
      </div>
    </header>
  );
}

// ===================== CHANGE PIN =====================

function ChangePinButton() {
  const [open, setOpen] = useState(false);
  const [currentPin, setCurrentPin] = useState("");
  const [newPin, setNewPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const resetFields = () => {
    setCurrentPin("");
    setNewPin("");
    setConfirmPin("");
    setQuestion(getRecoveryQuestion() ?? "");
    setAnswer("");
    setError("");
    setSuccess("");
  };

  const onOpenChange = (next: boolean) => {
    setOpen(next);
    if (next) resetFields();
  };

  const onlyDigits = (v: string) => v.replace(/\D/g, "").slice(0, 4);

  const submit = () => {
    setError("");
    setSuccess("");

    if (!checkPin(currentPin)) {
      setError("Your current PIN doesn't match.");
      return;
    }
    if (newPin.length !== 4 || confirmPin.length !== 4) {
      setError("New PIN must be 4 digits.");
      return;
    }
    if (newPin !== confirmPin) {
      setError("New PINs don't match.");
      return;
    }

    setPin(newPin);
    if (question.trim() && answer.trim()) {
      setRecovery(question, answer);
    }
    setSuccess("PIN updated! ♡");
    setCurrentPin("");
    setNewPin("");
    setConfirmPin("");
    setAnswer("");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <button
        onClick={() => onOpenChange(true)}
        className="grid h-9 w-9 place-items-center rounded-full border border-border bg-cream text-cocoa-deep shadow-sm transition hover:scale-105 active:scale-95"
        aria-label="Change PIN"
        title="Change PIN"
      >
        <KeyRound className="h-4 w-4" />
      </button>
      <DialogContent className="font-hand max-w-sm rounded-2xl border-cocoa/15 bg-cream text-cocoa-deep">
        <DialogHeader>
          <DialogTitle className="font-display text-cocoa-deep">Change your PIN</DialogTitle>
          <DialogDescription className="font-hand text-cocoa/60">
            Enter your current PIN, then choose a new 4-digit PIN. You can also set or update
            your recovery question.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-3">
          <div>
            <label className="mb-1 block text-sm text-cocoa-deep">Current PIN</label>
            <Input
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={currentPin}
              onChange={(e) => setCurrentPin(onlyDigits(e.target.value))}
              placeholder="••••"
              className="rounded-xl border-cocoa/15 bg-cream/90 text-cocoa-deep placeholder:text-cocoa/40"
            />
          </div>
          <div className="flex gap-3">
            <div className="flex-1">
              <label className="mb-1 block text-sm text-cocoa-deep">New PIN</label>
              <Input
                type="password"
                inputMode="numeric"
                maxLength={4}
                value={newPin}
                onChange={(e) => setNewPin(onlyDigits(e.target.value))}
                placeholder="••••"
                className="rounded-xl border-cocoa/15 bg-cream/90 text-cocoa-deep placeholder:text-cocoa/40"
              />
            </div>
            <div className="flex-1">
              <label className="mb-1 block text-sm text-cocoa-deep">Confirm new PIN</label>
              <Input
                type="password"
                inputMode="numeric"
                maxLength={4}
                value={confirmPin}
                onChange={(e) => setConfirmPin(onlyDigits(e.target.value))}
                placeholder="••••"
                className="rounded-xl border-cocoa/15 bg-cream/90 text-cocoa-deep placeholder:text-cocoa/40"
              />
            </div>
          </div>

          <div className="mt-1 border-t border-cocoa/10 pt-3">
            <p className="mb-2 text-sm text-cocoa/70">
              Recovery question (used for "Forgot PIN" on the lock screen)
            </p>
            <div className="flex flex-col gap-2">
              <Input
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="e.g. What's my pet's name?"
                className="rounded-xl border-cocoa/15 bg-cream/90 text-cocoa-deep placeholder:text-cocoa/40"
              />
              <Input
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder={hasRecovery() ? "New answer (leave blank to keep current)" : "Your answer"}
                className="rounded-xl border-cocoa/15 bg-cream/90 text-cocoa-deep placeholder:text-cocoa/40"
              />
            </div>
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}
          {success && <p className="text-sm text-cocoa-deep">{success}</p>}
        </div>

        <DialogFooter>
          <Button
            onClick={submit}
            className="font-hand w-full rounded-xl bg-blush text-cream hover:bg-blush/90"
          >
            Save changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}


function TodayPage({ entry, update }: { entry: DiaryEntry; update: (p: Partial<DiaryEntry>) => void }) {
  return (
    <div
      className="paper-card relative min-h-[760px] overflow-hidden p-5 md:p-7"
      style={{ background: "var(--gradient-page)" }}
    >
      {/* Header banner */}
      <div className="relative mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <TeddyBear size={56} variant="cup" />
          <div>
            <h1 className="font-display text-3xl font-bold text-cocoa-deep">DAY PLANNER</h1>
            <p className="font-hand text-base text-cocoa/70">Plan your day · be kind to yourself</p>
          </div>
        </div>
        <YouCanDoIt />
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <Panel title="Today's Focus" cols={2}>
          <textarea
            value={entry.title}
            onChange={(e) => update({ title: e.target.value })}
            placeholder="What matters most today?"
            rows={2}
            className="font-hand w-full resize-none bg-transparent text-xl text-cocoa-deep outline-none placeholder:text-cocoa/40"
          />
          <Heart size={14} color="#a86b48" className="absolute right-3 bottom-3" />
        </Panel>

        <Panel title="Schedule">
          <div className="max-h-[260px] overflow-y-auto pr-1">
            {entry.schedule.map((s, i) => (
              <div key={s.hour} className="flex items-center gap-2 border-b border-cocoa/10 py-1.5">
                <span className="font-display w-12 shrink-0 text-xs font-semibold text-caramel">{s.hour}</span>
                <input
                  value={s.text}
                  onChange={(e) => {
                    const next = [...entry.schedule];
                    next[i] = { ...s, text: e.target.value };
                    update({ schedule: next });
                  }}
                  className="font-hand w-full bg-transparent text-base text-cocoa-deep outline-none placeholder:text-cocoa/30"
                  placeholder="…"
                />
              </div>
            ))}
          </div>
        </Panel>

        <Panel title="Top Priorities">
          {entry.priorities.map((p, i) => (
            <div key={p.id} className="mb-1.5 flex items-center gap-2">
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-caramel text-xs font-bold text-cream">
                {i + 1}
              </span>
              <input
                value={p.text}
                onChange={(e) => {
                  const next = [...entry.priorities];
                  next[i] = { ...p, text: e.target.value };
                  update({ priorities: next });
                }}
                placeholder="priority…"
                className="font-hand w-full bg-transparent text-lg text-cocoa-deep outline-none placeholder:text-cocoa/30"
              />
            </div>
          ))}
        </Panel>

        <Panel title="Water Tracker">
          <div className="flex flex-wrap items-center justify-center gap-2 py-2">
            {Array.from({ length: 8 }).map((_, i) => {
              const filled = i < entry.water;
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => update({ water: filled ? i : i + 1 })}
                  aria-label={`Cup ${i + 1}`}
                  className="transition active:scale-90"
                >
                  <Droplet
                    className={`h-6 w-6 transition ${filled ? "fill-caramel text-caramel" : "text-cocoa/30"}`}
                  />
                </button>
              );
            })}
          </div>
          <p className="font-hand text-center text-sm text-cocoa/70">
            {entry.water} / 8 cups · you got this!
          </p>
        </Panel>

        <Panel title="To Do List" cols={2}>
          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
            {entry.todos.map((t, i) => (
              <label key={t.id} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={t.done}
                  onChange={(e) => {
                    const next = [...entry.todos];
                    next[i] = { ...t, done: e.target.checked };
                    update({ todos: next });
                  }}
                  className="h-4 w-4 shrink-0 accent-caramel"
                />
                <input
                  value={t.text}
                  onChange={(e) => {
                    const next = [...entry.todos];
                    next[i] = { ...t, text: e.target.value };
                    update({ todos: next });
                  }}
                  placeholder="task…"
                  className={`font-hand w-full bg-transparent text-lg outline-none placeholder:text-cocoa/30 ${t.done ? "text-cocoa/40 line-through" : "text-cocoa-deep"}`}
                />
              </label>
            ))}
          </div>
        </Panel>

        <Panel title="Mood" cols={2}>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {MOODS.map((m) => (
              <button
                key={m.mood}
                type="button"
                onClick={() => update({ mood: m.mood })}
                className={`flex flex-col items-center gap-0.5 rounded-2xl border px-3 py-1.5 transition active:scale-95 ${
                  entry.mood === m.mood
                    ? "border-caramel bg-honey/40 shadow-inner"
                    : "border-transparent hover:border-border hover:bg-cream"
                }`}
              >
                <span className="text-xl leading-none">{m.emoji}</span>
                <span className="font-display text-[10px] uppercase tracking-wider text-cocoa/70">{m.label}</span>
              </button>
            ))}
          </div>
        </Panel>

        <Panel title="Today's Entry" cols={2}>
          <RichEditor value={entry.content} onChange={(html) => update({ content: html })} placeholder="Dear diary…" />
        </Panel>

        <Panel title="I am grateful for" cols={2}>
          <textarea
            value={entry.gratitude}
            onChange={(e) => update({ gratitude: e.target.value })}
            rows={2}
            placeholder="small joys…"
            className="font-hand w-full resize-none bg-transparent text-lg text-cocoa-deep outline-none placeholder:text-cocoa/30"
          />
          <HeartIcon className="absolute right-3 bottom-3 h-4 w-4 fill-blush stroke-blush" />
        </Panel>
      </div>

      {/* page corner decor */}
      <Paw size={20} color="#a86b48" className="absolute bottom-3 left-3 opacity-50" />
      <Star size={18} color="#c89060" className="absolute top-3 right-3 opacity-60" />

      {/* sticker layer */}
      <StickerLayer stickers={entry.stickers} onChange={(s) => update({ stickers: s })} />
    </div>
  );
}

function PreviousPage({ date, entry }: { date: string; entry: DiaryEntry }) {
  const has = entry.content || entry.title || entry.todos.some((t) => t.text) || entry.gratitude;
  return (
    <div
      className="paper-card relative min-h-[760px] overflow-hidden p-7 opacity-90"
      style={{ background: "var(--gradient-page)" }}
    >
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="font-display text-xs uppercase tracking-[0.25em] text-cocoa/50">Yesterday</p>
          <p className="font-hand text-2xl text-cocoa-deep">{prettyDate(date)}</p>
        </div>
        <TeddyBear size={44} />
      </div>

      {has ? (
        <div className="space-y-4">
          {entry.title && (
            <div>
              <p className="font-display text-[10px] uppercase tracking-widest text-caramel">Focus</p>
              <p className="font-hand text-lg text-cocoa-deep">{entry.title}</p>
            </div>
          )}
          {entry.mood && (
            <div>
              <p className="font-display text-[10px] uppercase tracking-widest text-caramel">Mood</p>
              <p className="font-hand text-lg text-cocoa-deep">
                {MOODS.find((m) => m.mood === entry.mood)?.emoji} {MOODS.find((m) => m.mood === entry.mood)?.label}
              </p>
            </div>
          )}
          {entry.content && (
            <div>
              <p className="font-display text-[10px] uppercase tracking-widest text-caramel">Diary</p>
              <div
                className="paper-lines font-hand mt-1 max-h-[260px] overflow-hidden rounded-xl border border-border/60 bg-paper/50 p-3 text-base leading-[28px] text-cocoa-deep"
                dangerouslySetInnerHTML={{ __html: entry.content }}
              />
            </div>
          )}
          {entry.todos.filter((t) => t.text).length > 0 && (
            <div>
              <p className="font-display text-[10px] uppercase tracking-widest text-caramel">To do</p>
              <ul className="font-hand space-y-1 text-cocoa-deep">
                {entry.todos.filter((t) => t.text).map((t) => (
                  <li key={t.id} className={t.done ? "line-through opacity-50" : ""}>
                    ◦ {t.text}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {entry.gratitude && (
            <div>
              <p className="font-display text-[10px] uppercase tracking-widest text-caramel">Grateful</p>
              <p className="font-hand text-lg text-cocoa-deep">{entry.gratitude}</p>
            </div>
          )}
        </div>
      ) : (
        <div className="font-hand flex h-[640px] flex-col items-center justify-center gap-3 text-center text-cocoa/50">
          <TeddyBear size={90} />
          <p className="text-xl">no entry yet for yesterday</p>
          <p className="text-sm">your story will appear here ♡</p>
        </div>
      )}

      <Paw size={20} color="#a86b48" className="absolute bottom-3 right-3 opacity-40" />
    </div>
  );
}

// ===================== UI HELPERS =====================

function Panel({ title, children, cols = 1 }: { title: string; children: React.ReactNode; cols?: 1 | 2 }) {
  return (
    <section
      className={`relative rounded-2xl border border-border bg-cream/70 p-3 shadow-sm ${
        cols === 2 ? "md:col-span-2" : ""
      }`}
    >
      <div className="mb-2 -mt-5 flex justify-start">
        <span className="tab-tag text-xs">{title}</span>
      </div>
      {children}
    </section>
  );
}

function YouCanDoIt() {
  return (
    <div className="relative hidden sm:block">
      <div className="rotate-3 rounded-2xl border border-border bg-honey/60 px-3 py-2 shadow-sm">
        <p className="font-hand text-base leading-tight text-cocoa-deep">
          You can <br />
          <span className="font-bold">do it!</span>
        </p>
      </div>
      <Star size={14} color="#c89060" className="absolute -top-2 -right-2" />
    </div>
  );
}
