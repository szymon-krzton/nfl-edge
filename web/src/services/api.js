/**
 * Pobiera JSON z adresu; przy kodzie innym niż 2xx odrzuca obietnicę.
 */
export const get = u =>
  fetch(u).then(r => r.ok ? r.json() : Promise.reject(u));