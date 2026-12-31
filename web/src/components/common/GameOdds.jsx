export default function GameOdds({ gl, gh, full }) {
  if (!gl) return null;

  const sg = n => n > 0 ? `+${n}` : `${n}`, parts = [];
  const op = (now, first, fmt) =>
    first != null && first !== now
      ? ` (${full ? "otwarcie" : "pierwszy pomiar"}: ${fmt(first)})`
      : "";

  if (gl.spread) {
    parts.push("spread " + Object.entries(gl.spread)
      .map(([t, x]) => `${t} ${sg(x.line)} (${x.price})${op(x.line, gh?.spread?.[t]?.[0]?.[1], sg)}`)
      .join(" / "));
  }

  if (gl.moneyline) {
    parts.push("ML " + Object.entries(gl.moneyline)
      .map(([t, x]) => `${t} ${x}${op(x, gh?.moneyline?.[t]?.[0]?.[1], v => v)}`)
      .join(" / "));
  }

  if (gl.total) {
    parts.push(`total ${gl.total.line}${op(gl.total.line, gh?.total?.[0]?.[1], v => v)} (Over ${gl.total.over} / Under ${gl.total.under})`);
  }

  if (gl.closed?.length) {
    parts.push(`zamknięte lub wstrzymane: ${gl.closed.join(", ")}`);
  }

  return parts.length ? <div className="mu">Superbet: {parts.join(" · ")}</div> : null;
}