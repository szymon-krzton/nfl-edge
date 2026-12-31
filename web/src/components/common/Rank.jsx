export default function Rank({ r }) {
  const c = r <= 10 ? "var(--bad)" : r <= 22 ? "var(--warn)" : "var(--ac)";

  return (
    <span style={{
      display: "inline-block",
      minWidth: 30,
      textAlign: "center",
      padding: "1px 9px",
      borderRadius: 999,
      fontWeight: 700,
      color: c,
      background: `color-mix(in srgb, ${c} 18%, transparent)`
    }}>
      {r}
    </span>
  );
}