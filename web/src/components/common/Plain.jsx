export default function Plain({ head, rows }) {
  return (
    <div className="t">
      <table>
        <thead>
          <tr>
            {head.map(h => (
              <th key={h}>{h.replace(/_/g, " ")}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) => (
                <td key={j}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}