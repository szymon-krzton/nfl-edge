/**
 * NFL Edge - aplikacja do analizy statystyk NFL pod kątem typowania (React + Vite).
 */
import { useEffect, useState } from "react";
import useAppData from "./hooks/useAppData.js";
import usePlayerContext from "./hooks/usePlayerContext.js";
import Badge from "./components/common/Badge.jsx";
import GameOdds from "./components/common/GameOdds.jsx";
import CoverageBlock from "./components/player/CoverageBlock.jsx";
import RedZoneBlock from "./components/player/RedZoneBlock.jsx";
import AlignmentBlock from "./components/player/AlignmentBlock.jsx";
import CoverageGI from "./components/player/CoverageGI.jsx";
import CoveredByBlock from "./components/player/CoveredByBlock.jsx";
import RoutesGI from "./components/player/RoutesGI.jsx";
import ZonesBlock from "./components/player/ZonesBlock.jsx";
import RoutesBlock from "./components/player/RoutesBlock.jsx";
import Usage from "./components/player/Usage.jsx";
import { matesOf, findInDepth, depthRank } from "./utils/roster.js";
import ValuePage from "./pages/ValuePage.jsx";
import MatchupPage from "./pages/MatchupPage.jsx";
import OthersBlock from "./components/player/OthersBlock.jsx";
import ChartBlock from "./components/player/ChartBlock.jsx";
import { POS } from "./constants/positions.js";
import { D } from "./utils/date.js";
import { get } from "./services/api.js";
import { parseRoute, nav } from "./utils/route.js";

/**
 * Główny komponent: ładuje dane i wybiera widok z adresu (hash): ekran główny (#/ i #/mecz/<id>: wybór meczu i depth charty),
 * karta zawodnika (#/gracz/<id>, dwie kolumny bloków), podstrona meczu z alignmentem (#/alignment/<id>) i ranking value (#/value).
 * Każdy widok ma własny adres, więc działa przycisk Wstecz, zakładki i udostępnianie linków.
 */
