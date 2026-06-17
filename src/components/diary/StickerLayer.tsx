import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { TeddyBear, Heart, Star, Paw } from "./TeddyBear";
import type { DiaryEntry } from "@/lib/diary-store";
import { Plus, Trash2 } from "lucide-react";

type Sticker = DiaryEntry["stickers"][number];
type Props = { stickers: Sticker[]; onChange: (s: Sticker[]) => void };

const KINDS: Sticker["kind"][] = ["teddy", "heart", "star", "paw"];

export function StickerLayer({ stickers, onChange }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<string | null>(null);

  const addSticker = (kind: Sticker["kind"]) => {
    onChange([
      ...stickers,
      {
        id: `${kind}-${Date.now()}`,
        kind,
        x: 40 + Math.random() * 20,
        y: 40 + Math.random() * 20,
        rotation: Math.random() * 30 - 15,
        scale: 1,
      },
    ]);
  };

  const update = (id: string, patch: Partial<Sticker>) =>
    onChange(stickers.map((s) => (s.id === id ? { ...s, ...patch } : s)));

  const remove = (id: string) => {
    onChange(stickers.filter((s) => s.id !== id));
    setSelected(null);
  };

  return (
    <div ref={wrap} className="pointer-events-none absolute inset-0 z-20">
      {/* Sticker toolbar (top-right, pointer enabled) */}
      <div className="pointer-events-auto absolute right-3 top-3 flex items-center gap-1 rounded-full border border-border bg-cream/95 px-2 py-1 shadow-md backdrop-blur">
        <Plus className="h-3.5 w-3.5 text-cocoa/60" />
        {KINDS.map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => addSticker(k)}
            className="grid h-7 w-7 place-items-center rounded-full transition hover:bg-caramel/20 active:scale-90"
            aria-label={`Add ${k}`}
          >
            {k === "teddy" && <TeddyBear size={22} />}
            {k === "heart" && <Heart size={16} />}
            {k === "star" && <Star size={16} />}
            {k === "paw" && <Paw size={16} />}
          </button>
        ))}
      </div>

      {stickers.map((s) => (
        <motion.div
          key={s.id}
          drag
          dragMomentum={false}
          dragConstraints={wrap}
          onDragEnd={(_, info) => {
            const rect = wrap.current?.getBoundingClientRect();
            if (!rect) return;
            const nx = ((info.point.x - rect.left) / rect.width) * 100;
            const ny = ((info.point.y - rect.top) / rect.height) * 100;
            update(s.id, { x: Math.max(2, Math.min(96, nx)), y: Math.max(2, Math.min(96, ny)) });
          }}
          onClick={() => setSelected(s.id)}
          style={{
            left: `${s.x}%`,
            top: `${s.y}%`,
            rotate: s.rotation,
            scale: s.scale,
          }}
          className="pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 cursor-grab active:cursor-grabbing"
        >
          {s.kind === "teddy" && <TeddyBear size={56} />}
          {s.kind === "heart" && <Heart size={32} color="#d96a7a" />}
          {s.kind === "star" && <Star size={32} color="#d4a437" />}
          {s.kind === "paw" && <Paw size={28} color="#a86b48" />}

          {selected === s.id && (
            <div className="absolute -bottom-7 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full border border-border bg-cream px-1.5 py-0.5 shadow">
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); update(s.id, { scale: Math.max(0.5, s.scale - 0.15) }); }}
                className="h-5 w-5 rounded-full text-xs text-cocoa-deep hover:bg-caramel/30"
              >−</button>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); update(s.id, { scale: Math.min(2.2, s.scale + 0.15) }); }}
                className="h-5 w-5 rounded-full text-xs text-cocoa-deep hover:bg-caramel/30"
              >+</button>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); update(s.id, { rotation: s.rotation + 15 }); }}
                className="h-5 w-5 rounded-full text-[10px] text-cocoa-deep hover:bg-caramel/30"
              >↻</button>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); remove(s.id); }}
                className="grid h-5 w-5 place-items-center rounded-full text-destructive hover:bg-destructive/15"
              ><Trash2 className="h-3 w-3" /></button>
            </div>
          )}
        </motion.div>
      ))}
    </div>
  );
}
