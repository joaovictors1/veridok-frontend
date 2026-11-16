import { SIGNATURE_A, SIGNATURE_B, TEXT_LINES } from "../lib/strokes";
import styles from "./hero-plate.module.css";

const LENS = { cx: 272, cy: 352, r: 84, zoom: 2.4 } as const;

function Strokes({ variant }: { variant: "a" | "b" }) {
  const sig = variant === "a" ? SIGNATURE_A : SIGNATURE_B;
  const color = variant === "a" ? "#16224F" : "#1553E8";
  return (
    <g fill="none" stroke={color} strokeLinecap="round" strokeLinejoin="round">
      <path d={sig.main} strokeWidth="3.4" />
      <path d={sig.main} strokeWidth="1.2" transform="translate(1.2 1.6)" opacity=".5" />
      <path d={sig.flourish} strokeWidth="2" />
      <path d={sig.tail} strokeWidth="2.6" />
    </g>
  );
}

/** Decorative document sheet with fictional handwriting, a comparison layer and a magnifier. */
export function HeroPlate() {
  return (
    <svg viewBox="0 0 520 640" className={styles.svg} aria-hidden="true" focusable="false">
      <defs>
        <clipPath id="hero-lens-clip">
          <circle cx={LENS.cx} cy={LENS.cy} r={LENS.r} />
        </clipPath>
        <pattern id="hero-grain" width="6" height="6" patternUnits="userSpaceOnUse">
          <path d="M0 6 6 0" stroke="#16224F" strokeOpacity=".07" strokeWidth=".6" />
        </pattern>
        <filter id="hero-shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="18" stdDeviation="18" floodColor="#000" floodOpacity=".35" />
        </filter>
      </defs>

      {/* Soft halo and registration ring behind the sheet, centred on the lens */}
      <circle cx="240" cy="300" r="290" fill="none" stroke="#9DB5EE" strokeOpacity=".14" />
      <circle cx="240" cy="300" r="238" fill="none" stroke="#9DB5EE" strokeOpacity=".1" strokeDasharray="2 8" />

      {/* Main sheet */}
      <g filter="url(#hero-shadow)">
        <rect x="20" y="20" width="440" height="560" rx="4" fill="#F8F6F0" />
      </g>
      <rect x="20" y="20" width="440" height="560" rx="4" fill="url(#hero-grain)" />

      <text x="60" y="62" className={styles.mono} fill="#5A6478">
        DOCUMENTO ILUSTRATIVO · FOLHA 01
      </text>
      <g transform="translate(20 0)">
        {TEXT_LINES.map(([x, y, w]) => (
          <rect key={y} x={x} y={y + 20} width={w} height="6" rx="3" fill="#CDD3E0" />
        ))}
      </g>
      <path d="M60 430H420" stroke="#16224F" strokeOpacity=".35" strokeWidth="1" />
      <text x="60" y="450" className={styles.mono} fill="#5A6478" fontSize="10">
        ASSINATURA
      </text>

      {/* Handwriting: reference (navy) and comparison (blue) */}
      <g transform="translate(20 240)">
        <Strokes variant="a" />
        <g opacity=".6" transform="translate(4 -3)">
          <Strokes variant="b" />
        </g>
      </g>

      {/* Magnifier */}
      <g className={styles.lens}>
        <circle cx={LENS.cx} cy={LENS.cy} r={LENS.r} fill="#FBFAF6" />
        <g clipPath="url(#hero-lens-clip)">
          <g transform={`translate(${LENS.cx} ${LENS.cy}) scale(${LENS.zoom}) translate(${-LENS.cx} ${-LENS.cy})`}>
            <rect x="0" y="0" width="520" height="640" fill="url(#hero-grain)" />
            <g transform="translate(20 240)">
              <Strokes variant="a" />
              <g opacity=".7" transform="translate(4 -3)">
                <Strokes variant="b" />
              </g>
            </g>
          </g>
        </g>
        <circle cx={LENS.cx} cy={LENS.cy} r={LENS.r} fill="none" stroke="#1553E8" strokeWidth="4" />
        <circle cx={LENS.cx} cy={LENS.cy} r={LENS.r - 6} fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="1" />
        <path d="M331 411 L392 472" stroke="#1553E8" strokeWidth="10" strokeLinecap="round" />
      </g>

      {/* Markers */}
      <g className={styles.markers}>
        <Marker x={148} y={344} labelX={60} labelY={318} text="TRAÇO" delay={0} />
        <Marker x={396} y={338} labelX={344} labelY={306} text="RITMO" delay={1} />
        <Marker x={252} y={434} labelX={140} labelY={500} text="CONTINUIDADE" delay={2} />
      </g>
    </svg>
  );
}

function Marker({
  x,
  y,
  labelX,
  labelY,
  text,
  delay,
}: {
  x: number;
  y: number;
  labelX: number;
  labelY: number;
  text: string;
  delay: number;
}) {
  return (
    <g className={styles.marker} style={{ animationDelay: `${1.1 + delay * 0.18}s` }}>
      <path d={`M${x} ${y} L${labelX + 12} ${labelY + 6}`} stroke="#1553E8" strokeWidth="1" />
      <circle cx={x} cy={y} r="5" fill="#fff" stroke="#1553E8" strokeWidth="1.6" />
      <circle cx={x} cy={y} r="1.8" fill="#1553E8" />
      <rect x={labelX - 4} y={labelY - 12} width={text.length * 7.6 + 14} height="20" rx="2" fill="#fff" stroke="#1553E8" strokeWidth=".8" />
      <text x={labelX + 3} y={labelY + 2} className={styles.mono} fill="#1553E8" fontWeight="500">
        {text}
      </text>
    </g>
  );
}
