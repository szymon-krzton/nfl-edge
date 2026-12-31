import { useEffect, useState } from "react";
import Chart from "./Chart.jsx";
import OddsChip from "../value/OddsChip.jsx";
import ContextFilter from "./ContextFilter.jsx";
import RosterFilter from "./RosterFilter.jsx";
import BoxScore from "./BoxScore.jsx";
import { ctxOk } from "../../utils/context.js";
import { get } from "../../services/api.js";

/** Zakładki statystyk dostępne dla poszczególnych pozycji. */
const TABS = {
  QB: [["passing_yards", "Pass yds"], ["passing_tds", "Pass TD"], ["completions", "Completions"], ["attempts", "Attempts"], ["rushing_yards", "Rush yds"], ["passing_interceptions", "INT"]],
  RB: [["rushing_yards", "Rush yds"], ["carries", "Carries"], ["receptions", "Receptions"], ["receiving_yards", "Rec yds"], ["targets", "Targets"], ["td", "TD"]],
  WR: [["receiving_yards", "Rec yds"], ["receptions", "Receptions"], ["targets", "Targets"], ["td", "TD"], ["rushing_yards", "Rush yds"]]
};
TABS.TE = TABS.WR;

/** Wartość statystyki k z wiersza logu r; dla klucza „td” suma TD z biegu i z odbioru. */
const val = (r, k) => k === "td" ? (r.rushing_tds || 0) + (r.receiving_tds || 0) : (r[k] || 0);

/**
 * Blok „Wyniki w meczach”: zakładki statystyk, filtry składu i kontekstu,
 * linia Superbet, wykres, kafelki trafności Over i okienko box score.
 */
