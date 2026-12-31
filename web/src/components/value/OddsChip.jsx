import Moves from "./Moves.jsx";

export default function OddsChip({ o, hs, full }) {
  const b = v => <b style={{ color: "var(--tx)" }}>{v}</b>;

  if (o.yes != null) {
    return (
      <>
        <p className="mu" style={{ margin: "8px 0" }}>
          Superbet: anytime TD {b(o.yes)}
          {o.closed && " · linia zamykająca / wstrzymana"}
        </p>
        <Moves hs={hs} td full={full} />
      </>
    );
  }

  const x = 1 / o.over, y = 1 / o.under;

  return (
    <>
      <p className="mu" style={{ margin: "8px 0" }}>
        Superbet: linia {b(o.line)} · Over {b(o.over)} · Under {b(o.under)}
        {" · "}szansa Over bez marży {b(`${(x / (x + y) * 100).toFixed(1)}%`)}
        {o.closed && " · linia zamykająca / wstrzymana"}
      </p>
      <Moves hs={hs} full={full} />
    </>
  );
}