import { useState } from "react";
import Plain from "../common/Plain.jsx";
import Rank from "../common/Rank.jsx";
import { pc1 } from "../../utils/format.js";

export default function RedZoneBlock({ p, opp, rz, usage }) {
  const [win, setWin] = useState(0);

  if (!rz) return <section className="card"><h2>Red zone</h2><p className="mu">Brak danych o red zone. Uruchom ponownie skrypt danych.</p></section>;

  const weeks = usage?.[p.team]?.weeks || [], ws = win ? weeks.slice(-win) : weeks;
  const me = rz.players?.[p.player_id]?.g, tm = rz.teams?.[p.team]?.g;
  const sum = (g, i) => ws.reduce((s, w) => s + (g?.[w]?.[i] || 0), 0);
  const sh = (a, b) => b ? pc1(a / b * 100) : "–";
  const row = (label, ti, ci) => {
    const t = sum(me, ti), c = sum(me, ci), tt = sum(tm, ti), tc = sum(tm, ci);
    return [label, t, sh(t, tt), c, sh(c, tc), t + c, sh(t + c, tt + tc)];
  };

  const tdr = sum(me, 6), tdc = sum(me, 7), dz = rz.defense?.[opp], z = dz?.z20, z5 = dz?.z5;
  const dr = (label, n, td, rk) => [label, n, td, n ? pc1(td / n * 100) : "–", rk ? <Rank r={rk} /> : "–"];

  return (
    <section className="card">
      <h2>Red zone i linia bramkowa <small>sezon {rz.meta.season}, do tygodnia {rz.meta.through_week}</small></h2>
      <div className="chips">
        {[[0, "Sezon"], [5, "L5"], [3, "L3"]].map(([k, n]) => (
          <button key={n} className="chip" aria-pressed={win === k} onClick={() => setWin(k)}>{n}</button>
        ))}
      </div>
      <Plain
        head={["Strefa", "targety", "% targetów drużyny", "biegi", "% biegów drużyny", "okazje", "% okazji"]}
        rows={[row("Red zone (do 20 jardów)", 0, 1), row("Do 10 jardów", 2, 3), row("Do 5 jardów", 4, 5)]}
      />
      <p className="mu" style={{ margin: "8px 0" }}>
        TD z akcji rozpoczętych w red zone: <b style={{ color: "var(--tx)" }}>{tdr + tdc}</b> ({tdr} z podania, {tdc} z biegu) w {ws.length} {ws.length === 1 ? "meczu" : "meczach"} drużyny.
      </p>
      <h3>Obrona {opp} w red zone</h3>
      {z ? (
        <Plain
          head={["Akcje", "liczba", "TD", "TD %", "ranking obrony"]}
          rows={[
            dr("Podania (do 20 jardów)", z.pa, z.ptd, z.rank_p),
            dr("Biegi (do 20 jardów)", z.ra, z.rtd, z.rank_r),
            dr("Razem (do 20 jardów)", z.pa + z.ra, z.ptd + z.rtd, z.rank_all),
            ...(z5 ? [dr("Razem (do 5 jardów)", z5.pa + z5.ra, z5.ptd + z5.rtd, z5.rank_all)] : [])
          ]}
        />
      ) : (
        <p className="mu">Za mało akcji obrony w red zone, żeby policzyć ranking.</p>
      )}
      {z && (
        <p className="mu" style={{ margin: "8px 0 0" }}>
          Obrona {opp} broni w red zone {sh(z.pa, z.pa + z.ra)} podań i {sh(z.ra, z.pa + z.ra)} biegów.
        </p>
      )}
      <p className="mu" style={{ fontSize: 12 }}>
        Okno L liczone w ostatnich meczach drużyny. Ranking: 1 = najlepsza obrona (najmniej TD na akcję); kolory jak przy ścieżkach. Udziały liczone od targetów i biegów drużyny w tej strefie; bez klęknięć, spike’ów i prób na 2 punkty.
      </p>
    </section>
  );
}