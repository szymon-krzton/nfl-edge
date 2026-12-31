/** Formatuje wartość procentową z jednym miejscem po przecinku. */
export const pc1 = v => v == null ? "–" : `${v.toFixed(1)}%`;