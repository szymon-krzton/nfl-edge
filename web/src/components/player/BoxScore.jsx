import { useEffect, useState } from "react";
import Plain from "../common/Plain.jsx";
import { D } from "../../utils/date.js";
import { get } from "../../services/api.js";

export default function BoxScore({ gid, pid, onClose }) {
  const [b, setB] = useState(undefined);

  useEffect(() => {
    get(`/data/box/${gid}.json`).then(setB).catch(() => setB(null));
  }, [gid]);

  useEffect(() => {
    const f = e => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, [onClose]);

  const n = (x, c) => x[c] || 0;
  const hi = x => x.id === pid
    ? <b style={{ color: "var(--ac)" }}>{x.name}</b>
    : x.name;

  const SECS = [
    ["Podania", ["Zawodnik", "C/ATT", "Jardy", "TD", "INT"], x => n(x, "attempts") > 0, "passing_yards", x => [`${n(x, "completions")}/${n(x, "attempts")}`, n(x, "passing_yards"), n(x, "passing_tds"), n(x, "passing_interceptions")]],
    ["Biegi", ["Zawodnik", "Carries", "Jardy", "TD"], x => n(x, "carries") > 0, "rushing_yards", x => [n(x, "carries"), n(x, "rushing_yards"), n(x, "rushing_tds")]],
    ["Odbiory", ["Zawodnik", "Targety", "Przyjęcia", "Jardy", "TD"], x => n(x, "targets") > 0 || n(x, "receptions") > 0, "receiving_yards", x => [n(x, "targets"), n(x, "receptions"), n(x, "receiving_yards"), n(x, "receiving_tds")]]
  ];

  const body = () => {
    const ts = [b.away.team, b.home.team];
    const score = t => (t === b.away.team ? b.away.score : b.home.score) ?? "–";

    const rows = (t, [, , f, key, cells]) =>
      b.players
        .filter(x => x.team === t && f(x))
        .sort((a, z) => n(z, key) - n(a, key))
        .map(x => [hi(x), ...cells(x)]);

    return <>
      <div className="grid">
        {ts.map(t => (
          <h2 key={t} style={{ marginTop: 6 }}>
            {t} <span className="mu" style={{ fontSize: 16 }}>{score(t)}</span>
          </h2>
        ))}
      </div>
      {SECS.map(s => {
        const R = ts.map(t => rows(t, s));
        return R.some(r => r.length > 0) && (
          <div className="grid" key={s[0]}>
            {ts.map((t, k) => (
              <div key={t}>
                {R[k].length > 0 && <>
                  <h3>{s[0]}</h3>
                  <Plain head={s[1]} rows={R[k]} />
                </>}
              </div>
            ))}
          </div>
        );
      })}
    </>;
  };

  return (
    <div className="modal-back" onClick={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label="Box score"
        onClick={e => e.stopPropagation()}
      >
        <button
          className="back"
          onClick={onClose}
          aria-label="Zamknij"
          style={{ float: "right", fontSize: 26, lineHeight: 1, margin: 0 }}
        >
          ×
        </button>

        {b === undefined
          ? <p className="mu">Ładowanie…</p>
          : b === null
            ? <p className="mu">Brak box score'u dla tego meczu. Uruchom ponownie skrypt danych.</p>
            : <>
              <h1 style={{ fontSize: 28 }}>{b.away.team} @ {b.home.team}</h1>
              <div className="mu">
                {D(b.date, 2)} · tydzień {b.week} · wynik {b.away.score ?? "–"} – {b.home.score ?? "–"}
              </div>
              {body()}
              <p className="mu" style={{ fontSize: 12 }}>
                Uproszczony box score: tylko QB, RB, WR i TE. Zawodnik z otwartej karty jest wyróżniony.
              </p>
            </>
        }
      </div>
    </div>
  );
}