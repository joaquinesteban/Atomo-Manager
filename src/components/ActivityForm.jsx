import { useState } from "react";
import { Trash2, Pencil } from "lucide-react";
import { useStore } from "../store";
import { CATEGORIES, PRIORITIES, PRIORITY_LABEL, STATUSES } from "../lib/rules";
import { todayKey, uid, fmtDay, fmtStamp } from "../lib/dates";
import { itemsForDate } from "../lib/engine";
import { Modal, PriorityPill, Pill } from "./ui";

const EMPTY = {
  name: "",
  description: "",
  category: "Otras",
  date: "",
  time: "",
  priority: "media",
  status: "pendiente",
  observations: "",
};

export function ActivityForm() {
  const { form, closeForm, dispatch, notify } = useStore();
  const init = form.initial || {};
  const editing = init.source === "act" ? init : null;
  const [v, setV] = useState(() =>
    editing
      ? { ...EMPTY, ...editing }
      : { ...EMPTY, date: init.date || todayKey() },
  );
  const set = (k) => (e) => setV((p) => ({ ...p, [k]: e.target.value }));

  const save = (e) => {
    e.preventDefault();
    if (!v.name.trim() || !v.date) return;
    const { source, ...rest } = v;
    const completedAt =
      v.status === "completada"
        ? v.completedAt || new Date().toISOString()
        : null;
    dispatch({
      type: "SAVE_ACTIVITY",
      activity: {
        ...rest,
        id: rest.id || uid(),
        name: rest.name.trim(),
        completedAt,
      },
    });
    notify(editing ? "Actividad actualizada" : "Actividad creada");
    closeForm();
  };

  const remove = () => {
    if (!window.confirm("¿Eliminar esta actividad?")) return;
    dispatch({ type: "DELETE_ACTIVITY", id: v.id });
    notify("Actividad eliminada");
    closeForm();
  };

  return (
    <Modal
      open
      onClose={closeForm}
      title={editing ? "Editar actividad" : "Nueva actividad"}
    >
      <form onSubmit={save} className="space-y-4">
        <div>
          <label className="label">Nombre *</label>
          <input
            className="input"
            value={v.name}
            onChange={set("name")}
            required
            placeholder="Ej: Control de ofertas"
          />
        </div>
        <div>
          <label className="label">Descripción</label>
          <textarea
            className="input"
            rows={2}
            value={v.description}
            onChange={set("description")}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Categoría</label>
            <select
              className="input"
              value={v.category}
              onChange={set("category")}
            >
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Prioridad</label>
            <select
              className="input"
              value={v.priority}
              onChange={set("priority")}
            >
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {PRIORITY_LABEL[p]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Fecha *</label>
            <input
              type="date"
              className="input"
              value={v.date}
              onChange={set("date")}
              required
            />
          </div>
          <div>
            <label className="label">Horario (opcional)</label>
            <input
              type="time"
              className="input"
              value={v.time}
              onChange={set("time")}
            />
          </div>
          <div className="col-span-2">
            <label className="label">Estado</label>
            <select className="input" value={v.status} onChange={set("status")}>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className="label">Observaciones</label>
          <textarea
            className="input"
            rows={2}
            value={v.observations}
            onChange={set("observations")}
          />
        </div>
        <div className="flex items-center justify-between gap-2 pt-2">
          {editing ? (
            <button type="button" onClick={remove} className="btn-danger">
              <Trash2 size={16} />
              Eliminar
            </button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <button type="button" onClick={closeForm} className="btn-ghost">
              Cancelar
            </button>
            <button className="btn-primary">Guardar</button>
          </div>
        </div>
      </form>
    </Modal>
  );
}

export function ItemDetail() {
  const { detail, closeDetail, state, dispatch, openForm, notify } = useStore();
  const live =
    itemsForDate(state, detail.date).find((i) => i.id === detail.id) || detail;
  const [obs, setObs] = useState(live.observations || "");

  const setStatus = (status) =>
    dispatch({
      type: "UPDATE_ITEM",
      item: live,
      patch: {
        status,
        completedAt: status === "completada" ? new Date().toISOString() : null,
      },
    });

  const saveObs = () => {
    dispatch({ type: "UPDATE_ITEM", item: live, patch: { observations: obs } });
    notify("Observaciones guardadas");
  };

  const remove = () => {
    if (!window.confirm("¿Eliminar esta actividad?")) return;
    dispatch({ type: "DELETE_ACTIVITY", id: live.id });
    notify("Actividad eliminada");
    closeDetail();
  };

  return (
    <Modal open onClose={closeDetail} title={live.name}>
      <div className="space-y-4 text-sm">
        <div className="flex flex-wrap gap-2">
          <Pill>{live.category}</Pill>
          <PriorityPill p={live.priority} />
          <Pill>{fmtDay(live.date)}</Pill>
          {live.time && <Pill>{live.time} hs</Pill>}
        </div>
        {live.description && (
          <p className="text-slate-500">{live.description}</p>
        )}

        <div>
          <p className="label">Estado</p>
          <div className="grid grid-cols-3 gap-2">
            {STATUSES.map((s) => (
              <button
                key={s}
                onClick={() => setStatus(s)}
                className={`rounded-xl border px-2 py-2 text-xs font-medium capitalize transition ${
                  live.status === s
                    ? "border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300"
                    : "border-slate-200 dark:border-slate-700"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
          {live.completedAt && (
            <p className="mt-2 text-xs text-emerald-600">
              Completada: {fmtStamp(live.completedAt)}
            </p>
          )}
        </div>

        <div>
          <label className="label">Observaciones</label>
          <textarea
            className="input"
            rows={3}
            value={obs}
            onChange={(e) => setObs(e.target.value)}
          />
          <button onClick={saveObs} className="btn-ghost mt-2">
            Guardar observaciones
          </button>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
          {live.source === "act" ? (
            <>
              <button
                onClick={() => {
                  closeDetail();
                  openForm(live);
                }}
                className="btn-ghost"
              >
                <Pencil size={16} />
                Editar
              </button>
              <button onClick={remove} className="btn-danger">
                <Trash2 size={16} />
                Eliminar
              </button>
            </>
          ) : (
            <span className="text-xs text-slate-400">
              Tarea recurrente del reglamento de salón
            </span>
          )}
        </div>
      </div>
    </Modal>
  );
}
