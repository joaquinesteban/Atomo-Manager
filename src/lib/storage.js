// Capa de persistencia. Hoy: LocalStorage.
// Etapa 2: reemplazar load/save por fetch() a un Google Apps Script Web App
// (o API propia) manteniendo la misma firma. El resto de la app no cambia.
const KEY = "atomo-manager-v1";

export const storage = {
  load() {
    try {
      return JSON.parse(localStorage.getItem(KEY)) || {};
    } catch {
      return {};
    }
  },
  save(state) {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {
      console.error("No se pudo guardar", e);
    }
  },
};
