type Props = { size?: number; className?: string; variant?: "wave" | "cup" | "book" | "peek" };

// Cute teddy SVG — variants for different poses
export function TeddyBear({ size = 80, className = "", variant = "wave" }: Props) {
  const fur = "#8b5a3c";
  const furDark = "#6b4129";
  const muzzle = "#e8c9a8";
  const nose = "#3b2418";
  const cheek = "#e8a8a0";

  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={`sticker ${className}`}>
      {/* ears */}
      <circle cx="22" cy="22" r="11" fill={fur} />
      <circle cx="78" cy="22" r="11" fill={fur} />
      <circle cx="22" cy="22" r="6" fill={muzzle} />
      <circle cx="78" cy="22" r="6" fill={muzzle} />
      {/* head */}
      <ellipse cx="50" cy="50" rx="32" ry="30" fill={fur} />
      {/* muzzle */}
      <ellipse cx="50" cy="62" rx="16" ry="12" fill={muzzle} />
      {/* cheeks */}
      <circle cx="28" cy="58" r="5" fill={cheek} opacity="0.7" />
      <circle cx="72" cy="58" r="5" fill={cheek} opacity="0.7" />
      {/* eyes */}
      <ellipse cx="38" cy="46" rx="2.6" ry="3.4" fill={nose} />
      <ellipse cx="62" cy="46" rx="2.6" ry="3.4" fill={nose} />
      <circle cx="38.8" cy="45" r="0.9" fill="#fff" />
      <circle cx="62.8" cy="45" r="0.9" fill="#fff" />
      {/* nose */}
      <ellipse cx="50" cy="58" rx="3" ry="2.2" fill={nose} />
      {/* mouth */}
      <path d="M 46 63 Q 50 67 54 63" stroke={nose} strokeWidth="1.4" fill="none" strokeLinecap="round" />
      {/* outline */}
      <ellipse cx="50" cy="50" rx="32" ry="30" fill="none" stroke={furDark} strokeWidth="1.2" opacity="0.4" />
      {variant === "cup" && (
        <>
          <rect x="62" y="68" width="18" height="16" rx="2" fill="#fff" stroke={furDark} strokeWidth="1.3" />
          <path d="M 80 72 q 5 0 5 5 t -5 5" fill="none" stroke={furDark} strokeWidth="1.3" />
          <path d="M 66 66 q 1 -3 3 -3 m 4 0 q 1 -3 3 -3" stroke={furDark} strokeWidth="1" fill="none" />
        </>
      )}
    </svg>
  );
}

export function Heart({ size = 18, color = "#a86b48", filled = true, className = "" }: { size?: number; color?: string; filled?: boolean; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className}>
      <path
        d="M12 21s-7-4.5-9.5-9A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.5 6c-2.5 4.5-9.5 9-9.5 9z"
        fill={filled ? color : "none"}
        stroke={color}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Star({ size = 18, color = "#c89060", className = "" }: { size?: number; color?: string; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className}>
      <path
        d="M12 3l2.5 5.5L20 9.5l-4 4 1 6L12 17l-5 2.5 1-6-4-4 5.5-1z"
        fill={color}
        stroke={color}
        strokeWidth="1"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Paw({ size = 16, color = "#a86b48", className = "" }: { size?: number; color?: string; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} fill={color}>
      <ellipse cx="6" cy="9" rx="2" ry="2.6" />
      <ellipse cx="12" cy="6" rx="2" ry="2.6" />
      <ellipse cx="18" cy="9" rx="2" ry="2.6" />
      <ellipse cx="9" cy="14" rx="1.6" ry="2" />
      <ellipse cx="15" cy="14" rx="1.6" ry="2" />
      <path d="M12 12c-3 0-5 2.5-5 5 0 2 1.5 3 3 3 .8 0 1.4-.3 2-.8.6.5 1.2.8 2 .8 1.5 0 3-1 3-3 0-2.5-2-5-5-5z" />
    </svg>
  );
}
