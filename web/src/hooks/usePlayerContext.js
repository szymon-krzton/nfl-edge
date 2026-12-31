import { useMemo } from "react";
import { findInDepth } from "../utils/roster.js";

export default function usePlayerContext(route, games, plist, depth) {
  const pid = route.name === "gracz" ? route.id : "";

  const p = useMemo(() => {
    if (!pid) return null;

    const base = (plist || []).find(x => x.player_id === pid);
    const dd = findInDepth(depth, pid);

    const src = base
      ? { name: base.name, pos: base.pos, team: base.team }
      : dd
        ? { name: dd.x.name, pos: dd.pos, team: dd.team }
        : null;

    return src
      ? {
          player_id: pid,
          ...src,
          status: dd?.x.status || "",
          injury: dd?.x.injury || ""
        }
      : null;
  }, [pid, plist, depth]);

  const g = !games
    ? null
    : route.name === "gracz"
      ? (p && games.find(m => m.home_team === p.team || m.away_team === p.team)) || null
      : route.name === "alignment"
        ? games.find(m => m.game_id === route.id) || null
        : (route.name === "mecz" && games.find(m => m.game_id === route.id)) || games[0] || null;

  const opp = p && g
    ? (p.team === g.home_team
        ? g.away_team
        : p.team === g.away_team
          ? g.home_team
          : "")
    : "";

  return { pid, p, g, opp };
}