export default function ChartBlock({ p, log, g, opp, odds, hist, mates, dateFormat }) {
  const tabs = TABS[p.pos] || TABS.WR;
  const [k, setK] = useState(tabs[0][0]), [rg, setRg] = useState("cur"), [line, setLine] = useState("");
  const o = odds?.players?.[p.player_id]?.[k], hs = hist?.[g.game_id]?.players?.[p.player_id]?.[k];
  useEffect(() => { setLine(o && o.line != null ? String(o.line) : "") }, [k, o?.line]);
  const [nC, setNC] = useState(20), [box, setBox] = useState(null), [flt, setFlt] = useState([]), [tl, setTl] = useState({}), [ctx, setCtx] = useState({});

  useEffect(() => {
    flt.forEach(f => {
      if (tl[f.id] === undefined) {
        setTl(t => ({ ...t, [f.id]: null }));
        get(`/data/logs/${f.id}.json`).then(r => setTl(t => ({ ...t, [f.id]: r }))).catch(() => setTl(t => ({ ...t, [f.id]: [] })))
      }
    })
  }, [flt]);

  // obecność kolegi = ma wiersz ze statystykami w tym meczu; mecze z sezonów, w których nie było go w drużynie, pomijamy
  const okRow = r => flt.every(f => {
    const t = tl[f.id]; if (!t) return true; const sr = t.filter(x => x.season === r.season && x.team === r.team);
    if (!sr.length) return false; const here = sr.some(x => x.week === r.week); return f.mode === "with" ? here : !here
  });
  const ctxOn = Object.values(ctx).some(Boolean);
  const flog = (flt.length ? log.filter(okRow) : log).filter(r => ctxOk(r, ctx));
  const matchCtx = () => { // kontekst nadchodzącego meczu: Superbet (jeśli jest), w przeciwnym razie terminarz nflverse
    const home = p.team === g.home_team, go = odds?.games?.[g.game_id];
    const nsp = g.spread_line != null ? (home ? g.spread_line : -g.spread_line) : null, osp = go?.spread?.[p.team]?.line, sp = osp != null ? -osp : nsp;
    const tot = go?.total?.line ?? g.total_line, rest = home ? g.home_rest : g.away_rest;
    setCtx({
      place: home ? "home" : "away", role: sp == null || sp === 0 ? "" : sp > 0 ? "fav" : "dog", total: tot == null ? "" : tot < 42 ? "low" : tot <= 48 ? "mid" : "high",
      roof: g.roof == null ? "" : ["dome", "closed"].includes(g.roof) ? "closed" : "open", rest: rest == null ? "" : rest <= 6 ? "short" : rest <= 8 ? "norm" : "long",
      div: g.div_game == null ? "" : g.div_game === 1 ? "div" : "non",
      surf: g.surface ? (/grass/i.test(g.surface) ? "grass" : "turf") : "", prime: g.gametime ? (parseInt(g.gametime.slice(0, 2)) >= 19 ? "prime" : "day") : ""
    })
  };
  const rowsFor = key => key === "prev" ? flog.filter(r => r.season === g.season - 1) : key === "cur" ? flog.filter(r => r.season === g.season)
    : key === "h2h" ? flog.filter(r => r.opponent_team === opp) : key === "l5" ? flog.slice(-5) : key === "cu" ? flog.slice(-nC) : flog.slice(-10);
  const rows = rowsFor(rg);
  const multi = new Set(rows.map(r => r.season)).size > 1;
  const data = rows.map(r => ({ v: val(r, k), l1: `${r.home == null ? "" : r.home ? "vs " : "@ "}${r.opponent_team}`, l2: dateFormat(r.date, 2) || `T${r.week}/${r.season}`, gid: r.gid }));
  const vs = data.map(d => d.v), n = vs.length, s = [...vs].sort((a, b) => a - b);
  const mean = n ? vs.reduce((a, b) => a + b, 0) / n : 0, med = n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : 0;
  const ln = parseFloat(String(line).replace(",", ".")), L = isFinite(ln) ? ln : null, over = L == null ? 0 : vs.filter(v => v > L).length;

  return <section className="card"><h2>Wyniki w meczach <label className="mu" style={{ fontSize: 13, fontWeight: 400, fontFamily: "Inter,sans-serif" }}>Linia <input inputMode="decimal" placeholder="np. 62.5" value={line} onChange={e => setLine(e.target.value)} /></label></h2>
    <div className="chips">{tabs.map(([key, nm]) => <button key={key} className="tab" aria-pressed={k === key} onClick={() => setK(key)}>{nm}</button>)}</div>
    <RosterFilter mates={mates || []} flt={flt} setFlt={setFlt} />
    <ContextFilter ctx={ctx} setCtx={setCtx} onMatch={matchCtx} />
    {o && <OddsChip o={o} hs={hs} full={hist?.[g.game_id]?.full} />}
    <Chart data={data} line={L} onPick={d => setBox(d.gid)} empty={rg === "h2h" ? "Brak bezpośredniego meczu" : "Brak meczów w wybranym zakresie"} />
    <div className="chips" style={{ justifyContent: "space-between" }}>
      <span className="mu">{L != null ? `Kafelki: mecze ponad linią ${L} (Over)` : "Wpisz linię, aby zobaczyć trafność Over w każdym zakresie"}</span>
      {rg === "cu" && <label className="mu">Liczba meczów <input type="number" min="1" max="99" value={nC} onChange={e => setNC(Math.max(1, Math.min(99, parseInt(e.target.value) || 1)))} /></label>}</div>
    <div className="tiles">{[["prev", `Sezon ${g.season - 1}`], ["cur", `Sezon ${g.season}`], ["h2h", "H2H"], ["l5", "L5"], ["l10", "L10"], ["cu", null]].map(([key, label]) => {
      const vs = rowsFor(key).map(r => val(r, k)), n = vs.length, hit = L == null ? null : vs.filter(v => v > L).length, pct = hit == null || !n ? null : hit / n * 100;
      const mix = pct == null ? null : `color-mix(in srgb, ${pct >= 50 ? "var(--ac)" : "var(--bad)"} ${Math.round(10 + Math.abs(pct - 50) * .7)}%, var(--card2))`;
      const main = !n ? "–" : L != null ? `${hit}/${n}` : (vs.reduce((s, v) => s + v, 0) / n).toFixed(1), sub = !n ? "" : L != null ? `${Math.round(pct)}%` : "";
      const pick = () => setRg(key);
      return <div key={key} role="button" tabIndex={0} aria-pressed={rg === key} className={`tile${n ? "" : " empty"}`} style={mix ? { background: mix } : undefined}
        onClick={pick} onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick() } }}>
        <small style={key === "cu" ? { color: "#b794f4" } : undefined}>{key === "cu" ? `L${nC} · własne` : label}</small>
        <b>{main}</b><span className="mu">{sub || "\u00a0"}</span></div>
    })}</div>
    <p className="mu" style={{ fontSize: 12, margin: "4px 0 0" }}>Kliknij słupek, aby zobaczyć box score meczu.{rg === "h2h" ? ` H2H: wszystkie mecze przeciwko ${opp} w pobranych sezonach.` : ""}</p>
    {(flt.length > 0 || ctxOn) && <p className="mu" style={{ fontSize: 12, margin: "4px 0 0" }}>Filtry: {flog.length} z {log.length} meczów spełnia warunki.{flt.length > 0 ? " Obecność = zawodnik zapisał jakąkolwiek statystykę w meczu; mecze z sezonów, w których nie grał w tej drużynie, są pominięte." : ""}{ctxOn ? " Spread, total, dach, nawierzchnia, pora meczu i odpoczynek pochodzą z terminarza nflverse (linie zamykające); mecze bez tych danych są pomijane." : ""}</p>}
    {box && <BoxScore gid={box} pid={p.player_id} onClose={() => setBox(null)} />}
  </section>;
}
