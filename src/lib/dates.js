export const DAY_NAMES = [
  "Domingo",
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
];
export const DAY_SHORT = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

const pad = (n) => String(n).padStart(2, "0");

// Fechas siempre como "YYYY-MM-DD" en hora local (evita desfasajes de zona horaria)
export const toKey = (d) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const fromKey = (k) => {
  const [y, m, d] = k.split("-").map(Number);
  return new Date(y, m - 1, d);
};
export const todayKey = () => toKey(new Date());
export const addDays = (k, n) => {
  const d = fromKey(k);
  d.setDate(d.getDate() + n);
  return toKey(d);
};
export const dow = (k) => fromKey(k).getDay();
export const weekStart = (k) => addDays(k, -((dow(k) + 6) % 7)); // lunes
export const monthStart = (k) => `${k.slice(0, 7)}-01`;
export const monthEnd = (k) => {
  const d = fromKey(k);
  return toKey(new Date(d.getFullYear(), d.getMonth() + 1, 0));
};
export const addMonths = (k, n) => {
  const d = fromKey(k);
  d.setDate(1);
  d.setMonth(d.getMonth() + n);
  return toKey(d);
};

export const fmtDay = (k) =>
  fromKey(k).toLocaleDateString("es-AR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
export const fmtShort = (k) =>
  fromKey(k).toLocaleDateString("es-AR", { day: "2-digit", month: "2-digit" });
export const fmtMonth = (k) => {
  const s = fromKey(k).toLocaleDateString("es-AR", {
    month: "long",
    year: "numeric",
  });
  return s.charAt(0).toUpperCase() + s.slice(1);
};
export const fmtStamp = (iso) =>
  iso
    ? new Date(iso).toLocaleString("es-AR", {
        day: "2-digit",
        month: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

export const nowHHMM = () => {
  const d = new Date();
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
};
export const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? "Buenos días" : h < 20 ? "Buenas tardes" : "Buenas noches";
};
export const uid = () =>
  Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
