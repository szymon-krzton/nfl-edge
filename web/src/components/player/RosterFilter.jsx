import { useState } from "react";

export default function RosterFilter({ mates, flt, setFlt }) {
  const [id, setId] = useState("");

  const add = mode => {
    const m = mates.find(x => x.id === id);
    if (m) setFlt([...flt.filter(f => f.id !== id), { ...m, mode }]);
  };

  return (
    <div className="chips" style={{ marginTop: 6 }}>
      <span className="mu">Skład:</span>
      <select value={id} onChange={e => setId(e.target.value)} aria-label="Zawodnik z tej samej drużyny">
        <option value="">wybierz zawodnika…</option>
        {mates.map(m => <option key={m.id} value={m.id}>{m.name} ({m.pos})</option>)}
      </select>
      <button className="chip" disabled={!id} onClick={() => add("with")}>Z nim</button>
      <button className="chip" disabled={!id} onClick={() => add("without")}>Bez niego</button>
      {flt.map(f => (
        <button key={f.id} className="chip" aria-pressed="true" title="Usuń filtr" onClick={() => setFlt(flt.filter(x => x.id !== f.id))}>
          {f.mode === "with" ? "z" : "bez"} {f.name} ×
        </button>
      ))}
    </div>
  );
}