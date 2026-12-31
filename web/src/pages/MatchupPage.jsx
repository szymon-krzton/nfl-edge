import { useState } from "react";
import Plain from "../components/common/Plain.jsx";
import Rank from "../components/common/Rank.jsx";
import { AL } from "../constants/gridiris.js";
import { pc1 } from "../utils/format.js";

const tint = r => r == null ? null : `color-mix(in srgb, ${r <= 10 ? "var(--bad)" : r <= 22 ? "var(--warn)" : "var(--ac)"} 38%, var(--card2))`;
const sep = x => x.na ? (x.sa / x.na).toFixed(1) : "–";
const first = n => n.split(" ")[0];

/**
 * Podstrona meczu: dwa boxy z alignmentem obron (gdzie przeciekają) i lista zawodników obu drużyn z odsetkiem
 * snapów w każdym ustawieniu, kolorowanym rankingiem obrony rywala; filtr drużyn, kliknięcie nazwiska otwiera
 * kartę zawodnika.
 */
export default function MatchupPage({ g, gd, gt, gdf, onBack, pick }) {
  const [only, setOnly] = useState("");
  const ts = [g.away_team, g.home_team], opp = t => t === g.away_team ? g.home_team : g.away_team;
  if (!gd) return <><button className="back" onClick={onBack}>← Wróć</button><h1>{g.away_team} @ {g.home_team}</h1><p className="mu">Brak danych Gridiris. Zaimportuj mecze skryptem ingest/gridiris_import.py i uruchom odświeżenie danych.</p></>;
  const ptint = sp => sp == null ? undefined : `color-mix(in srgb, ${sp >= 67 ? "var(--ac)" : sp >= 34 ? "var(--warn)" : "var(--bad)"} 38%, var(--card2))`;
  const box = t => {
    const d = gd.teams?.[t], al = d?.al || {}, tot = Object.values(al).reduce((s, c) => s + c.t, 0);
    const worst = AL.map(([k, n]) => [n, al[k]?.rank]).filter(x => x[1] != null).sort((a, b) => b[1] - a[1])[0];
    return <section className="card" key={t}><h2>Obrona {t} <small>{d ? `${d.pp} podań w próbce` : "brak danych"}</small></h2>
      {worst && <p className="mu" style={{ margin: "0 0 8px" }}>Najsłabiej broni: <b style={{ color: "var(--tx)" }}>{worst[0]}</b> (miejsce {worst[1]} z 32)</p>}
      {d ? <Plain head={["Ustawienie", "trasy", "targety", "% targetów", "przyjęcia", "jardy", "TD", "ranking"]} rows={AL.filter(([k]) => al[k]).map(([k, n]) => {
        const c = al[k];
        return [n, c.r, c.t, tot ? pc1(c.t / tot * 100) : "–", c.rec, c.yds, c.td, c.rank ? <Rank r={c.rank} /> : "–"]
      })} /> : <p className="mu">Obrona nie ma jeszcze zaimportowanych meczów.</p>}</section>
  };
  const defBox = t => {
    const list = (gdf?.[t] || []).filter(x => x.r >= 8).slice(0, 10);
    return <section className="card" key={t}><h2>Obrońcy {t} <small>kogo kryją i ile separacji dają</small></h2>
      {list.length ? <Plain head={["Obrońca", "Poz.", "Trasy", "Najczęściej kryje", "Targety", "% przyjęć", "Jardy", "TD", "Śr. separacja"]} rows={list.map(x => {
        const m = AL.map(([k, n]) => [first(n), x.al[k]?.r || 0]).sort((a, b) => b[1] - a[1])[0];
        return [x.name, x.pos || "–", x.r, `${m[0]} ${pc1(m[1] / x.r * 100)}`, x.t, x.t ? pc1(x.rec / x.t * 100) : "–", x.yds, x.td,
        <span title="średnia separacja krytego odbiorcy w momencie rzutu (jardy); zielony = obrońca zostawia dużo miejsca" style={{ display: "inline-block", minWidth: 44, padding: "2px 8px", borderRadius: 6, background: ptint(x.sp) }}>{sep(x)}</span>]
      })} />
        : <p className="mu">Brak obrońców z próbką (minimum 8 tras) w zaimportowanych meczach.</p>}</section>
  };
  const list = ts.filter(t => !only || t === only).flatMap(t => (gt?.[t] || []).map(x => ({ ...x, team: t })));
  const rows = list.map(x => {
    const od = gd.teams?.[opp(x.team)]?.al || {}, ds = gdf?.[opp(x.team)] || [];
    const main = AL.map(([k, n]) => [k, first(n), x.al[k] ? x.al[k].n / x.n : 0]).sort((a, b) => b[2] - a[2])[0];
    const cands = ds.filter(d => d.al?.[main[0]]?.r >= 3).sort((a, b) => b.al[main[0]].r - a.al[main[0]].r), d = cands[0];
    return [<button className="link" onClick={() => pick({ player_id: x.id, name: x.name, pos: x.pos }, x.team, { s: "", inj: "" })}>{x.name}</button>, x.team, x.pos,
    x.tp ? pc1(x.r / x.tp * 100) : "–", ...AL.map(([k]) => {
      const c = x.al[k], r = od[k]?.rank, share = c ? c.n / x.n * 100 : 0;
      return <span title={c ? `${c.n} snapów, ${c.t} targetów` : "brak"} style={{ display: "inline-block", minWidth: 56, padding: "2px 8px", borderRadius: 6, background: share >= 5 ? tint(r) : "transparent", opacity: share >= 5 ? 1 : .45 }}>{c ? pc1(share) : "–"}</span>
    }),
    x.t, sep(x), main[2] > 0 ? `${main[1]} ${pc1(main[2] * 100)}` : "–",
    d ? <span title={cands.slice(0, 3).map(c => `${c.name}: ${c.al[main[0]].r} tras w ustawieniu ${main[1]}, śr. separacja ${sep(c)}`).join("; ")} style={{ display: "inline-block", padding: "2px 8px", borderRadius: 6, background: ptint(d.sp) }}>{d.name} <span className="mu">({d.al[main[0]].r}{d.pos ? `, ${d.pos}` : ""})</span></span> : "–"]
  });
  return <>
    <button className="back" onClick={onBack}>← Wróć</button>
    <h1>{g.away_team} @ {g.home_team} <span className="mu" style={{ fontSize: 18 }}>alignment: gdzie obrona przecieka</span></h1>
    <div className="grid">{ts.map(box)}</div>
    <div className="grid">{ts.map(defBox)}</div>
    <section className="card"><h2>Zawodnicy, ich ustawienia i prawdopodobny krywający <small>kolor komórki = ranking obrony rywala w danym ustawieniu (zielony: przecieka)</small></h2>
      <div className="chips"><button className="chip" aria-pressed={only === ""} onClick={() => setOnly("")}>Obie drużyny</button>
        {ts.map(t => <button key={t} className="chip" aria-pressed={only === t} onClick={() => setOnly(t)}>{t}</button>)}</div>
      {rows.length ? <Plain head={["Zawodnik", "Drużyna", "Poz.", "% tras drużyny", ...AL.map(a => `% snapów ${first(a[1])}`), "targety", "śr. separacja", "główne ustawienie", "prawdopodobny krywający"]} rows={rows} /> : <p className="mu">Brak zawodników z danymi Gridiris dla tego meczu.</p>}
      <p className="mu" style={{ fontSize: 12 }}>Udział snapów w podaniach według ustawienia przed snapem (Gridiris, bieżący sezon, minimum 5 snapów). Zielone komórki to ustawienia, w których obrona rywala radzi sobie najsłabiej (ranking z oddanych jardów na trasę; wymaga próbki co najmniej 8 obron). „Prawdopodobny krywający” to obrońca rywala, który w zaimportowanych meczach najczęściej krył odbiorców w głównym ustawieniu tego zawodnika (w nawiasie liczba tras); to wskazówka, a nie pewny przydział. Jego kolor pokazuje, ile separacji zostawia: zielony = dużo, czerwony = mało (percentyl wśród obrońców z min. 15 trasami, liczony gdy jest ich co najmniej 20). Kliknij nazwisko, aby otworzyć kartę zawodnika.</p></section>
  </>;
}
