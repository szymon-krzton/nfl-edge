import { useState } from "react";
import { valueOf } from "../utils/value.js";
import Plain from "../components/common/Plain.jsx";
import { pc1 } from "../utils/format.js";
import { TS } from "../utils/date.js";

/** Nazwy statystyk w rankingu value. */
const VLAB = {
  receiving_yards: "Rec yds",
  receptions: "Receptions",
  rushing_yards: "Rush yds",
  carries: "Carries",
  passing_yards: "Pass yds",
  passing_tds: "Pass TD",
  completions: "Completions",
  attempts: "Attempts",
  passing_interceptions: "INT",
  td: "Anytime TD"
};

/**
 * Ranking value dla całej kolejki: propsy Superbet, w których historyczna trafność zawodnika odbiega od szansy z kursu.
 * Filtry: okno (L5/L10/L20/sezon), minimalna próbka, statystyka, mecz, strona i „tylko EV dodatnie”. Nazwisko otwiera kartę zawodnika.
 */
export default function ValuePage({ vl, games, onBack, pick }) {
  const [win, setWin] = useState(10),
    [minN, setMinN] = useState(5),
    [stat, setStat] = useState(""),
    [gid, setGid] = useState(""),
    [side, setSide] = useState(""),
    [pos, setPos] = useState(true);

  if (!vl || !vl.props?.length) {
    return <>
      <button className="back" onClick={onBack}>← Wróć</button>
      <h1>Ranking value</h1>
      <p className="mu">
        Brak danych. Ranking powstaje z kursów Superbet i logów zawodników po odświeżeniu danych (build_data.py i odds_data.py).
      </p>
    </>;
  }

  const stats = [...new Set(vl.props.map(x => x.stat))],
    gids = [...new Set(vl.props.map(x => x.gid))];

  const glabel = id => {
    const m = (games || []).find(x => x.game_id === id);
    return m ? `${m.away_team} @ ${m.home_team}` : id;
  };

  const rows = vl.props
    .filter(x => (!stat || x.stat === stat) && (!gid || x.gid === gid))
    .map(x => ({
      x,
      r: valueOf(x, win, minN, side === "Over" || side === "Under" ? side : undefined)
    }))
    .filter(o => o.r && (!side || o.r.side === side) && (!pos || o.r.ev > 0))
    .sort((a, b) => b.r.ev - a.r.ev)
    .slice(0, 100);

  console.table(
    vl.props
      .filter(p => p.yes == null)
      .map(p => {
        const v = win === "s"
          ? (p.cs ? p.v.slice(-p.cs) : [])
          : p.v.slice(-Number(win));

        const pushes = v.filter(x => Number(x) === Number(p.line)).length;

        return {
          player: p.name,
          stat: p.stat,
          line: p.line,
          sample: v.length,
          pushes
        };
      })
      .filter(p => p.pushes > 0)
      .slice(0, 20)
  );

  const colr = n => (
    <b style={{ color: n > 0 ? "var(--ac)" : "var(--bad)" }}>
      {n > 0 ? "+" : ""}{n.toFixed(1)}
    </b>
  );

  return <>
    <button className="back" onClick={onBack}>← Wróć</button>

    <h1>
      Ranking value
      <span className="mu" style={{ fontSize: 18 }}>
        propsy Superbet kontra historia
      </span>
    </h1>

    <section className="card">
      <h2>
        Filtry
        <small>aktualizacja {TS(vl.meta.updated)}, {vl.meta.n} propsów</small>
      </h2>

      <div className="chips">
        <span className="mu">Okno:</span>
        {[[5, "L5"], [10, "L10"], [20, "L20"], ["s", "Sezon"]].map(([k, n]) => (
          <button
            key={n}
            className="chip"
            aria-pressed={win === k}
            onClick={() => setWin(k)}
          >
            {n}
          </button>
        ))}

        <span className="mu" style={{ marginLeft: 10 }}>Strona:</span>
        {[["", "Wszystkie"], ["Over", "Over"], ["Under", "Under"], ["TD", "Anytime TD"]].map(([k, n]) => (
          <button
            key={n}
            className="chip"
            aria-pressed={side === k}
            onClick={() => setSide(k)}
          >
            {n}
          </button>
        ))}

        <button
          className="chip"
          aria-pressed={pos}
          onClick={() => setPos(!pos)}
          style={{ marginLeft: 10 }}
        >
          Tylko EV dodatnie
        </button>
      </div>

      <div className="chips">
        <label className="mu">
          Min. próbka
          <select value={minN} onChange={e => setMinN(+e.target.value)}>
            {[3, 5, 8, 10].map(n => (
              <option key={n} value={n}>{n} meczów</option>
            ))}
          </select>
        </label>

        <select value={stat} onChange={e => setStat(e.target.value)} aria-label="Statystyka">
          <option value="">Statystyka: wszystkie</option>
          {stats.map(s => (
            <option key={s} value={s}>{VLAB[s] || s}</option>
          ))}
        </select>

        <select value={gid} onChange={e => setGid(e.target.value)} aria-label="Mecz">
          <option value="">Mecz: wszystkie</option>
          {gids.map(id => (
            <option key={id} value={id}>{glabel(id)}</option>
          ))}
        </select>
      </div>
    </section>

    <section className="card">
      <h2>
        Propsy według przewagi
        <small>{rows.length} z {vl.props.length}</small>
      </h2>

      {rows.length ? (
        <Plain
          head={[
            "Zawodnik",
            "Mecz",
            "Statystyka",
            "Linia",
            "Strona",
            "Kurs",
            "Szansa z kursu",
            "Trafność",
            "Szac. szansa",
            "Przewaga (pp)",
            "EV %"
          ]}
          rows={rows.map(({ x, r }) => [
            <button
              className="link"
              onClick={() => pick(
                { player_id: x.id, name: x.name, pos: x.pos },
                x.team,
                { s: "", inj: "" }
              )}
            >
              {x.name}
            </button>,
            `${x.team} vs ${x.opp}`,
            VLAB[x.stat] || x.stat,
            x.line != null
              ? <>
                {x.line}
                {x.l0 != null && x.l0 !== x.line && (
                  <span className="mu"> (otw. {x.l0})</span>
                )}
              </>
              : "–",
            r.side,
            r.odds,
            pc1(r.imp * 100),
            `${r.h}/${r.resolved ?? r.n} (${Math.round(r.h / (r.resolved ?? r.n) * 100)}%)${r.pushes ? ` · push ${r.pushes}` : ""}`,
            pc1(r.pe * 100),
            colr(r.edge),
            colr(r.ev)
          ])}
        />
      ) : (
        <p className="mu">
          Brak propsów spełniających filtry. Zmniejsz minimalną próbkę albo wyłącz „Tylko EV dodatnie”.
        </p>
      )}

      <p className="mu" style={{ fontSize: 12 }}>
        Metoda: szansa z kursu to kursy Over i Under bez marży
        (dla Anytime TD 1/kurs, więc z marżą). Trafność Over/Under
        liczona jest wyłącznie z rozstrzygniętych meczów; push jest
        traktowany jako zwrot stawki. Szacowana szansa łączy historię
        wyników z szansą rynkową (6 fikcyjnych obserwacji).
        EV uwzględnia również prawdopodobieństwo pushu. To prosty model
        oparty na historii wyników: nie uwzględnia rywala, składu ani pogody.
        Wyniki traktuj ostrożnie, szczególnie przy małych próbkach.
      </p>
    </section>
  </>;
}
