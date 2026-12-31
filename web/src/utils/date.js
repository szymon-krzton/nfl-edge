/** Formatuje datę ISO jako D.MM; y=1 dodaje rok dwucyfrowy, y=2 pełny rok; pusty tekst, gdy brak daty. */
export const D = (s, y = 0) =>
  s && s.length >= 10
    ? `${+s.slice(8, 10)}.${s.slice(5, 7)}${y === 2 ? `.${s.slice(0, 4)}` : y === 1 ? `.${s.slice(2, 4)}` : ""}`
    : "";

/** Formatuje datę i godzinę według polskich ustawień regionalnych. */
export const TS = s => new Date(s).toLocaleString("pl-PL", {
  day: "numeric",
  month: "numeric",
  hour: "2-digit",
  minute: "2-digit"
});