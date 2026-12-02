import { useState } from "react";
import { AlertTriangle, ChevronLeft, ChevronRight } from "lucide-react";
import { useStore } from "../store";
import { itemsForDate, summarize } from "../lib/engine";
import { addDays, fmtDay, todayKey } from "../lib/dates";
import { CATEGORIES, PRIORITIES, PRIORITY_LABEL, STATUSES } from "../lib/rules";
import { Card, ProgressBar, TaskRow, Empty } from "../components/ui";

export default function Jornada() {
  const { state, toggleItem, openDetail } = useStore();
  const [date, setDate] = useState(todayKey());
  const [cat, setCat] = useState("");
  const [prio, setPrio] = useState("");
  const [st, setSt] = useState("");

  const all = itemsForDate(state, date);
  const s = summarize(all);
  const items = all.filter(
    (i) =>
      (!cat || i.category === cat) &&
      (!prio || i.priority === prio) &&
      (!st || i.status === st),
  );
  const closing = all.find((i) => i.recKey === "cierre-deposito");
  const closingPending =
    date === todayKey() && closing && closing.status !== "completada";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Mi jornada</h1>
          <p className="text-sm capitalize text-slate-500">{fmtDay(date)}</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            className="btn-ghost"
            onClick={() => setDate(addDays(date, -1))}
            aria-label="Día anterior"
          >
            <ChevronLeft size={16} />
          </button>
          <button className="btn-ghost" onClick={() => setDate(todayKey())}>
            Hoy
          </button>
          <button
            className="btn-ghost"
            onClick={() => setDate(addDays(date, 1))}
            aria-label="Día siguiente"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {closingPending && (
        <div className="anim-up flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
          <AlertTriangle size={18} className="mt-0.5 shrink-0" />
          <p>
            <b>Control obligatorio pendiente:</b> orden del salón y depósito
            antes del cierre.
          </p>
        </div>
      )}

      <Card>
        <div className="flex items-center justify-between text-sm">
          <span>
            {s.completed} de {s.total} completadas
          </span>
          <span className="font-semibold">{s.pct}%</span>
        </div>
        <div className="mt-2">
          <ProgressBar value={s.pct} />
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        <select
          className="input"
          value={cat}
          onChange={(e) => setCat(e.target.value)}
        >
          <option value="">Todas las categorías</option>
          {CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select
          className="input"
          value={prio}
          onChange={(e) => setPrio(e.target.value)}
        >
          <option value="">Todas las prioridades</option>
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {PRIORITY_LABEL[p]}
            </option>
          ))}
        </select>
        <select
          className="input"
          value={st}
          onChange={(e) => setSt(e.target.value)}
        >
          <option value="">Todos los estados</option>
          {STATUSES.map((x) => (
            <option key={x} value={x}>
              {x}
            </option>
          ))}
        </select>
      </div>

      <Card className="!p-2">
        {items.length ? (
          items.map((i) => (
            <TaskRow
              key={i.id}
              item={i}
              onToggle={toggleItem}
              onOpen={openDetail}
            />
          ))
        ) : (
          <Empty text="No hay actividades con esos filtros." />
        )}
      </Card>
    </div>
  );
}
