import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useStore } from "../store";
import { itemsForDate, summarize } from "../lib/engine";
import {
  addDays,
  addMonths,
  fmtDay,
  fmtMonth,
  fmtShort,
  monthEnd,
  monthStart,
  todayKey,
  weekStart,
} from "../lib/dates";
import { Card, TaskRow, Empty, ProgressBar } from "../components/ui";

const MODES = {
  dia: {
    label: "Día",
    range: (k) => [k, k],
    step: (k, n) => addDays(k, n),
    title: (k) => fmtDay(k),
  },
  semana: {
    label: "Semana",
    range: (k) => [weekStart(k), addDays(weekStart(k), 6)],
    step: (k, n) => addDays(k, 7 * n),
    title: (k) =>
      `${fmtShort(weekStart(k))} – ${fmtShort(addDays(weekStart(k), 6))}`,
  },
  mes: {
    label: "Mes",
    range: (k) => [monthStart(k), monthEnd(k)],
    step: (k, n) => addMonths(k, n),
    title: (k) => fmtMonth(k),
  },
};

export default function Historial() {
  const { state, toggleItem, openDetail } = useStore();
  const [mode, setMode] = useState("dia");
  const [ref, setRef] = useState(todayKey());
  const [status, setStatus] = useState("todas");
  const M = MODES[mode];
  const [from, to] = M.range(ref);

  const days = [];
  for (let k = from; k <= to; k = addDays(k, 1)) days.push(k);

  const sum = summarize(days.flatMap((k) => itemsForDate(state, k)));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Historial</h1>
          <p className="text-sm capitalize text-slate-500">{M.title(ref)}</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl border border-slate-200 p-1 dark:border-slate-700">
            {Object.entries(MODES).map(([id, m]) => (
              <button
                key={id}
                onClick={() => setMode(id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium ${mode === id ? "bg-indigo-600 text-white" : "text-slate-500"}`}
              >
                {m.label}
              </button>
            ))}
          </div>
          <button
            className="btn-ghost"
            onClick={() => setRef(M.step(ref, -1))}
            aria-label="Anterior"
          >
            <ChevronLeft size={16} />
          </button>
          <button className="btn-ghost" onClick={() => setRef(todayKey())}>
            Hoy
          </button>
          <button
            className="btn-ghost"
            onClick={() => setRef(M.step(ref, 1))}
            aria-label="Siguiente"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <Card>
        <div className="flex items-center justify-between text-sm">
          <span>
            {sum.completed} completadas · {sum.pending} pendientes
          </span>
          <span className="font-semibold">{sum.pct}%</span>
        </div>
        <div className="mt-2">
          <ProgressBar value={sum.pct} />
        </div>
        <select
          className="input mt-3 sm:w-56"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="todas">Todas</option>
          <option value="completada">Solo completadas</option>
          <option value="pendiente">Solo pendientes</option>
        </select>
      </Card>

      {days.map((k) => {
        const its = itemsForDate(state, k).filter((i) =>
          status === "todas"
            ? true
            : status === "completada"
              ? i.status === "completada"
              : i.status !== "completada",
        );
        if (!its.length) return null;
        const s = summarize(its);
        return (
          <Card key={k} className="!p-2">
            <div className="flex items-center justify-between px-3 pt-2">
              <p className="text-sm font-semibold capitalize">{fmtDay(k)}</p>
              <span className="text-xs text-slate-500">
                {s.completed}/{s.total} · {s.pct}%
              </span>
            </div>
            {its.map((i) => (
              <TaskRow
                key={i.id}
                item={i}
                onToggle={toggleItem}
                onOpen={openDetail}
              />
            ))}
          </Card>
        );
      })}
      {!days.some((k) => itemsForDate(state, k).length) && (
        <Empty text="Sin registros en este período." />
      )}
    </div>
  );
}
