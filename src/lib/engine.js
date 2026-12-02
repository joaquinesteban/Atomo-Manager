import { addDays, dow, weekStart } from "./dates";
import { recurringFor, PRIORITY_WEIGHT } from "./rules";

export const francoOf = (state, k) => state.franco[weekStart(k)] ?? null;

export function sortItems(a, b) {
  return (
    (a.status === "completada") - (b.status === "completada") ||
    PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority] ||
    (a.time || "99:99").localeCompare(b.time || "99:99") ||
    a.name.localeCompare(b.name)
  );
}

/** Items (recurrentes + extraordinarios) de una fecha. */
export function itemsForDate(state, k) {
  const rec = recurringFor(k, {
    holidays: state.holidays,
    franco: francoOf(state, k),
  }).map((t) => {
    const d = state.done[`${k}|${t.key}`] || {};
    return {
      id: `r:${k}:${t.key}`,
      source: "rec",
      recKey: t.key,
      name: t.name,
      description: t.description,
      category: t.category,
      priority: t.priority,
      time: t.time,
      date: k,
      status: d.status || "pendiente",
      completedAt: d.completedAt || null,
      observations: d.observations || "",
    };
  });
  const acts = state.activities
    .filter((a) => a.date === k)
    .map((a) => ({ ...a, source: "act", status: a.status || "pendiente" }));
  return [...rec, ...acts].sort(sortItems);
}

/** Items de un rango [from, to] inclusive (fechas "YYYY-MM-DD"). */
export function itemsInRange(state, from, to) {
  if (!from || !to) return [];
  const out = [];
  for (let k = from; k <= to; k = addDays(k, 1))
    out.push(...itemsForDate(state, k));
  return out;
}

export function summarize(items) {
  const total = items.length;
  const completed = items.filter((i) => i.status === "completada").length;
  const inProgress = items.filter((i) => i.status === "en proceso").length;
  return {
    total,
    completed,
    pending: total - completed,
    inProgress,
    pct: total ? Math.round((completed / total) * 100) : 0,
  };
}

/** Pendientes de los últimos 7 días (sin contar hoy) más actividades extraordinarias anteriores. */
export function overdueItems(state, today) {
  const from = addDays(today, -7);
  const rec = itemsInRange(state, from, addDays(today, -1)).filter(
    (i) => i.status !== "completada",
  );
  const old = state.activities
    .filter((a) => a.date < from && a.status !== "completada")
    .map((a) => ({ ...a, source: "act" }));
  return [...rec, ...old].sort((a, b) => a.date.localeCompare(b.date));
}

/** Próximo día de camión (lunes, miércoles o viernes), desde hoy inclusive. */
export function nextTruckDay(today) {
  let k = today;
  for (let i = 0; i < 8; i++) {
    if ([1, 3, 5].includes(dow(k))) return k;
    k = addDays(k, 1);
  }
  return null;
}
