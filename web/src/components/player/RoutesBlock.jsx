import Plain from "../common/Plain.jsx";
import Rank from "../common/Rank.jsx";
import { pc1 } from "../../utils/format.js";

export default function RoutesBlock({ p, opp, cov, pc }) {
  const d = cov?.teams?.[opp],
    routes = Object.entries(pc?.routes || {}).sort(
      (a, b) => b[1].targets - a[1].targets
    );

  return (
    <section className="card">
      <h2>
        Ścieżki zawodnika i obrona {opp}
        <small>
          ścieżki przy targetach · dane FTN z sezonu {cov?.meta?.def_season ?? "–"}
        </small>
      </h2>

      {p.pos === "QB" || !routes.length
        ? <p className="mu">Brak danych o ścieżkach dla tego zawodnika.</p>
        : (
          <Plain
            head={[
              "Ścieżka",
              "targety",
              "% targetów",
              "ranking obrony",
              "jardy/target oddane",
              "EPA/target oddane"
            ]}
            rows={routes.map(([r, v]) => {
              const x = d?.routes?.[r];

              return [
                r,
                v.targets,
                pc1(v.share),
                x ? <Rank r={x.rank} /> : "–",
                x ? x.ypt : "–",
                x ? x.epa : "–"
              ];
            })}
          />
        )
      }

      <p className="mu" style={{ fontSize: 12 }}>
        Ranking: 1 = najlepsza obrona przeciw tej ścieżce (najniższe EPA na target).
        Kolory matchupu: zielony – dobry (miejsca 23–32), pomarańczowy – średni
        (11–22), czerwony – zły (1–10). Dane FTN obejmują ścieżkę głównego
        odbiorcy na akcji.
      </p>
    </section>
  );
}
