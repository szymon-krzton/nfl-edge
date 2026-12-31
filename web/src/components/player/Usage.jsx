
import { useState } from "react";
import Plain from "../common/Plain.jsx";
import Badge from "../common/Badge.jsx";
import { D } from "../../utils/date.js";

export default function Usage({ usage, teams, depth, pick }) {
  const [tab, setTab] = useState("rec"),
    [win, setWin] = useState(0);

  const i = tab === "rec" ? 0 : 1;

  const lab = (t, x) => {
    const l = depth[t]?.[x.pos] || [],
      k = l.findIndex(y => y.player_id === x.player_id);

    return k >= 0
      ? { r: `${x.pos}${k + 1}`, s: l[k].status, inj: l[k].injury }
      : { r: x.pos, s: "", inj: "" };
  };

  if (!usage) return null;

  return (
    <section className="card">
      <h2>
        Usage zawodników {teams.join(" / ")}
        <small>bieżący sezon</small>
      </h2>

      <div className="chips">
        {[["rec", "Receiving"], ["rush", "Rushing"]].map(([k, n]) => (
          <button
            key={k}
            className="tab"
            aria-pressed={tab === k}
            onClick={() => setTab(k)}
          >
            {n}
          </button>
        ))}

        <span style={{ width: 10 }} />

        {[[0, "Sezon"], [5, "L5"], [3, "L3"], [1, "L1"]].map(([k, n]) => (
          <button
            key={n}
            className="chip"
            aria-pressed={win === k}
            onClick={() => setWin(k)}
          >
            {n}
          </button>
        ))}
      </div>

      <div className="grid">
        {teams.map(t => {
          const u = usage[t];
          if (!u) return null;

          const ws = win ? u.weeks.slice(-win) : u.weeks;

          const all = u.players
            .filter(x => tab === "rec" ? x.pos !== "QB" : true)
            .map(x => ({
              ...x,
              v: ws.reduce((s, w) => s + (x.g[w]?.[i] || 0), 0)
            }))
            .filter(x => x.v > 0)
            .sort((a, b) => b.v - a.v);

          const tot = all.reduce((s, x) => s + x.v, 0);

          const rows = all.slice(0, 12).map(x => {
            const l = lab(t, x);

            return [
              <button
                className="link"
                onClick={() => pick(x, t, l)}
              >
                {x.name}
              </button>,
              <span className="mu">
                {l.r}
                <Badge s={l.s} inj={l.inj} />
              </span>,
              x.v,
              <span style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8
              }}>
                <span className="bar">
                  <i style={{ width: `${x.v / all[0].v * 100}%` }} />
                </span>
                {(x.v / tot * 100).toFixed(1)}%
              </span>,
              (x.v / ws.length).toFixed(1)
            ];
          });

          return (
            <div key={t}>
              <h3>
                {t}
                <span className="mu" style={{
                  fontWeight: 400,
                  fontSize: 13
                }}>
                  ({ws.length} {ws.length === 1 ? "mecz" : "meczów"}:{" "}
                  {D(u.dates?.[ws[0]]) || `T${ws[0]}`}
                  {ws.length > 1
                    ? `–${D(u.dates?.[ws[ws.length - 1]]) || `T${ws[ws.length - 1]}`}`
                    : ""}
                  )
                </span>
              </h3>

              <Plain
                head={[
                  "Zawodnik",
                  "Poz.",
                  tab === "rec" ? "Targety" : "Carries",
                  tab === "rec" ? "% targetów" : "% carries",
                  "na mecz"
                ]}
                rows={rows}
              />
            </div>
          );
        })}
      </div>

      <p className="mu" style={{ fontSize: 12 }}>
        Okno L liczone w ostatnich meczach drużyny; „na mecz" to średnia na mecz drużyny w oknie.
      </p>
    </section>
  );
}
