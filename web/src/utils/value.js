
const KPRIOR = 6;

console.log("NEW VALUE.JS LOADED");

export function valueOf(pr, win = 10, minN = 5, force) {
    const values = Array.isArray(pr.v) ? pr.v : [];

    // Wybór zakresu historycznego
    const v = win === "s"
        ? (pr.cs ? values.slice(-pr.cs) : [])
        : values.slice(-Number(win));

    const n = v.length;

    if (n === 0) return null;

    // Anytime TD
    if (pr.yes != null) {
        const odds = Number(pr.yes);

        if (!Number.isFinite(odds) || odds <= 1 || n < minN) {
            return null;
        }

        const imp = 1 / odds;
        const h = v.filter(x => Number(x) > 0).length;
        const pe = (h + KPRIOR * imp) / (n + KPRIOR);

        return {
            side: "TD",
            odds,
            imp,
            h,
            n,
            resolved: n,
            pushes: 0,
            pe,
            edge: (pe - imp) * 100,
            ev: (pe * odds - 1) * 100,
        };
    }

    // Over / Under
    const overOdds = Number(pr.over);
    const underOdds = Number(pr.under);
    const line = Number(pr.line);

    if (
        !Number.isFinite(overOdds) ||
        !Number.isFinite(underOdds) ||
        !Number.isFinite(line) ||
        overOdds <= 1 ||
        underOdds <= 1
    ) {
        return null;
    }

    const overHits = v.filter(x => Number(x) > line).length;
    const underHits = v.filter(x => Number(x) < line).length;
    const pushes = v.filter(x => Number(x) === line).length;

    const resolved = overHits + underHits;

    if (resolved < minN) return null;

    // Prawdopodobieństwo rynku bez marży
    const a = 1 / overOdds;
    const b = 1 / underOdds;

    const io = a / (a + b);
    const iu = b / (a + b);

    // Szacowane prawdopodobieństwo warunkowe
    const po = (overHits + KPRIOR * io) / (resolved + KPRIOR);
    const pu = (underHits + KPRIOR * iu) / (resolved + KPRIOR);

    // Prawdopodobieństwo rozstrzygnięcia
    const pResolved = resolved / n;

    // EV uwzględniające zwrot stawki przy pushu
    const evOver =
        pResolved * (po * (overOdds - 1) - (1 - po));

    const evUnder =
        pResolved * (pu * (underOdds - 1) - (1 - pu));

    const o = {
        side: "Over",
        odds: overOdds,
        imp: io,
        h: overHits,
        n,
        resolved,
        pushes,
        pe: po,
        edge: (po - io) * 100,
        ev: evOver * 100,
    };

    const u = {
        side: "Under",
        odds: underOdds,
        imp: iu,
        h: underHits,
        n,
        resolved,
        pushes,
        pe: pu,
        edge: (pu - iu) * 100,
        ev: evUnder * 100,
    };

    if (force === "Over") return o;
    if (force === "Under") return u;

    return o.ev >= u.ev ? o : u;
}