import { useEffect, useState } from "react";

/** Ecuador is UTC-5 year-round (no DST). Daylight on the equator runs ~06:00–18:00, solar noon ~12:00. */
function ecuadorNow(): { h: number; m: number; totalMin: number } {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Guayaquil", hour: "2-digit", minute: "2-digit", hour12: false,
  }).formatToParts(new Date());
  const h = Number(parts.find((p) => p.type === "hour")?.value ?? "0") % 24;
  const m = Number(parts.find((p) => p.type === "minute")?.value ?? "0");
  return { h, m, totalMin: h * 60 + m };
}

const SUNRISE = 6 * 60;
const NOON = 12 * 60;
const SUNSET = 18 * 60;

export default function SunPosition() {
  const [now, setNow] = useState<{ h: number; m: number; totalMin: number } | null>(null);

  useEffect(() => {
    const tick = () => setNow(ecuadorNow());
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, []);

  // Arc geometry
  const W = 320, H = 150, pad = 20;
  const cx = W / 2, baseY = H - pad, rx = W / 2 - pad, ry = H - pad * 2;

  const frac = now ? Math.min(1, Math.max(0, (now.totalMin - SUNRISE) / (SUNSET - SUNRISE))) : 0.5;
  const daytime = now ? now.totalMin >= SUNRISE && now.totalMin <= SUNSET : true;
  const angle = Math.PI * (1 - frac); // 180deg (left/sunrise) -> 0deg (right/sunset)
  const sunX = cx - rx * Math.cos(angle);
  const sunY = baseY - ry * Math.sin(angle);

  let countdown = "—";
  let label = "until solar noon";
  if (now) {
    let diff = NOON - now.totalMin;
    if (diff <= 0) { diff += 24 * 60; label = "until tomorrow's solar noon"; }
    if (Math.abs(NOON - now.totalMin) <= 1) { countdown = "It's solar noon"; label = "step onto the line"; }
    else {
      const hh = Math.floor(diff / 60), mm = diff % 60;
      countdown = `${hh}h ${String(mm).padStart(2, "0")}m`;
    }
  }

  return (
    <div className="sun-widget" aria-live="polite">
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="auto" role="img"
        aria-label={`Sun position on the equator. ${countdown} ${label}.`}>
        <defs>
          <linearGradient id="sunsky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(238,155,0,0.28)" />
            <stop offset="100%" stopColor="rgba(238,155,0,0)" />
          </linearGradient>
        </defs>
        {/* arc path */}
        <path d={`M ${pad} ${baseY} A ${rx} ${ry} 0 0 1 ${W - pad} ${baseY}`}
          fill="none" stroke="rgba(253,248,239,0.35)" strokeWidth="1.5" strokeDasharray="3 5" />
        {/* horizon */}
        <line x1="0" y1={baseY} x2={W} y2={baseY} stroke="rgba(253,248,239,0.4)" strokeWidth="1.5" />
        {/* noon marker */}
        <line x1={cx} y1={baseY} x2={cx} y2={baseY - ry - 6} stroke="var(--color-accent)" strokeWidth="1.5" opacity="0.7" />
        <text x={cx} y={baseY - ry - 12} textAnchor="middle" fontSize="10" fill="rgba(253,248,239,0.8)">noon</text>
        {/* sun */}
        <circle cx={sunX} cy={daytime ? sunY : baseY + 8} r="9"
          fill={daytime ? "#EE9B00" : "rgba(253,248,239,0.4)"}
          stroke="rgba(255,255,255,0.6)" strokeWidth="1.5">
        </circle>
        {daytime && <circle cx={sunX} cy={sunY} r="16" fill="url(#sunsky)" />}
        <text x={pad} y={baseY + 14} fontSize="9" fill="rgba(253,248,239,0.6)">6am</text>
        <text x={W - pad} y={baseY + 14} textAnchor="end" fontSize="9" fill="rgba(253,248,239,0.6)">6pm</text>
      </svg>
      <div className="sun-widget__readout">
        <span className="sun-widget__count">{countdown}</span>
        <span className="sun-widget__label">{label}</span>
      </div>
      <style>{`
        .sun-widget { display: flex; flex-direction: column; gap: 0.5rem; }
        .sun-widget__readout { display: flex; flex-direction: column; line-height: 1.15; }
        .sun-widget__count { font-family: var(--font-display); font-weight: 700; font-size: 1.5rem; color: var(--color-on-dark); }
        .sun-widget__label { font-size: 0.78rem; letter-spacing: 0.08em; text-transform: uppercase; color: rgba(253,248,239,0.7); }
      `}</style>
    </div>
  );
}
