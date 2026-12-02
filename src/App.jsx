import { useEffect, useState } from "react";
import { useStore } from "./store";
import Layout from "./components/Layout";
import { ActivityForm, ItemDetail } from "./components/ActivityForm";
import Dashboard from "./pages/Dashboard";
import Jornada from "./pages/Jornada";
import Semana from "./pages/Semana";
import Actividades from "./pages/Actividades";
import Historial from "./pages/Historial";
import Estadisticas from "./pages/Estadisticas";
import Configuracion from "./pages/Configuracion";

const PAGES = {
  dashboard: Dashboard,
  jornada: Jornada,
  semana: Semana,
  actividades: Actividades,
  historial: Historial,
  estadisticas: Estadisticas,
  config: Configuracion,
};

export default function App() {
  const { state, form, detail, toast, openForm } = useStore();
  const [page, setPage] = useState("dashboard");
  const Page = PAGES[page];

  useEffect(() => {
    document.documentElement.classList.toggle("dark", state.theme === "dark");
  }, [state.theme]);

  return (
    <Layout page={page} setPage={setPage} onAdd={() => openForm()}>
      <Page setPage={setPage} />
      {form && <ActivityForm />}
      {detail && <ItemDetail />}
      {toast && (
        <div
          key={toast.id}
          className="anim-up fixed bottom-24 left-1/2 z-[60] -translate-x-1/2 rounded-full bg-slate-900 px-4 py-2 text-sm text-white shadow-lg md:bottom-6"
        >
          {toast.msg}
        </div>
      )}
    </Layout>
  );
}
