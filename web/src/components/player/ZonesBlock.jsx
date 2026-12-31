const ZD = {
  behind: "Za linią",
  short: "Krótkie 0–9",
  mid: "Średnie 10–19",
  deep: "Głębokie 20+"
};

const ZS = {
  left: "lewa",
  middle: "środek",
  right: "prawa"
};

const ZORDER = Object.keys(ZD).flatMap(d =>
  ["left", "middle", "right"].map(s => `${d}:${s}`)
);

const ZROWS = [
  ["deep", 150],
  ["mid", 120],
  ["short", 120],
  ["behind", 80]
];

const ZCOLS = [
  ["left", .34],
  ["middle", .32],
  ["right", .34]
];

const zname = z => {
  const [d, s] = z.split(":");
  return `${ZD[d]} · ${ZS[s] || s}`;
};

export default function ZonesBlock({ p, opp, ins, pz }) {
  if (!ins) {
    return (
      <section className="card">
        <h2>Strefy targetów</h2>
        <p className="mu">Brak danych bieżącego sezonu. Uruchom ponownie skrypt danych.</p>
      </section>
    );
  }

  const d = ins.teams?.[opp], bl = d?.blitz, qb = p.pos === "QB", mine = pz?.zones || {};
  const W = 520, H = 520, L = 40, R = 12, T = 10, gap = 6;
  const iw = W - L - R;
  const los = T + ZROWS.slice(0, 3).reduce((s, r) => s + r[1], 0);

  const tot = qb
    ? ZORDER.reduce((s, z) => s + (d?.zones?.[z]?.targets || 0), 0)
    : Object.values(mine).reduce((s, m) => s + m.targets, 0);

  const cells = [];
  let y = T;

  ZROWS.forEach(([dk, h]) => {
    let x = L;

    ZCOLS.forEach(([sk, w]) => {
      const z = `${dk}:${sk}`, cw = iw * w, m = mine[z], x0 = d?.zones?.[z];
      const val = qb ? x0?.targets : m?.targets;

      cells.push({
        z,
        x: x + gap / 2,
        y: y + gap / 2,
        w: cw - gap,
        h: h - gap,
        m,
        x0,
        val: val || 0,
        pct: tot && val ? val / tot * 100 : null
      });

      x += cw;
    });

    y += h;
  });

  const mcol = r =>
    r == null ? null :
    r <= 10 ? "var(--bad)" :
    r <= 22 ? "var(--warn)" :
    "var(--ac)";

  return (
    <section className="card">
      <h2>
        Strefy targetów i obrona {opp}
        <small>sezon {ins.meta.season}, do tygodnia {ins.meta.through_week}</small>
      </h2>

      {bl && (
        <p className="mu" style={{ margin: "0 0 8px" }}>
          Blitz {opp}: {bl.pct}% dropbacków (miejsce {bl.rank} w lidze pod względem częstotliwości blitzu)
        </p>
      )}

      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label="Mapa stref boiska: kolor to ranking obrony, liczba to udział targetów"
        style={{ width: "100%", maxWidth: 560, display: "block", margin: "0 auto" }}
      >
        <rect x="0" y="0" width={W} height={H} rx="14" fill="#0e2a1b" />

        <line x1={L} x2={L} y1={T} y2={H - T} stroke="#fff" strokeOpacity=".25" />
        <line x1={W - R} x2={W - R} y1={T} y2={H - T} stroke="#fff" strokeOpacity=".25" />

        {cells.map(c => {
          const r = c.x0?.rank, col = mcol(r);
          const cx = c.x + c.w / 2, cy = c.y + c.h / 2;

          return (
            <g key={c.z}>
              <title>
                {`${zname(c.z)}: ${c.val} ${qb ? "podań obrony" : "targetów"}${c.x0 ? `, oddane ${c.x0.ypt} jardów/target, EPA ${c.x0.epa}, ranking obrony ${r}` : ", brak danych o obronie (min. 5 targetów)"}`}
              </title>

              <rect
                x={c.x}
                y={c.y}
                width={c.w}
                height={c.h}
                rx="8"
                style={{
                  fill: col
                    ? `color-mix(in srgb, ${col} 58%, #0b1f14)`
                    : "#2b3440"
                }}
                stroke={col || "#475569"}
              />

              <text
                x={cx}
                y={cy + 6}
                textAnchor="middle"
                fontSize="30"
                fontWeight="700"
                fill="#fff"
                style={{ fontFamily: "'Barlow Condensed',sans-serif" }}
              >
                {c.pct == null ? "–" : c.pct < 10 ? `${c.pct.toFixed(1)}%` : `${Math.round(c.pct)}%`}
              </text>

              <text
                x={cx}
                y={cy + 24}
                textAnchor="middle"
                fontSize="12"
                fill="#fff"
                fillOpacity=".75"
              >
                {c.val} {qb ? "podań" : "tg"}
              </text>

              {r != null && (
                <text
                  x={c.x + c.w - 8}
                  y={c.y + 17}
                  textAnchor="end"
                  fontSize="12"
                  fontWeight="700"
                  fill="#fff"
                >
                  #{r}
                </text>
              )}
            </g>
          );
        })}

        <line
          x1={L - 6}
          x2={W - R}
          y1={los}
          y2={los}
          stroke="#7dd3fc"
          strokeWidth="2"
          strokeDasharray="6 4"
        />

        <text
          x={W - R - 6}
          y={los - 5}
          textAnchor="end"
          fontSize="11"
          fill="#7dd3fc"
        >
          linia wznowienia
        </text>

        {[["20", T + ZROWS[0][1]], ["10", T + ZROWS[0][1] + ZROWS[1][1]], ["0", los]].map(([t, yy]) => (
          <text
            key={t}
            x={L - 8}
            y={yy + 4}
            textAnchor="end"
            fontSize="11"
            fill="#fff"
            fillOpacity=".6"
          >
            {t}
          </text>
        ))}
      </svg>

      <div className="chips" style={{ justifyContent: "center", fontSize: 12, marginTop: 10 }}>
        {[
          ["var(--bad)", "zły matchup (obrona w top 10)"],
          ["var(--warn)", "średni (11–22)"],
          ["var(--ac)", "dobry (23–32)"],
          ["#475569", "brak danych (<5 targetów)"]
        ].map(([c, t]) => (
          <span key={t} className="mu">
            <span
              style={{
                display: "inline-block",
                width: 10,
                height: 10,
                borderRadius: 3,
                background: c,
                marginRight: 5
              }}
            />
            {t}
          </span>
        ))}
      </div>

      <p className="mu" style={{ fontSize: 12 }}>
        {qb
          ? `Liczba w środku: odsetek podań przeciwko obronie ${opp} w danej strefie. `
          : "Liczba w środku: odsetek targetów zawodnika w danej strefie. "}
        Kolor i numer #: ranking obrony {opp} w strefie (1 = najlepsza, wg EPA na target).
        Atak w górę; strefa = głębokość podania (air yards) × strona boiska, z play-by-play bieżącego sezonu.
        To przybliżenie ścieżek, a nie ich nazwy.
        {!qb && !tot ? " Zawodnik nie ma jeszcze targetów w bieżącym sezonie." : ""}
      </p>
    </section>
  );
}