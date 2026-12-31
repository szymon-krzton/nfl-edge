import { POS } from "../constants/positions.js";

/** Koledzy z drużyny zawodnika (z usage i depth chartu, bez niego samego) do filtra składu. */
export function matesOf(p, usage, depth) {
  const m = new Map();

  (usage?.[p.team]?.players || []).forEach(x =>
    m.set(x.player_id, {
      id: x.player_id,
      name: x.name,
      pos: x.pos
    })
  );

  POS.forEach(pos =>
    (depth[p.team]?.[pos] || []).forEach(x =>
      m.set(x.player_id, {
        id: x.player_id,
        name: x.name,
        pos
      })
    )
  );

  m.delete(p.player_id);

  return [...m.values()]
    .filter(x => !String(x.id).startsWith("espn_"))
    .sort((a, b) =>
      POS.indexOf(a.pos) - POS.indexOf(b.pos) ||
      a.name.localeCompare(b.name)
    );
}

/** Szuka zawodnika po id w depth chartach wszystkich drużyn; zwraca {x, team, pos} albo null. */
export function findInDepth(depth, id) {
  for (const [team, d] of Object.entries(depth || {})) {
    for (const pos of POS) {
      const x = (d[pos] || []).find(y => y.player_id === id);
      if (x) return { x, team, pos };
    }
  }
  return null;
}

/** Zwraca pozycję zawodnika w depth charcie, np. WR2. */
export function depthRank(r, depth) {
  if (r.depth_rank) return `${r.position}${r.depth_rank}`;

  for (const t of [r.team, ...Object.keys(depth)]) {
    const l = depth[t]?.[r.position] || [];
    const i = l.findIndex(x => x.player_id === r.player_id);

    if (i >= 0) return `${r.position}${i + 1}`;
  }

  return "–";
}