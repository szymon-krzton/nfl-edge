import Plain from "../common/Plain.jsx";

export default function CoveredByBlock({ p, gp }) {
  if (!gp?.cb?.length) return null;

  const sep = x => x.na ? (x.sa / x.na).toFixed(1) : "–";

  return (
    <section className="card">
      <h2>Najczęściej kryty przez <small>Gridiris, kto krył {p.name} w momencie rzutu</small></h2>
      <Plain
        head={["Obrońca", "Drużyna", "Poz.", "Trasy", "Targety", "Przyjęcia", "Jardy", "TD", "Śr. separacja"]}
        rows={gp.cb.map(x => [x.name, x.team, x.pos || "–", x.r, x.t, x.rec, x.yds, x.td, sep(x)])}
      />
      <p className="mu" style={{ fontSize: 12 }}>
        Obrońca przypisany do odbiorcy w momencie rzutu (osiem najczęstszych). Małe próbki, jeśli zaimportowano niewiele meczów; separacja w jardach.
      </p>
    </section>
  );
}