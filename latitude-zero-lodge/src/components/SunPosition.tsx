import { useEffect, useState } from "react";

const LNG = -78.4558; // lodge longitude
const TZ = "America/Guayaquil"; // Ecuador, UTC-5

// Equation of time (minutes) — standard approximation.
function equationOfTime(date: Date): number {
  const start = Date.UTC(date.getUTCFullYear(), 0, 0);
  const day = Math.floor((date.getTime() - start) / 86400000);
  const B = ((360 / 365) * (day - 81) * Math.PI) / 180;
  return 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);
}

// UTC instant of solar noon at the lodge for the given date's day.
function solarNoonUTC(date: Date): Date {
  const eot = equationOfTime(date);
  const hoursUTC = 12 - LNG / 15 - eot / 60; // longitude east-positive convention
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  d.setUTCMilliseconds(hoursUTC * 3600 * 1000);
  return d;
}

function fmtCountdown(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(h)}h ${pad(m)}m ${pad(sec)}s`;
}

export default function SunPosition() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  if (!now) {
    return <div style={{ minHeight: 260 }} aria-hidden="true" />;
  }

  let noon = solarNoonUTC(now);
  const passed = now.getTime() > noon.getTime();
  const countdownTarget = passed
    ? solarNoonUTC(new Date(now.getTime() + 86400000))
    : noon;
  const untilNoon = countdownTarget.getTime() - now.getTime();

  // At the equator, day length ~12h: sunrise = noon-6h, sunset = noon+6h.
  const sunrise = noon.getTime() - 6 * 3600000;
  const sunset = noon.getTime() + 6 * 3600000;
  const frac = Math.min(1, Math.max(0, (now.getTime() - sunrise) / (sunset - sunrise)));
  const isDay = now.getTime() >= sunrise && now.getTime() <= sunset;

  // Arc geometry
  const W = 320, H = 150, pad = 24;
  const cx = pad + frac * (W - 2 * pad);
  const cy = H - 10 - Math.sin(frac * Math.PI) * (H - 40);

  const lodgeTime = new Intl.DateTimeFormat("en-GB", {
    timeZone: TZ, hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false,
  }).format(now);
  const noonLocal = new Intl.DateTimeFormat("en-GB", {
    timeZone: TZ, hour: "2-digit", minute: "2-digit", hour12: false,
  }).format(noon);

  return (
    <div style={{ background: "#fff", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", padding: "1.4rem 1.5rem", boxShadow: "var(--shadow)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "1rem", flexWrap: "wrap" }}>
        <p className="kicker" style={{ margin: 0 }}>The sun, right now</p>
        <span style={{ fontSize: ".8rem", color: "var(--text-muted)", letterSpacing: ".04em" }}>Lodge time {lodgeTime}</span>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`Sun position over the lodge. ${passed ? "Solar noon has passed today." : `Solar noon in ${fmtCountdown(untilNoon)}.`}`} style={{ display: "block", marginTop: ".4rem" }}>
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#cfe6ec" />
            <stop offset="100%" stopColor="#fbeecf" />
          </linearGradient>
        </defs>
        <path d={`M0 ${H} L0 ${H * 0.5} Q ${W / 2} -30 ${W} ${H * 0.5} L ${W} ${H} Z`} fill="url(#sky)" opacity="0.6" />
        {/* horizon = equator line */}
        <line x1="0" y1={H - 10} x2={W} y2={H - 10} stroke="#EE9B00" strokeWidth="2.5" />
        {/* sun arc guide */}
        <path d={`M ${pad} ${H - 10} Q ${W / 2} ${-(H - 40) * 1.15 + (H - 10)} ${W - pad} ${H - 10}`} fill="none" stroke="#C8D5D0" strokeWidth="1.5" strokeDasharray="4 5" />
        {/* noon marker */}
        <line x1={W / 2} y1={40} x2={W / 2} y2={H - 10} stroke="#C8D5D0" strokeWidth="1" />
        <text x={W / 2} y={32} textAnchor="middle" fontSize="10" fill="#4A6269">solar noon</text>
        {/* sun */}
        {isDay && (
          <g>
            <circle cx={cx} cy={cy} r="13" fill="#EE9B00" opacity="0.25" />
            <circle cx={cx} cy={cy} r="8" fill="#EE9B00" />
          </g>
        )}
        <text x={pad} y={H - 1} textAnchor="start" fontSize="9" fill="#4A6269">sunrise</text>
        <text x={W - pad} y={H - 1} textAnchor="end" fontSize="9" fill="#4A6269">sunset</text>
      </svg>

      <div style={{ textAlign: "center", marginTop: ".6rem" }}>
        <div style={{ fontSize: ".82rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: ".14em" }}>
          {passed ? "Next solar noon in" : "Time until solar noon"}
        </div>
        <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1.9rem", color: "var(--text)", fontVariantNumeric: "tabular-nums" }}>
          {fmtCountdown(untilNoon)}
        </div>
        <div style={{ fontSize: ".82rem", color: "var(--text-muted)" }}>
          Solar noon at zero degrees latitude falls around {noonLocal} lodge time — the moment your certificate is stamped.
        </div>
      </div>
    </div>
  );
}
