import Plain from "../common/Plain.jsx";
import Rank from "../common/Rank.jsx";
import GiMeta from "./GiMeta.jsx";
import { AL } from "../../constants/gridiris.js";
import { pc1 } from "../../utils/format.js";

export default function AlignmentBlock({ p, opp, gd, gp }) {
  if (!gd || !gp) return <section className="card"><h2>Alignment</h2><p className="mu">Brak danych Gridiris dla tego zawodnika. Zaimportuj mecze skryptem ingest/gridiris_import.py, zacommituj pliki z ingest/gridiris i uruchom odświeżenie danych.</p></section>;

  const d = gd.teams?.[opp]?.al || {}, tot = gp.snaps || 0, tt = Object.values(gp.al).reduce((s, c) => s + c.t, 0);
  const rows = AL.filter(([k]) => gp.al[k]).map(([k, n]) => {
    const c = gp.al[k], x = d[k];
    return [
      n,
      <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
        <span className="bar"><i style={{ width: `${c.n / tot * 100}%` }} /></span>
        {pc1(c.n / tot * 100)}
      </span>,
      c.r, c.t, tt ? pc1(c.t / tt * 100) : "–", c.yds,
      c.na ? (c.sa / c.na).toFixed(1) : "–",
      x?.rank ? <Rank r={x.rank} /> : "–"
    ];
  });

  const side = ["left", "right"].filter(k => gp.side[k]).map(k => {
    const c = gp.side[k];
    return [k === "left" ? "Lewa" : "Prawa", pc1(c.n / tot * 100), c.r, c.t, c.yds];
  });

  return (
    <section className="card">
      <h2>Alignment i strony boiska <small>ustawienie przed snapem w podaniach</small></h2>
      <GiMeta gd={gd} gp={gp} />
      <p className="mu" style={{ margin: "0 0 8px" }}>
        Udział w trasach: <b style={{ color: "var(--tx)" }}>{gp.tp ? pc1(gp.routes / gp.tp * 100) : "–"}</b> podań drużyny ({gp.routes} tras w {gp.tp} podaniach).
      </p>
      <Plain
        head={["Ustawienie", "% snapów", "trasy", "targety", "% targetów", "jardy", "śr. separacja", `ranking obrony ${opp}`]}
        rows={rows}
      />
      <h3>Strona boiska</h3>
      <Plain head={["Strona", "% snapów", "trasy", "targety", "jardy"]} rows={side} />
      <p className="mu" style={{ fontSize: 12 }}>
        Ranking: 1 = najlepsza obrona (najmniej oddanych jardów na trasę, min. 15 tras, liczony gdy próbkę ma co najmniej 8 obron); kolory jak przy ścieżkach. Tight oznacza ustawienie w linii (inline), także dla zawodników innych pozycji.
      </p>
    </section>
  );
}