export default function Chart({ data, line, empty, onPick }) {
  const n = data.length, W = 720, H = 340, L = 34, R = 64, T = 24, slot = (W - L - R) / Math.max(n, 1), fs = Math.max(7, Math.min(11, slot / 5.6)), fs1 = Math.max(7, Math.min(11, slot / 3.2)), stag = slot < fs * 5.6 + 2, B = stag ? 58 : 44;
  if (!n) return <div className="mu" style={{ aspectRatio: "720 / 340", display: "grid", placeItems: "center", border: "1px dashed var(--ln)", borderRadius: 8 }}>{empty}</div>;
  const base = Math.max(1, ...data.map(d => d.v), line || 0), mx = base * 1.15, iw = W - L - R, bw = Math.min(64, iw / n * .62);
  const y = v => T + (H - T - B) * (1 - v / mx), x = i => L + iw / n * (i + .5);
  return <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="Wykres wyników w kolejnych meczach">
    {[0, .5, 1].map(f => {
      const t = Math.round(base * f * 10) / 10; return <g key={f}><line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke="var(--ln)" />
        <text x={L - 6} y={y(t) + 4} textAnchor="end" fontSize="11" fill="var(--mu)">{t}</text></g>
    })}
    {data.map((d, i) => <g key={i} className={d.gid ? "barhit" : undefined} role={d.gid ? "button" : undefined} tabIndex={d.gid ? 0 : undefined}
      aria-label={d.gid ? `Box score: ${d.l1} ${d.l2}` : undefined} onClick={() => d.gid && onPick && onPick(d)}
      onKeyDown={e => { if (d.gid && onPick && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); onPick(d) } }}>
      <rect className="hit" x={x(i) - slot / 2} y={T} width={slot} height={H - T - B + 36} fill="transparent" />
      <rect x={x(i) - bw / 2} y={y(d.v)} width={bw} height={Math.max(1, H - B - y(d.v))} rx="3" fill={line == null || d.v > line ? "var(--ac)" : "#5b6b7f"} />
      <text x={x(i)} y={y(d.v) - 6} textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--tx)">{d.v}</text>
      <text x={x(i)} y={H - B + 16} textAnchor="middle" fontSize={fs1} fill="var(--mu)">{d.l1}</text>
      <text x={x(i)} y={H - B + 30 + (stag && i % 2 ? 11 : 0)} textAnchor="middle" fontSize={fs} fill="var(--mu)">{d.l2}</text></g>)}
    {line != null && <g><line x1={L} x2={W - R} y1={y(line)} y2={y(line)} stroke="var(--warn)" strokeDasharray="5 4" />
      <text x={W - R + 6} y={y(line) + 4} textAnchor="start" fontSize="11" fill="var(--warn)">linia {line}</text></g>}
  </svg>;
}