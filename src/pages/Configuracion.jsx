import { useState } from "react";
import { Download, Moon, Sun, Trash2, X } from "lucide-react";
import { useStore } from "../store";
import {
  addDays,
  DAY_NAMES,
  fmtShort,
  todayKey,
  weekStart,
} from "../lib/dates";
import { Card, SectionTitle, Empty } from "../components/ui";

export default function Configuracion() {
  const { state, dispatch, notify } = useStore();
  const [hol, setHol] = useState("");
  const ws0 = weekStart(todayKey());
  const weeks = Array.from({ length: 6 }, (_, i) => addDays(ws0, i * 7));

  const setTheme = (t) => dispatch({ type: "SET", patch: { theme: t } });
  const setFranco = (w, v) => {
    dispatch({ type: "SET_FRANCO", week: w, dow: v === "" ? null : Number(v) });
    notify("Franco actualizado");
  };
  const addHoliday = () => {
    if (!hol || state.holidays.includes(hol)) return;
    dispatch({
      type: "SET",
      patch: { holidays: [...state.holidays, hol].sort() },
    });
    setHol("");
    notify("Feriado agregado");
  };
  const removeHoliday = (d) =>
    dispatch({
      type: "SET",
      patch: { holidays: state.holidays.filter((x) => x !== d) },
    });
  const exportData = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: "application/json",
    });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `atomo-respaldo-${todayKey()}.json`;
    a.click();
  };
  const resetAll = () => {
    if (
      !window.confirm(
        "¿Borrar todos los datos? Esta acción no se puede deshacer.",
      )
    )
      return;
    dispatch({ type: "REPLACE", state: {} });
    notify("Datos borrados");
  };

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-semibold tracking-tight">Configuración</h1>

      <Card>
        <SectionTitle title="Apariencia" />
        <div className="inline-flex rounded-xl border border-slate-200 p-1 dark:border-slate-700">
          <button
            onClick={() => setTheme("light")}
            className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm ${state.theme !== "dark" ? "bg-indigo-600 text-white" : ""}`}
          >
            <Sun size={14} />
            Claro
          </button>
          <button
            onClick={() => setTheme("dark")}
            className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm ${state.theme === "dark" ? "bg-indigo-600 text-white" : ""}`}
          >
            <Moon size={14} />
            Oscuro
          </button>
        </div>
      </Card>

      <Card>
        <SectionTitle title="Francos rotativos por semana" />
        <p className="mb-3 text-xs text-slate-500">
          Definí qué día de fin de semana es tu franco. El otro día se asigna a
          devoluciones.
        </p>
        <div className="space-y-2">
          {weeks.map((w) => {
            const v = state.franco[w];
            return (
              <div
                key={w}
                className="flex items-center justify-between gap-3 text-sm"
              >
                <span>Semana del {fmtShort(w)}</span>
                <select
                  className="input max-w-[180px]"
                  value={v === undefined || v === null ? "" : String(v)}
                  onChange={(e) => setFranco(w, e.target.value)}
                >
                  <option value="">Sin definir</option>
                  <option value="6">Franco {DAY_NAMES[6]}</option>
                  <option value="0">Franco {DAY_NAMES[0]}</option>
                </select>
              </div>
            );
          })}
        </div>
      </Card>

      <Card>
        <SectionTitle title="Feriados (no se carga circular)" />
        <div className="flex gap-2">
          <input
            type="date"
            className="input"
            value={hol}
            onChange={(e) => setHol(e.target.value)}
          />
          <button className="btn-ghost" onClick={addHoliday}>
            Agregar
          </button>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {state.holidays.length ? (
            state.holidays.map((d) => (
              <span
                key={d}
                className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs dark:bg-slate-800"
              >
                {fmtShort(d)}
                <button onClick={() => removeHoliday(d)} aria-label="Quitar">
                  <X size={12} />
                </button>
              </span>
            ))
          ) : (
            <Empty text="Sin feriados cargados" />
          )}
        </div>
      </Card>

      <Card>
        <SectionTitle title="Datos" />
        <div className="flex flex-wrap gap-2">
          <button className="btn-ghost" onClick={exportData}>
            <Download size={16} />
            Exportar respaldo (JSON)
          </button>
          <button className="btn-danger" onClick={resetAll}>
            <Trash2 size={16} />
            Borrar todos los datos
          </button>
        </div>
        <p className="mt-3 text-xs text-slate-400">
          Los datos se guardan automáticamente en este navegador (LocalStorage).
        </p>
      </Card>
    </div>
  );
}
