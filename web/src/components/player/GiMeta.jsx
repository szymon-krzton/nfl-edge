export default function GiMeta({ gd, gp }) {
  return (
    <p className="mu" style={{ fontSize: 12, margin: "0 0 8px" }}>
      Gridiris (dane NFL Next Gen Stats): sezon {gd.meta.season}, {gd.meta.games} meczów (do tygodnia {gd.meta.through_week}); zawodnik w {gp.games} z nich.
    </p>
  );
}