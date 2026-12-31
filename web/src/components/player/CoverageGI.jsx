import { useState } from "react";
import Plain from "../common/Plain.jsx";
import GiMeta from "./GiMeta.jsx";
import { pc1 } from "../../utils/format.js";

const gname = k => k === "ZONE" ? "Zone" : k === "MAN" ? "Man" : k;

export default function CoverageGI({ p, opp, gd, gp }) {
  const [mode, setMode] = useState("mz");

  const d = gd.teams?.[opp], use = k => d?.usage?.[k];
  const byUse = ks => [...ks].sort((x, y) => (use(y) ?? -1) - (use(x) ?? -1));
  const top = byUse(["Cover 0", "Cover 1", "Cover 2", "2-Man", "Cover 3", "Cover 4", "Cover 6"]).slice(0, 4);
  const keys = mode === "mz" ? byUse(["ZONE", "MAN"]) : top;

  const rows = keys.map(k => {
    const c = gp.cv[k];
    return c
      ? [gname(k), c.r, c.t, c.rec, c.yds, c.td, pc1(use(k))]
      : [gname(k), ...Array(5).fill("–"), pc1(use(k))];
  });

  return (
    <section className="card">
      <h2>Krycia obrony {opp} i wyniki zawodnika <small>Gridiris, bieżący sezon</small></h2>
      <GiMeta gd={gd} gp={gp} />
      <div className="chips">
        <button className="chip" aria-pressed={mode === "mz"} onClick={() => setMode("mz")}>Man / Zone</button>
        <button className="chip" aria-pressed={mode === "top"} onClick={() => setMode("top")}>Top 4 krycia {opp}</button>
      </div>
      <Plain head={["Krycie", "trasy", "targety", "przyjęcia", "jardy", "TD", `% użycia ${opp}`]} rows={rows} />
      <p className="mu" style={{ fontSize: 12 }}>
        Rodzaj krycia jest szacowany przez Gridiris (est.); część podań jest oznaczona jako niejasna lub niesklasyfikowana i nie wchodzi do powyższych kategorii. Man = Cover 0/1 i 2-Man, Zone = Cover 2/3/4/6.
      </p>
    </section>
  );
}