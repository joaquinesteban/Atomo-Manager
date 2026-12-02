import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  Circle,
  Plus,
  Truck,
} from "lucide-react";
import { useStore } from "../store";
import {
  itemsForDate,
  itemsInRange,
  nextTruckDay,
  overdueItems,
  summarize,
} from "../lib/engine";
import {
  addDays,
  fmtDay,
  fmtShort,
  greeting,
  todayKey,
  weekStart,
} from "../lib/dates";
import {
  Card,
  SectionTitle,
  StatCard,
  ProgressBar,
  TaskRow,
  Empty,
} from "../components/ui";

export default function Dashboard() {
  const { state, toggleItem, openDetail, openForm } = useStore();
  const today = todayKey();
  const items = itemsForDate(state, today);
  const s = summarize(items);
  const overdue = overdueItems(state, today);
  const next = items.find((i) => i.status !== "completada");
  const truck = nextTruckDay(today);
  const ws = weekStart(today);
  const week = summarize(itemsInRange(state, ws, addDays(ws, 6)));
  const pending = items.filter((i) => i.status !== "completada").slice(0, 6);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm capitalize text-slate-500">{fmtDay(today)}</p>
          <h1 className="text-2xl font-semibold tracking-tight">
            {greeting()}
          </h1>
        </div>
        <button className="btn-primary" onClick={() => openForm()}>
          <Plus size={16} />
          Agregar actividad
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard icon={CalendarDays} label="Programadas hoy" value={s.total} />
        <StatCard
          icon={CheckCircle2}
          label="Completadas"
          value={s.completed}
          tone="emerald"
        />
        <StatCard
          icon={Circle}
          label="Pendientes"
          value={s.pending}
          tone="amber"
        />
        <StatCard
          icon={AlertTriangle}
          label="Vencidas"
          value={overdue.length}
          tone="rose"
          hint="Últimos 7 días"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <SectionTitle title="Cumplimiento diario" />
          <p className="text-4xl font-semibold tracking-tight">{s.pct}%</p>
          <div className="mt-3">
            <ProgressBar value={s.pct} />
          </div>
        </Card>

        <Card>
          <SectionTitle title="Próxima actividad prioritaria" />
          {next ? (
            <>
              <p className="font-medium">{next.name}</p>
              <p className="mt-1 text-xs text-slate-500">
                {next.category}
                {next.time ? ` · ${next.time} hs` : ""}
              </p>
              <button
                className="btn-ghost mt-3"
                onClick={() => openDetail(next)}
              >
                Ver detalle
              </button>
            </>
          ) : (
            <Empty text="¡Todo completado por hoy!" />
          )}
        </Card>

        <Card>
          <SectionTitle title="Próximo día de camión" />
          {truck ? (
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
                <Truck size={20} />
              </span>
              <div>
                <p className="font-medium capitalize">
                  {truck === today ? "Hoy" : fmtDay(truck)}
                </p>
                <p className="text-xs text-slate-500">
                  Recepción y control de reposición
                </p>
              </div>
            </div>
          ) : (
            <Empty text="Sin días de camión" />
          )}
        </Card>

        <Card className="lg:col-span-2">
          <SectionTitle
            title="Progreso semanal"
            action={
              <span className="text-xs text-slate-400">
                {fmtShort(ws)} – {fmtShort(addDays(ws, 6))}
              </span>
            }
          />
          <div className="flex items-center justify-between text-sm">
            <span>
              {week.completed} de {week.total} completadas
            </span>
            <span className="font-semibold">{week.pct}%</span>
          </div>
          <div className="mt-2">
            <ProgressBar value={week.pct} />
          </div>
        </Card>

        <Card>
          <SectionTitle title="Vencidas" />
          {overdue.length ? (
            overdue.slice(0, 3).map((i) => (
              <div key={i.id} className="py-1 text-sm">
                <span className="text-rose-600">{fmtShort(i.date)}</span> ·{" "}
                {i.name}
              </div>
            ))
          ) : (
            <Empty text="No hay actividades vencidas" />
          )}
        </Card>
      </div>

      <Card className="!p-2">
        <div className="px-3 pt-2">
          <SectionTitle title="Pendientes de hoy" />
        </div>
        {pending.length ? (
          pending.map((i) => (
            <TaskRow
              key={i.id}
              item={i}
              onToggle={toggleItem}
              onOpen={openDetail}
            />
          ))
        ) : (
          <Empty text="Todo al día ✔" />
        )}
      </Card>
    </div>
  );
}
