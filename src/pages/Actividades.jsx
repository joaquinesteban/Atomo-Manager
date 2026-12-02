import { useState } from "react";
import { Plus } from "lucide-react";
import { useStore } from "../store";
import { itemsInRange } from "../lib/engine";
import { addDays, todayKey } from "../lib/dates";
import { CATEGORIES, PRIORITIES, PRIORITY_LABEL, STATUSES } from "../lib/rules";
import { Card, TaskRow, Empty } from "../components/ui";

export default function Actividades() {
  const { state, toggleItem, openDetail, openForm } = useStore();
  const today = todayKey();
  const [from, setFrom] = useState(addDays(today, -7));
  const [to, setTo] = useState(addDays(today, 14));
  const [cat, setCat] = useState("");
  const [prio, setPrio] = useState("");
  const [st, setSt] = useState("");
  const [onlyExtra, setOnlyExtra] = useState(false);

  const items = itemsInRange(state, from, to).filter(
    (i) =>
      (!cat || i.category === cat) &&
      (!prio || i.priority === prio) &&
      (!st || i.status === st) &&
      (!onlyExtra || i.source === "act"),
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">Actividades</h1>
        <button className="btn-primary" onClick={() => openForm()}>
          <Plus size={16} />
          Nueva
        </button>
      </div>

      <Card>
        <div className="grid grid-cols-2 gap-2 lg:grid-cols-6">
          <div>
            <label className="label">Desde</label>
            <input
              type="date"
              className="input"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
            />
          </div>
          <div>
            <label className="label">Hasta</label>
            <input
              type="date"
              className="input"
              value={to}
              onChange={(e) => setTo(e.target.value)}
            />
          </div>
          <div>
            <label className="label">Categoría</label>
            <select
              className="input"
              value={cat}
              onChange={(e) => setCat(e.target.value)}
            >
              <option value="">Todas</option>
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Prioridad</label>
            <select
              className="input"
              value={prio}
              onChange={(e) => setPrio(e.target.value)}
            >
              <option value="">Todas</option>
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {PRIORITY_LABEL[p]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Estado</label>
            <select
              className="input"
              value={st}
              onChange={(e) => setSt(e.target.value)}
            >
              <option value="">Todos</option>
              {STATUSES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
          <label className="flex items-end gap-2 pb-2 text-sm">
            <input
              type="checkbox"
              checked={onlyExtra}
              onChange={(e) => setOnlyExtra(e.target.checked)}
            />{" "}
            Solo extraordinarias
          </label>
        </div>
      </Card>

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
          <Empty text="Sin actividades en el rango elegido." />
        )}
      </Card>
    </div>
  );
}
