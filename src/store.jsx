import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
} from "react";
import { storage } from "./lib/storage";

const initial = {
  activities: [], // actividades extraordinarias / creadas por el usuario
  done: {}, // estado de tareas recurrentes: { "YYYY-MM-DD|clave": {status, completedAt, observations} }
  franco: {}, // { "YYYY-MM-DD(lunes)": 0|6|null }  franco rotativo por semana
  holidays: [], // feriados "YYYY-MM-DD"
  theme: "light",
};

function reducer(state, a) {
  switch (a.type) {
    case "UPDATE_ITEM": {
      const { item, patch } = a;
      if (item.source === "rec") {
        const key = `${item.date}|${item.recKey}`;
        return {
          ...state,
          done: {
            ...state.done,
            [key]: { ...(state.done[key] || {}), ...patch },
          },
        };
      }
      return {
        ...state,
        activities: state.activities.map((x) =>
          x.id === item.id ? { ...x, ...patch } : x,
        ),
      };
    }
    case "SAVE_ACTIVITY": {
      const exists = state.activities.some((x) => x.id === a.activity.id);
      return {
        ...state,
        activities: exists
          ? state.activities.map((x) =>
              x.id === a.activity.id ? a.activity : x,
            )
          : [...state.activities, a.activity],
      };
    }
    case "DELETE_ACTIVITY":
      return {
        ...state,
        activities: state.activities.filter((x) => x.id !== a.id),
      };
    case "SET_FRANCO":
      return { ...state, franco: { ...state.franco, [a.week]: a.dow } };
    case "SET":
      return { ...state, ...a.patch };
    case "REPLACE":
      return { ...initial, ...a.state };
    default:
      return state;
  }
}

const Ctx = createContext(null);

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, null, () => ({
    ...initial,
    ...storage.load(),
  }));
  const [toast, setToast] = useState(null);
  const [form, setForm] = useState(null); // { initial } | null
  const [detail, setDetail] = useState(null); // item | null

  useEffect(() => {
    storage.save(state);
  }, [state]);

  const notify = useCallback((msg) => setToast({ msg, id: Date.now() }), []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  const toggleItem = useCallback(
    (item) => {
      const was = item.status === "completada";
      dispatch({
        type: "UPDATE_ITEM",
        item,
        patch: {
          status: was ? "pendiente" : "completada",
          completedAt: was ? null : new Date().toISOString(),
        },
      });
      notify(was ? "Marcada como pendiente" : "✓ Actividad completada");
    },
    [notify],
  );

  const value = useMemo(
    () => ({
      state,
      dispatch,
      notify,
      toast,
      toggleItem,
      form,
      openForm: (init = null) => setForm({ initial: init }),
      closeForm: () => setForm(null),
      detail,
      openDetail: (item) => setDetail(item),
      closeDetail: () => setDetail(null),
    }),
    [state, toast, toggleItem, form, detail, notify],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useStore = () => useContext(Ctx);
