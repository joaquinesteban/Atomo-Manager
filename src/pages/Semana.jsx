import { useState } from "react";
import { ChevronLeft, ChevronRight, Check, Circle } from "lucide-react";
import { useStore } from "../store";
import { francoOf, itemsForDate, summarize } from "../lib/engine";
import {
  addDays,
  DAY_NAMES,
  dow,
  fmtShort,
  todayKey,
  weekStart,
} from "../lib/dates";
import { Card, ProgressBar } from "../components/ui";

// Clases completas (Tailwind no detecta clases generadas dinámicamente)
const TAG = {
  indigo:
    "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300",
  amber: "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300",
  emerald:
    "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300",
  violet:
    "bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-300",
  rose: "bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300",
};
const Tag = ({ children, tone }) => (
  <span
    className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${TAG[tone]}`}
  >
    {children}
  </span>
);

export default function Semana() {
  const { state, toggleItem, openDetail } = useStore();
  const [ref, setRef] = useState(todayKey());
  const ws = weekStart(ref);
  const days = Array.from({ length: 7 }, (_, i) => addDays(ws, i));
  const today = todayKey();
  const franco = francoOf(state, ws);
  const weekSum = summarize(days.flatMap((k) => itemsForDate(state, k)));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Calendario semanal
          </h1>
          <p className="text-sm text-slate-500">
            {fmtShort(ws)} – {fmtShort(addDays(ws, 6))}
            {franco !== null
              ? ` · Franco rotativo: ${DAY_NAMES[franco]}`
              : " · Franco sin definir"}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            className="btn-ghost"
            onClick={() => setRef(addDays(ws, -7))}
            aria-label="Semana anterior"
          >
            <ChevronLeft size={16} />
          </button>
          <button className="btn-ghost" onClick={() => setRef(today)}>
            Esta semana
          </button>
          <button
            className="btn-ghost"
            onClick={() => setRef(addDays(ws, 7))}
            aria-label="Semana siguiente"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <Card>
        <div className="flex items-center justify-between text-sm">
          <span>Cumplimiento semanal</span>
          <span className="font-semibold">
            {weekSum.completed}/{weekSum.total} · {weekSum.pct}%
          </span>
        </div>
        <div className="mt-2">
          <ProgressBar value={weekSum.pct} />
        </div>
      </Card>

      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-7">
        {days.map((k) => {
          const d = dow(k);
          const items = itemsForDate(state, k);
          const s = summarize(items);
          const isToday = k === today;
          return (
            <Card
              key={k}
              className={`!p-3 ${isToday ? "ring-2 ring-indigo-500" : ""}`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold">{DAY_NAMES[d]}</p>
                  <p className="text-xs text-slate-400">{fmtShort(k)}</p>
                </div>
                <span className="text-xs font-medium text-slate-500">
                  {s.completed}/{s.total}
                </span>
              </div>

              <div className="mt-2 flex flex-wrap gap-1">
                {[1, 3, 5].includes(d) && <Tag tone="indigo">Camión</Tag>}
                {[2, 4, 6].includes(d) && (
                  <Tag tone="amber">Control ofertas</Tag>
                )}
                {d !== 0 && <Tag tone="emerald">Circular</Tag>}
                {(d === 0 || d === 6) &&
                  (franco === d ? (
                    <Tag tone="rose">Franco</Tag>
                  ) : (
                    <Tag tone="violet">Devoluciones</Tag>
                  ))}
              </div>

              <div className="mt-2">
                <ProgressBar value={s.pct} />
              </div>

              <div className="mt-2 space-y-1">
                {items.map((i) => {
                  const done = i.status === "completada";
                  return (
                    <div key={i.id} className="flex items-start gap-2 text-xs">
                      <button
                        onClick={() => toggleItem(i)}
                        aria-label="Marcar"
                        className={`mt-0.5 shrink-0 ${done ? "text-emerald-500" : "text-slate-300 dark:text-slate-600"}`}
                      >
                        {done ? <Check size={14} /> : <Circle size={14} />}
                      </button>
                      <button
                        onClick={() => openDetail(i)}
                        className={`text-left leading-snug ${done ? "text-slate-400 line-through" : ""}`}
                      >
                        {i.name}
                      </button>
                    </div>
                  );
                })}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
