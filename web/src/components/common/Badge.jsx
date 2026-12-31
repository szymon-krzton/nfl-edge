export default function Badge({ s, inj }) {
  return s
    ? <span className={`badge${["Q", "D", "DTD"].includes(s) ? " w" : ""}`} title={inj}>{s}</span>
    : null;
}