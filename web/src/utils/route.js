/** Rozbija hash adresu na {name, id}; pusty hash oznacza ekran główny. */
export const parseRoute = h => {
  const [name = "", id = ""] = (h || "")
    .replace(/^#\/?/, "")
    .split("/")
    .map(s => {
      try {
        return decodeURIComponent(s);
      } catch {
        return s;
      }
    });

  return { name, id };
};

/** Przechodzi pod podany adres; zmiana hasha tworzy wpis w historii przeglądarki. */
export const nav = to => {
  window.location.hash = to;
};