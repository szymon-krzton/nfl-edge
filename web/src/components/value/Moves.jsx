import Plain from "../common/Plain.jsx";
import { TS } from "../../utils/date.js";

export default function Moves({ hs, td, full }) {
  if (!hs || hs.length < 2) return null;

  const f = hs[0], l = hs[hs.length - 1], d = l[1] - f[1];
  const ch = td
    ? `kurs ${f[1]} → ${l[1]}`
    : `linia ${f[1]} → ${l[1]}${d ? ` (${d > 0 ? "+" : ""}${d.toFixed(1)})` : ""}`;

  return (
    <details style={{ margin: "0 0 8px" }}>
      <summary className="mu" style={{ cursor: "pointer" }}>
        Ruch linii {full ? "od otwarcia rynku" : "od pierwszego pomiaru"}: {ch} · {hs.length} {full ? "zmian" : "pomiarów"}
      </summary>
      <div style={{ maxHeight: 260, overflowY: "auto" }}>
        <Plain
          head={td ? ["Czas", "Kurs"] : ["Czas", "Linia", "Over", "Under"]}
          rows={hs.map(r => [TS(r[0]), ...r.slice(1)])}
        />
      </div>
    </details>
  );
}