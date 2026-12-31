import Plain from "../common/Plain.jsx";

/** Kolumny statystyk w tabeli „Inni zawodnicy” dla każdej pozycji. */
const MAIN = {
  QB: ["attempts", "completions", "passing_yards", "passing_tds", "rushing_yards", "rushing_tds"],
  RB: ["carries", "rushing_yards", "rushing_tds", "targets", "receptions", "receiving_yards", "receiving_tds"],
  WR: ["targets", "receptions", "receiving_yards", "receiving_tds"],
  TE: ["targets", "receptions", "receiving_yards", "receiving_tds"]
};

const avg = (rows, c) => rows.length
  ? (rows.reduce((a, r) => a + (r[c] || 0), 0) / rows.length).toFixed(1)
  : "–";

/**
 * Blok „Inni zawodnicy”: średnie oddawane pozycji przez obronę rywala i pojedyncze wyniki zawodników tej
 * pozycji (data, drużyna, pozycja w depth chartcie z dnia meczu).
 */
export default function OthersBlock({ p, opp, def, rank, dateFormat }) {
  const cols = MAIN[p.pos], others = def ? def.recent.filter(r => r.position === p.pos && r.player_display_name !== p.name) : [];
  const al = def?.allowed?.[p.pos];

  return <section className="card"><h2>Inni {p.pos} przeciwko {opp} <small>ostatnie 8 meczów obrony</small></h2>
    {!def ? <p className="mu">Brak danych o obronie.</p> : <>
      {al && <><h3>Średnio oddaje pozycji {p.pos} na mecz</h3><Plain head={cols} rows={[cols.map(c => al[c])]} /></>}
      <h3>Pojedyncze wyniki <span className="mu" style={{ fontWeight: 400, fontSize: 13 }}>(depth = pozycja w tygodniu meczu)</span></h3>
      {others.length ? <Plain head={["Zawodnik", "Drużyna", "Depth", "Data", ...cols]} rows={[
        ...others.map(r => [r.player_display_name, r.team, rank(r), dateFormat(r.date, 2) || `T${r.week}`, ...cols.map(c => r[c])]),
        [<b>Średnia ({others.length})</b>, "", "", "", ...cols.map(c => <b>{avg(others, c)}</b>)]
      ]} /> : <p className="mu">Brak danych.</p>}
    </>}
  </section>;
}