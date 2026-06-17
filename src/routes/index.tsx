import { useNavigate } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { Lock, Heart as HeartIcon, Delete } from "lucide-react";
import { TeddyBear, Heart, Star, Paw } from "@/components/diary/TeddyBear";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  hasPin,
  checkPin,
  setPin,
  clearPin,
  hasRecovery,
  getRecoveryQuestion,
  setRecovery,
  checkRecoveryAnswer,
} from "@/lib/diary-store";

type Mode = "enter" | "create" | "confirm" | "recovery-setup" | "forgot";

export default function LockedCover() {
  const navigate = useNavigate();
  const [unlocking, setUnlocking] = useState(false);
  const [mode, setMode] = useState<Mode>("enter");
  const [pin, setPinDigits] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [shake, setShake] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  // Forgot-PIN flow state
  const [forgotAnswer, setForgotAnswer] = useState("");

  // Recovery-question setup state (shown right after a new PIN is created)
  const [recoQuestion, setRecoQuestion] = useState("");
  const [recoAnswer, setRecoAnswer] = useState("");

  useEffect(() => {
    document.title = "My Secret Diary Planner — Open your cozy journal";
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setMode(hasPin() ? "enter" : "create");
    }
  }, []);

  const unlock = () => {
    setUnlocking(true);
    setTimeout(() => navigate({ to: "/diary" }), 1100);
  };

  const startCreate = () => {
    setPinDigits("");
    setConfirmPin("");
    setError("");
    setMode("create");
  };

  const onDigit = (d: string) => {
    if (unlocking) return;
    setError("");

    if (mode === "create") {
      if (pin.length < 4) {
        const next = pin + d;
        setPinDigits(next);
        if (next.length === 4) {
          setConfirmPin("");
          setMode("confirm");
        }
      }
      return;
    }

    if (mode === "confirm") {
      if (confirmPin.length < 4) {
        const next = confirmPin + d;
        setConfirmPin(next);
        if (next.length === 4) {
          if (next === pin) {
            setRecoQuestion("");
            setRecoAnswer("");
            setMode("recovery-setup");
          } else {
            setShake(true);
            setError("Oops, PINs don't match! Try again ♡");
            setTimeout(() => setShake(false), 500);
            setPinDigits("");
            setConfirmPin("");
            setMode("create");
          }
        }
      }
      return;
    }

    // mode === "enter"
    if (pin.length < 4) {
      const next = pin + d;
      setPinDigits(next);
      if (next.length === 4) {
        if (checkPin(next)) {
          unlock();
        } else {
          setShake(true);
          setError("Wrong PIN, try again ♡");
          setTimeout(() => {
            setShake(false);
            setPinDigits("");
          }, 500);
        }
      }
    }
  };

  const onBackspace = () => {
    if (unlocking) return;
    setError("");

    if (mode === "confirm") {
      if (confirmPin !== "") {
        setConfirmPin(confirmPin.slice(0, -1));
      } else {
        // go back to the first PIN entry
        setMode("create");
        setPinDigits(pin.slice(0, -1));
      }
      return;
    }

    setPinDigits(pin.slice(0, -1));
  };

  const finishSetup = (withRecovery: boolean) => {
    setPin(pin);
    if (withRecovery && recoQuestion.trim() && recoAnswer.trim()) {
      setRecovery(recoQuestion, recoAnswer);
    }
    unlock();
  };

  const submitForgot = () => {
    if (hasRecovery()) {
      if (checkRecoveryAnswer(forgotAnswer)) {
        clearPin();
        setForgotAnswer("");
        setInfo("PIN reset! Create a new PIN below — your diary entries are safe ♡");
        startCreate();
      } else {
        setShake(true);
        setError("That doesn't match, try again ♡");
        setTimeout(() => setShake(false), 500);
      }
    } else {
      clearPin();
      setForgotAnswer("");
      setInfo("PIN reset! Create a new PIN below — your diary entries are safe ♡");
      startCreate();
    }
  };

  const displayDots = mode === "confirm" ? confirmPin : pin;

  const titleText =
    mode === "create"
      ? "Create a 4-digit PIN"
      : mode === "confirm"
      ? "Confirm your PIN"
      : "Enter your PIN";

  const showKeypad = mode === "enter" || mode === "create" || mode === "confirm";

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
      <FloatingDecor />

      <div className="relative z-10 flex w-full max-w-sm flex-col items-center">
        <h1 className="font-display mb-1 text-center text-sm font-semibold uppercase tracking-[0.3em] text-cocoa/60">
          My Secret
        </h1>
        <p className="font-hand mb-6 text-center text-3xl text-cocoa-deep">Diary &amp; Planner</p>

        <AnimatePresence>
          {!unlocking && (
            <motion.div
              key="book"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ scale: 1.2, rotate: -8, opacity: 0, transition: { duration: 0.8 } }}
              transition={{ type: "spring", stiffness: 90, damping: 14 }}
            >
              <DiaryCover />

              {info && (
                <p className="font-hand mt-3 text-center text-sm text-cocoa-deep">{info}</p>
              )}

              {showKeypad && (
                <div className="mt-5 flex flex-col items-center gap-3">
                  <motion.div
                    animate={shake ? { x: [-8, 8, -6, 6, -4, 4, 0] } : {}}
                    transition={{ duration: 0.4 }}
                    className="flex flex-col items-center gap-2"
                  >
                    <p className="font-hand text-center text-lg text-cocoa-deep">{titleText}</p>

                    {/* PIN dots */}
                    <div className="flex items-center gap-3">
                      {Array.from({ length: 4 }).map((_, i) => {
                        const filled = i < displayDots.length;
                        return (
                          <div
                            key={i}
                            className={`flex items-center justify-center rounded-full transition-all duration-200 ${
                              filled
                                ? "h-4 w-4 bg-blush shadow-sm"
                                : "h-4 w-4 border-2 border-cocoa/30"
                            }`}
                          >
                            {filled && <HeartIcon className="h-2.5 w-2.5 fill-cream stroke-cream" />}
                          </div>
                        );
                      })}
                    </div>
                  </motion.div>

                  {error && (
                    <motion.p
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="font-hand text-center text-sm text-cocoa-deep"
                    >
                      {error}
                    </motion.p>
                  )}

                  {/* Keypad */}
                  <div className="mt-2 grid grid-cols-3 gap-3">
                    {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
                      <button
                        key={d}
                        onClick={() => onDigit(d)}
                        className="grid h-14 w-14 place-items-center rounded-2xl border border-cocoa/10 bg-cream/90 font-display text-xl font-bold text-cocoa-deep shadow-sm transition hover:scale-105 active:scale-95 active:bg-honey/40"
                      >
                        {d}
                      </button>
                    ))}
                    <div className="grid h-14 w-14 place-items-center">
                      <TeddyBear size={28} />
                    </div>
                    <button
                      onClick={() => onDigit("0")}
                      className="grid h-14 w-14 place-items-center rounded-2xl border border-cocoa/10 bg-cream/90 font-display text-xl font-bold text-cocoa-deep shadow-sm transition hover:scale-105 active:scale-95 active:bg-honey/40"
                    >
                      0
                    </button>
                    <button
                      onClick={onBackspace}
                      className="grid h-14 w-14 place-items-center rounded-2xl border border-cocoa/10 bg-cream/90 text-cocoa-deep shadow-sm transition hover:scale-105 active:scale-95 active:bg-honey/40"
                      aria-label="Backspace"
                    >
                      <Delete className="h-5 w-5" />
                    </button>
                  </div>

                  {mode === "create" && (
                    <p className="font-hand mt-1 text-center text-xs text-cocoa/50">
                      tap 4 numbers to set your PIN
                    </p>
                  )}
                  {mode === "confirm" && (
                    <p className="font-hand mt-1 text-center text-xs text-cocoa/50">
                      tap the same 4 numbers again
                    </p>
                  )}

                  {mode === "enter" && (
                    <button
                      onClick={() => {
                        setError("");
                        setInfo("");
                        setForgotAnswer("");
                        setMode("forgot");
                      }}
                      className="font-hand mt-1 text-center text-sm text-cocoa/60 underline-offset-2 hover:underline"
                    >
                      Forgot PIN?
                    </button>
                  )}
                </div>
              )}

              {mode === "recovery-setup" && (
                <div className="mt-5 flex w-full flex-col items-center gap-3 px-2">
                  <p className="font-hand text-center text-lg text-cocoa-deep">
                    Add a recovery question (optional)
                  </p>
                  <p className="font-hand text-center text-xs text-cocoa/60">
                    If you ever forget your PIN, this helps you reset it.
                  </p>
                  <Input
                    value={recoQuestion}
                    onChange={(e) => setRecoQuestion(e.target.value)}
                    placeholder="e.g. What's my pet's name?"
                    className="font-hand rounded-xl border-cocoa/15 bg-cream/90 text-cocoa-deep placeholder:text-cocoa/40"
                  />
                  <Input
                    value={recoAnswer}
                    onChange={(e) => setRecoAnswer(e.target.value)}
                    placeholder="Your answer"
                    className="font-hand rounded-xl border-cocoa/15 bg-cream/90 text-cocoa-deep placeholder:text-cocoa/40"
                  />
                  <div className="mt-1 flex w-full gap-2">
                    <Button
                      variant="outline"
                      onClick={() => finishSetup(false)}
                      className="font-hand flex-1 rounded-xl border-cocoa/20 bg-cream/90 text-cocoa-deep hover:bg-honey/30"
                    >
                      Skip
                    </Button>
                    <Button
                      onClick={() => finishSetup(true)}
                      disabled={!recoQuestion.trim() || !recoAnswer.trim()}
                      className="font-hand flex-1 rounded-xl bg-blush text-cream hover:bg-blush/90"
                    >
                      Save &amp; open
                    </Button>
                  </div>
                </div>
              )}

              {mode === "forgot" && (
                <div className="mt-5 flex w-full flex-col items-center gap-3 px-2">
                  {hasRecovery() ? (
                    <>
                      <p className="font-hand text-center text-lg text-cocoa-deep">
                        {getRecoveryQuestion()}
                      </p>
                      <motion.div
                        animate={shake ? { x: [-8, 8, -6, 6, -4, 4, 0] } : {}}
                        transition={{ duration: 0.4 }}
                        className="w-full"
                      >
                        <Input
                          value={forgotAnswer}
                          onChange={(e) => setForgotAnswer(e.target.value)}
                          placeholder="Your answer"
                          className="font-hand rounded-xl border-cocoa/15 bg-cream/90 text-cocoa-deep placeholder:text-cocoa/40"
                        />
                      </motion.div>
                      {error && (
                        <p className="font-hand text-center text-sm text-cocoa-deep">{error}</p>
                      )}
                      <div className="mt-1 flex w-full gap-2">
                        <Button
                          variant="outline"
                          onClick={() => {
                            setError("");
                            setMode("enter");
                          }}
                          className="font-hand flex-1 rounded-xl border-cocoa/20 bg-cream/90 text-cocoa-deep hover:bg-honey/30"
                        >
                          Cancel
                        </Button>
                        <Button
                          onClick={submitForgot}
                          disabled={!forgotAnswer.trim()}
                          className="font-hand flex-1 rounded-xl bg-blush text-cream hover:bg-blush/90"
                        >
                          Reset PIN
                        </Button>
                      </div>
                    </>
                  ) : (
                    <>
                      <p className="font-hand text-center text-base text-cocoa-deep">
                        No recovery question was set up. You can still reset your PIN — your
                        diary entries won't be affected.
                      </p>
                      <div className="mt-1 flex w-full gap-2">
                        <Button
                          variant="outline"
                          onClick={() => setMode("enter")}
                          className="font-hand flex-1 rounded-xl border-cocoa/20 bg-cream/90 text-cocoa-deep hover:bg-honey/30"
                        >
                          Cancel
                        </Button>
                        <Button
                          onClick={submitForgot}
                          className="font-hand flex-1 rounded-xl bg-blush text-cream hover:bg-blush/90"
                        >
                          Reset PIN
                        </Button>
                      </div>
                    </>
                  )}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {unlocking && (
            <motion.div
              key="opening"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="absolute inset-0 flex items-center justify-center"
            >
              <motion.div
                initial={{ rotateY: 0 }}
                animate={{ rotateY: -160 }}
                transition={{ duration: 1, ease: [0.6, 0.05, 0.3, 1] }}
                style={{ transformOrigin: "left center", transformStyle: "preserve-3d" }}
                className="h-[420px] w-[300px] rounded-r-[14px] rounded-l-md shadow-book"
              >
                <div className="h-full w-full rounded-inherit" style={{ background: "var(--gradient-cover)" }} />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}

function DiaryCover() {
  return (
    <div
      className="relative h-[380px] w-[280px] rounded-[18px] p-5"
      style={{
        background: "var(--gradient-cover)",
        boxShadow: "var(--shadow-book), inset 0 0 0 2px oklch(0.38 0.07 47), inset 14px 0 0 -10px oklch(0.32 0.06 45)",
      }}
    >
      <div className="absolute inset-y-3 left-2 w-2 rounded-full bg-cocoa-deep/40" />
      <div className="flex h-full w-full flex-col items-center justify-between rounded-[10px] border border-cream/30 px-5 py-7 text-cream">
        <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.4em] text-cream/70">
          <Star size={12} color="#f1d9b0" /> private <Star size={12} color="#f1d9b0" />
        </div>

        <div className="flex flex-col items-center gap-3 text-center">
          <p className="font-hand text-2xl text-cream/85">My</p>
          <h2 className="font-display text-4xl font-bold leading-none tracking-tight">SECRET</h2>
          <p className="font-display text-2xl tracking-[0.3em] text-cream/90">DIARY</p>

          <div className="my-3 rounded-full bg-cream/15 p-3 ring-1 ring-cream/30">
            <TeddyBear size={72} />
          </div>

          <p className="font-hand text-lg text-cream/80">Plan your day · be kind to yourself</p>
        </div>

        <div className="flex items-center gap-2 rounded-full bg-cream px-5 py-2.5 font-display text-sm font-semibold text-cocoa-deep shadow-md">
          <Lock className="h-4 w-4" />
          PIN Protected
          <HeartIcon className="h-3.5 w-3.5 fill-blush stroke-blush" />
        </div>
      </div>
    </div>
  );
}

function FloatingDecor() {
  const items = [
    { kind: "teddy", x: "8%", y: "12%", r: -10, s: 1.1 },
    { kind: "heart", x: "85%", y: "18%", r: 12, s: 1.4 },
    { kind: "star", x: "12%", y: "82%", r: 8, s: 1.2 },
    { kind: "paw", x: "88%", y: "78%", r: -6, s: 1.3 },
    { kind: "heart", x: "78%", y: "50%", r: -18, s: 0.9 },
    { kind: "star", x: "5%", y: "48%", r: 0, s: 0.8 },
  ] as const;
  return (
    <div className="pointer-events-none absolute inset-0">
      {items.map((it, i) => (
        <div
          key={i}
          className="float-soft absolute"
          style={{ left: it.x, top: it.y, ["--r" as string]: `${it.r}deg`, transform: `rotate(${it.r}deg) scale(${it.s})`, animationDelay: `${i * 0.4}s` }}
        >
          {it.kind === "teddy" && <TeddyBear size={68} />}
          {it.kind === "heart" && <Heart size={30} color="#d96a7a" />}
          {it.kind === "star" && <Star size={28} color="#d4a437" />}
          {it.kind === "paw" && <Paw size={26} color="#a86b48" />}
        </div>
      ))}
    </div>
  );
}
