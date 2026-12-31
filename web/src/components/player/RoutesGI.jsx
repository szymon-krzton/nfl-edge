import Plain from "../common/Plain.jsx";
import Rank from "../common/Rank.jsx";
import GiMeta from "./GiMeta.jsx";
import { pc1 } from "../../utils/format.js";

export default function RoutesGI({ p, opp, gd, gp }) {
  const d = gd.teams?.[opp]?.rt || {};
  const tot = Object.values(gp.rt).reduce((s, c) => s + c.r, 0);

  const rows = Object.entries(gp.rt)
    .sort((a, b) => b[1].r - a[1].r)
    .map(([k, c]) => {
      const x = d[k];
      return [
        k,
        c.r,
        pc1(c.r / tot * 100),
        c.t,
        c.rec,
        c.yds,
        x?.rank ? <Rank r={x.rank} /> : "–"
      ];
    });

  return (
    <section className="card">
      <h2>Ścieżki zawodnika i obrona {opp} <small>Gridiris, bieżący sezon</small></h2>
      <GiMeta gd={gd} gp={gp} />

      {rows.length
        ? <Plain
            head={["Ścieżka", "trasy", "% tras", "targety", "przyjęcia", "jardy", `ranking obrony ${opp}`]}
            rows={rows}
          />
        : <p className="mu">Brak tras zawodnika w zaimportowanych meczach.</p>
      }

      <p className="mu" style={{ fontSize: 12 }}>
        Trasy to wszystkie ścieżki zawodnika w podaniach (nie tylko targety). Ranking: 1 = najlepsza obrona (najmniej jardów na trasę; min. 15 tras); kolory jak wcześniej.
      </p>
    </section>
  );
}