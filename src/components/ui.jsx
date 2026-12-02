import { CheckCircle2, Circle, Clock, X } from "lucide-react";
import { PRIORITY_LABEL } from "../lib/rules";
import { fmtStamp } from "../lib/dates";

export const Card = ({ className = "", children }) => (
  <div
    className={`anim-up rounded-2xl border border-slate-200/70 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-5 ${className}`}
  >
    {children}
  </div>
);

export const SectionTitle = ({ title, action }) => (
  <div className="mb-3 flex items-center justify-between gap-2">
    <h2 className="text-sm font-semibold tracking-tight text-slate-700 dark:text-slate-200">
      {title}
    </h2>
    {action}
  </div>
);

const PRIO_CLS = {
  alta: "bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400",
  media: "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
  baja: "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400",
};
export const PriorityPill = ({ p }) => (
  <span
    className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${PRIO_CLS[p]}`}
  >
    {PRIORITY_LABEL[p]}
  </span>
);

export const Pill = ({ children, className = "" }) => (
  <span
    className={`rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300 ${className}`}
  >
    {children}
  </span>
);

export function ProgressBar({ value }) {
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
      <div
        className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-700"
        style={{ width: `${value}%` }}
      />
    </div>
  );
}

const TONES = {
  indigo:
    "bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400",
  emerald:
    "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400",
  amber: "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400",
  rose: "bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400",
};

export function StatCard({ icon: Icon, label, value, tone = "indigo", hint }) {
  return (
    <Card className="!p-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
          {label}
        </span>
        <span
          className={`grid h-8 w-8 place-items-center rounded-lg ${TONES[tone]}`}
        >
          <Icon size={16} />
        </span>
      </div>
      <p className="mt-3 text-2xl font-semibold tracking-tight">{value}</p>
      {hint && <p className="mt-0.5 text-xs text-slate-400">{hint}</p>}
    </Card>
  );
}

export function TaskRow({ item, onToggle, onOpen }) {
  const done = item.status === "completada";
  return (
    <div className="flex items-start gap-3 rounded-xl px-2 py-3 transition hover:bg-slate-50 dark:hover:bg-slate-800/60">
      <button
        onClick={() => onToggle(item)}
        aria-label={done ? "Marcar como pendiente" : "Marcar como realizada"}
        className={`mt-0.5 shrink-0 transition active:scale-90 ${done ? "text-emerald-500" : "text-slate-300 hover:text-indigo-500 dark:text-slate-600"}`}
      >
        {done ? <CheckCircle2 size={22} /> : <Circle size={22} />}
      </button>
      <button onClick={() => onOpen(item)} className="min-w-0 flex-1 text-left">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`text-sm font-medium ${done ? "text-slate-400 line-through" : ""}`}
          >
            {item.name}
          </span>
          <PriorityPill p={item.priority} />
          {item.source === "act" && <Pill>Extraordinaria</Pill>}
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
          <span>{item.category}</span>
          {item.time && (
            <span className="inline-flex items-center gap-1">
              <Clock size={12} />
              {item.time} hs
            </span>
          )}
          {item.status === "en proceso" && (
            <span className="font-medium text-amber-600">En proceso</span>
          )}
          {done && item.completedAt && (
            <span className="text-emerald-600">
              ✓ {fmtStamp(item.completedAt)}
            </span>
          )}
        </div>
        {item.observations && (
          <p className="mt-1 text-xs italic text-slate-400">
            📝 {item.observations}
          </p>
        )}
      </button>
    </div>
  );
}

export function Modal({ open, onClose, title, children }) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="anim-up max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-white p-5 shadow-xl dark:bg-slate-900 sm:max-w-lg sm:rounded-2xl"
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-base font-semibold">{title}</h3>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Cerrar"
          >
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export const Empty = ({ text }) => (
  <p className="py-8 text-center text-sm text-slate-400">{text}</p>
);
