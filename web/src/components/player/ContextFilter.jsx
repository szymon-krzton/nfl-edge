const CTX = [
  ["place", "Miejsce", [["home", "Dom"], ["away", "Wyjazd"]]],
  ["role", "Rola", [["fav", "Faworyt"], ["dog", "Underdog"]]],
  ["total", "Total meczu", [["low", "Niski (<42)"], ["mid", "Średni (42–48)"], ["high", "Wysoki (>48)"]]],
  ["roof", "Dach / pogoda", [["closed", "Kopuła / zamknięty"], ["open", "Na zewnątrz"], ["wind", "Na zewnątrz, wiatr ≥15 mph"]]],
  ["rest", "Odpoczynek", [["short", "Krótki (≤6 dni)"], ["norm", "Normalny (7–8)"], ["long", "Długi (≥9)"]]],
  ["div", "Rywal", [["div", "Dywizyjny"], ["non", "Spoza dywizji"]]],
  ["surf", "Nawierzchnia", [["grass", "Trawa"], ["turf", "Sztuczna"]]],
  ["prime", "Pora meczu", [["prime", "Prime time (od 19:00 ET)"], ["day", "Pozostałe mecze"]]]
];

export default function ContextFilter({ ctx, setCtx, onMatch }) {
  const on = Object.values(ctx).some(Boolean);

  return (
    <div className="chips" style={{ marginTop: 6 }}>
      <span className="mu">Kontekst:</span>
      {CTX.map(([k, label, opts]) => (
        <select
          key={k}
          value={ctx[k] || ""}
          aria-label={label}
          onChange={e => setCtx({ ...ctx, [k]: e.target.value })}
        >
          <option value="">{label}: dowolne</option>
          {opts.map(([v, t]) => (
            <option key={v} value={v}>{t}</option>
          ))}
        </select>
      ))}
      <button
        className="chip"
        onClick={onMatch}
        title="Ustaw filtry tak, jak wygląda nadchodzący mecz"
      >
        Dopasuj do meczu
      </button>
      {on && (
        <button className="chip" onClick={() => setCtx({})}>
          Wyczyść ×
        </button>
      )}
    </div>
  );
}