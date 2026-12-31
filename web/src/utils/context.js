const OUTD = ["outdoors", "open"];

/**
 * Czy mecz r spełnia wszystkie ustawione filtry kontekstu c.
 * Mecze bez danych dla ustawionego filtra odpadają.
 */
export const ctxOk = (r, c) =>
  (!c.place || (c.place === "home" ? r.home === true : r.home === false)) &&
  (!c.role || (r.sp == null ? false : c.role === "fav" ? r.sp > 0 : r.sp < 0)) &&
  (!c.total || (r.tot == null ? false : c.total === "low" ? r.tot < 42 : c.total === "mid" ? r.tot >= 42 && r.tot <= 48 : r.tot > 48)) &&
  (!c.roof || (c.roof === "closed" ? ["dome", "closed"].includes(r.roof) : c.roof === "open" ? OUTD.includes(r.roof) : OUTD.includes(r.roof) && (r.wind || 0) >= 15)) &&
  (!c.rest || (r.rest == null ? false : c.rest === "short" ? r.rest <= 6 : c.rest === "norm" ? r.rest >= 7 && r.rest <= 8 : r.rest >= 9)) &&
  (!c.div || (r.div == null ? false : c.div === "div" ? r.div === 1 : r.div === 0)) &&
  (!c.surf || (r.surf == null ? false : r.surf === c.surf)) &&
  (!c.prime || (r.prime == null ? false : c.prime === "prime" ? r.prime === 1 : r.prime === 0));