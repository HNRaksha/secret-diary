import { useEffect, useRef } from "react";
import { Bold, Italic, Underline, List, ListOrdered, Palette } from "lucide-react";

type Props = { value: string; onChange: (html: string) => void; placeholder?: string };

const COLORS = ["#3b2418", "#a86b48", "#c89060", "#7a9b76", "#9b72cf", "#e88aab"];

export function RichEditor({ value, onChange, placeholder }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (ref.current && ref.current.innerHTML !== value) {
      ref.current.innerHTML = value;
    }
  }, [value]);

  const exec = (cmd: string, arg?: string) => {
    document.execCommand(cmd, false, arg);
    if (ref.current) onChange(ref.current.innerHTML);
  };

  return (
    <div className="flex flex-col gap-2 h-full">
      <div className="flex flex-wrap items-center gap-1 rounded-xl border border-border bg-cream px-2 py-1.5">
        <ToolBtn onClick={() => exec("bold")} label="Bold"><Bold className="h-3.5 w-3.5" /></ToolBtn>
        <ToolBtn onClick={() => exec("italic")} label="Italic"><Italic className="h-3.5 w-3.5" /></ToolBtn>
        <ToolBtn onClick={() => exec("underline")} label="Underline"><Underline className="h-3.5 w-3.5" /></ToolBtn>
        <span className="mx-1 h-4 w-px bg-border" />
        <ToolBtn onClick={() => exec("insertUnorderedList")} label="Bullets"><List className="h-3.5 w-3.5" /></ToolBtn>
        <ToolBtn onClick={() => exec("insertOrderedList")} label="Numbered"><ListOrdered className="h-3.5 w-3.5" /></ToolBtn>
        <span className="mx-1 h-4 w-px bg-border" />
        <Palette className="h-3.5 w-3.5 text-cocoa/70" />
        {COLORS.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => exec("foreColor", c)}
            className="h-4 w-4 rounded-full border border-cocoa/20 transition hover:scale-110"
            style={{ background: c }}
            aria-label={`Color ${c}`}
          />
        ))}
        <span className="mx-1 h-4 w-px bg-border" />
        <select
          onChange={(e) => exec("fontSize", e.target.value)}
          className="rounded-md border border-border bg-paper px-1.5 py-0.5 text-xs text-cocoa-deep"
          defaultValue="3"
          aria-label="Font size"
        >
          <option value="2">S</option>
          <option value="3">M</option>
          <option value="5">L</option>
          <option value="6">XL</option>
        </select>
        <select
          onChange={(e) => exec("fontName", e.target.value)}
          className="rounded-md border border-border bg-paper px-1.5 py-0.5 text-xs text-cocoa-deep"
          defaultValue="Nunito"
          aria-label="Font"
        >
          <option value="Nunito">Nunito</option>
          <option value="Caveat">Handwriting</option>
          <option value="Fredoka">Fredoka</option>
          <option value="Gloria Hallelujah">Gloria</option>
        </select>
      </div>
      <div
        ref={ref}
        contentEditable
        suppressContentEditableWarning
        onInput={() => onChange(ref.current?.innerHTML ?? "")}
        data-placeholder={placeholder ?? "Dear diary..."}
        className="paper-lines flex-1 min-h-[280px] rounded-xl border border-border bg-paper/60 p-4 text-cocoa-deep outline-none focus:ring-2 focus:ring-caramel/40 [font-family:var(--font-hand)] text-xl leading-[32px] empty:before:content-[attr(data-placeholder)] empty:before:text-cocoa/40"
      />
    </div>
  );
}

function ToolBtn({ children, onClick, label }: { children: React.ReactNode; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      aria-label={label}
      className="grid h-7 w-7 place-items-center rounded-md text-cocoa-deep transition hover:bg-caramel/20 active:scale-95"
    >
      {children}
    </button>
  );
}