export default function App() {
  /**
   * Stan aplikacji: terminarz, depth charty, wybrany mecz i zawodnik, logi, dane obrony, krycia, strefy,
   * kursy, red zone, Gridiris i bieżący widok.
   */
  const [route, setRoute] = useState(() => parseRoute(window.location.hash));

  const {
    games, depth, log, cov, pc, usage, odds, hist,
    ins, pz, rz, gd, gp, gt, gdf, vl, plist
  } = useAppData(route.name === "gracz" ? route.id : "");

  const [def, setDef] = useState(null);

  useEffect(() => {
    const f = () => {
      setRoute(parseRoute(window.location.hash));
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", f);
    return () => window.removeEventListener("hashchange", f);
  }, []);

  const { pid, p, g, opp } = usePlayerContext(route, games, plist, depth);

  useEffect(() => {
    document.title = p
      ? `${p.name} · NFL Edge`
      : route.name === "alignment" && g
        ? `Alignment ${g.away_team} @ ${g.home_team} · NFL Edge`
        : route.name === "value"
          ? "Ranking value · NFL Edge"
          : "NFL Edge";
  }, [p, route.name, g]);

  useEffect(() => {
    if (opp) get(`/data/defense/${opp}.json`).then(setDef).catch(() => setDef(null));
    else setDef(null);
  }, [opp]);

  /** Otwiera kartę zawodnika jako podstronę (#/gracz/<id>). */
  const pick = x => nav(`#/gracz/${encodeURIComponent(x.player_id)}`);
  /** Karta depth chartu drużyny z klikalnymi zawodnikami, rangami i statusami. */
  const Depth = ({ team }) => <section className="card"><h2>{team} <small>depth chart</small></h2>{POS.map(pos => <div key={pos} style={{ marginBottom: 8 }}><span className="mu">{pos}</span>
    <div className="chips">{(depth[team]?.[pos] || []).map((x, i) => <button key={x.player_id} className="chip" onClick={() => pick(x)}>
      <span className="mu">{pos}{i + 1}</span> {x.name}<Badge s={x.status} inj={x.injury} />{x.usage != null && <span className="mu"> {x.usage}</span>}</button>)}</div></div>)}</section>;
  if (!games || (pid && !plist && !findInDepth(depth, pid))) return <main><p className="mu">Ładowanie…</p></main>;
  /** Stopka ze źródłami danych, licencją i uwagą o ryzyku. */
  const footer = <footer className="mu" style={{ marginTop: 32, paddingTop: 12, borderTop: "1px solid var(--ln)", fontSize: 12 }}>
    Źródła danych: statystyki, terminarze i składy – nflverse; dane o rodzajach krycia (coverage) i ścieżkach – FTN Data via nflverse, na licencji{" "}
    <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer" style={{ color: "var(--ac)" }}>CC BY-SA 4.0</a>; alignment, ścieżki i krycie (est.) z bieżącego sezonu – Gridiris (dane NFL Next Gen Stats); depth charty i statusy kontuzji – ESPN.
    Kursy: Superbet (PL) via OddsPapi; mogą różnić się od aktualnych na stronie bukmachera. Aplikacja ma charakter informacyjny i nie gwarantuje wyników zakładów. Hazard wiąże się z ryzykiem, 18+.</footer>;
  const msg = t => <main><button className="back" onClick={() => nav("#/")}>← Wróć</button><p className="mu">{t}</p></main>;
  if (route.name === "value") return <main style={{ maxWidth: "none" }}><ValuePage vl={vl} games={games} onBack={() => nav("#/")} pick={pick} />{footer}</main>;
  if (route.name === "alignment") return g ? <main style={{ maxWidth: "none" }}><MatchupPage g={g} gd={gd} gt={gt} gdf={gdf} onBack={() => nav(`#/mecz/${g.game_id}`)} pick={pick} />{footer}</main> : msg("Tego meczu nie ma już w terminarzu (aplikacja obejmuje mecze z najbliższych dni).");
  if (route.name === "gracz" && !(p && g)) return msg(p ? "Drużyna tego zawodnika nie gra w najbliższych dniach, więc nie ma dla niej meczu do analizy." : "Nie znaleziono zawodnika o tym adresie.");
  if (route.name === "gracz") return <main style={{ maxWidth: "none" }}>
    <button className="back" onClick={() => nav(`#/mecz/${g.game_id}`)}>← Wróć do meczu {g.away_team} @ {g.home_team}</button>
    <h1>{p.name}<Badge s={p.status} inj={p.injury} /></h1>
    <div className="mu">{p.pos} · {p.team} vs {opp || "–"} · {D(g.gameday, 2)}</div>
    <GameOdds gl={odds?.games?.[g.game_id]} gh={hist?.[g.game_id]?.game} full={hist?.[g.game_id]?.full} />
    <div className="chips"><button className="chip" onClick={() => nav(`#/alignment/${g.game_id}`)}>Alignment →</button></div>
    <div className="cols">
      <div className="col">
        <div style={{ order: 1 }}><ChartBlock
          key={p.player_id}
          p={p}
          log={log}
          g={g}
          opp={opp}
          odds={odds}
          hist={hist}
          mates={matesOf(p, usage, depth)}
          dateFormat={D}
        /></div>
        <div style={{ order: 5 }}><RedZoneBlock p={p} opp={opp} rz={rz} usage={usage} /></div>
        <div style={{ order: 6 }}><OthersBlock p={p} opp={opp} def={def} rank={r => depthRank(r, depth)} dateFormat={D} /></div>
      </div>
      <div className="col">
        <div style={{ order: 2 }}>{gd && gp && p.pos !== "QB" ? <CoverageGI p={p} opp={opp} gd={gd} gp={gp} /> : <CoverageBlock p={p} opp={opp} cov={cov} pc={pc} />}</div>
        <div style={{ order: 3 }}><AlignmentBlock p={p} opp={opp} gd={gd} gp={gp} /></div>
        <div style={{ order: 4 }}><CoveredByBlock p={p} gp={gp} /></div>
        <div style={{ order: 7 }}><ZonesBlock p={p} opp={opp} ins={ins} pz={pz} /></div>
        <div style={{ order: 8 }}>{gd && gp?.rt && Object.keys(gp.rt).length ? <RoutesGI p={p} opp={opp} gd={gd} gp={gp} /> : <RoutesBlock p={p} opp={opp} cov={cov} pc={pc} />}</div>
        <div style={{ order: 9 }}><Usage usage={usage} teams={[p.team]} depth={depth} pick={pick} /></div>
      </div>
    </div>
    {footer}</main>;
  return <main><h1>NFL Edge</h1><p className="mu">Wybierz mecz, a potem zawodnika z depth chartu.</p>
    {!games.length && <p className="mu">Brak nadchodzących meczów w terminarzu.</p>}
    <div className="chips">{games.map(x => <button key={x.game_id} className="chip" aria-pressed={g?.game_id === x.game_id} onClick={() => nav(`#/mecz/${x.game_id}`)}>{x.away_team} @ {x.home_team} <span className="mu">{D(x.gameday, 2)}</span></button>)}</div>
    <div className="chips">{g && <button className="chip" onClick={() => nav(`#/alignment/${g.game_id}`)}>Alignment →</button>}<button className="chip" onClick={() => nav("#/value")}>Ranking value →</button></div>
    {g && <div className="grid"><Depth team={g.away_team} /><Depth team={g.home_team} /></div>}{footer}</main>;
}