import {
  LayoutDashboard,
  ListChecks,
  CalendarDays,
  ListTodo,
  History,
  BarChart3,
  Settings,
  Plus,
} from "lucide-react";

export const NAV = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "jornada", label: "Mi jornada", icon: ListChecks },
  { id: "semana", label: "Semana", icon: CalendarDays },
  { id: "actividades", label: "Actividades", icon: ListTodo },
  { id: "historial", label: "Historial", icon: History },
  { id: "estadisticas", label: "Estadísticas", icon: BarChart3 },
  { id: "config", label: "Config.", icon: Settings },
];

export default function Layout({ page, setPage, onAdd, children }) {
  return (
    <div className="min-h-screen md:flex">
      {/* Sidebar (escritorio) */}
      <aside className="fixed inset-y-0 hidden w-60 flex-col border-r border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 md:flex">
        <div className="mb-6 flex items-center gap-2 px-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 font-bold text-white">
            A
          </span>
          <div>
            <p className="text-sm font-semibold">Átomo Manager</p>
            <p className="text-xs text-slate-400">Jefe de salón</p>
          </div>
        </div>
        <nav className="space-y-1">
          {NAV.map((n) => (
            <button
              key={n.id}
              onClick={() => setPage(n.id)}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                page === n.id
                  ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300"
                  : "text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              }`}
            >
              <n.icon size={18} />
              {n.label}
            </button>
          ))}
        </nav>
      </aside>

      <main className="min-w-0 flex-1 pb-28 md:ml-60 md:pb-10">
        <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6 lg:px-8">
          {children}
        </div>
      </main>

      {/* Navegación inferior (móvil) */}
      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-7 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur dark:border-slate-800 dark:bg-slate-900/95 md:hidden">
        {NAV.map((n) => (
          <button
            key={n.id}
            onClick={() => setPage(n.id)}
            className={`flex flex-col items-center gap-0.5 py-2 text-[10px] font-medium ${
              page === n.id
                ? "text-indigo-600 dark:text-indigo-400"
                : "text-slate-400"
            }`}
          >
            <n.icon size={18} />
            <span className="truncate">{n.label}</span>
          </button>
        ))}
      </nav>

      {/* Botón flotante */}
      <button
        onClick={onAdd}
        aria-label="Nueva actividad"
        className="fixed bottom-20 right-4 z-40 grid h-14 w-14 place-items-center rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 transition active:scale-95 md:bottom-8 md:right-8"
      >
        <Plus size={24} />
      </button>
    </div>
  );
}
