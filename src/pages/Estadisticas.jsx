import { Activity, Layers, Percent, CheckCircle2 } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from "recharts";
import { useStore } from "../store";
import { itemsForDate, itemsInRange, summarize } from "../lib/engine";
import {
  addDays,
  addMonths,
  fmtMonth,
  fmtShort,
  monthEnd,
  monthStart,
  todayKey,
  weekStart,
} from "../lib/dates";
import { Card, SectionTitle, StatCard } from "../components/ui";

const C = { ok: "#10b981", pend: "#f59e0b", ind: "#6366f1" };
const TT = {
  borderRadius: 12,
  border: "none",
  fontSize: 12,
  boxShadow: "0 4px 20px rgba(0,0,0,.1)",
};

export default function Estadisticas() {
  const { state } = useStore();
  const today = todayKey();

  const daily = Array.from({ length: 14 }, (_, i) => {
    const k = addDays(today, i - 13);
    const s = summarize(itemsForDate(state, k));
    return {
      name: fmtShort(k),
      completadas: s.completed,
      pendientes: s.pending,
      pct: s.pct,
    };
  });

  const weeks = Array.from({ length: 4 }, (_, i) => {
    const w = weekStart(addDays(today, -7 * (3 - i)));
    const s = summarize(itemsInRange(state, w, addDays(w, 6)));
    return {
      name: `Sem. ${fmtShort(w)}`,
      completadas: s.completed,
      pendientes: s.pending,
      pct: s.pct,
    };
  });

  const months = Array.from({ length: 6 }, (_, i) => {
    const m = addMonths(monthStart(today), i - 5);
    const s = summarize(itemsInRange(state, monthStart(m), monthEnd(m)));
    return {
      name: fmtMonth(m).split(" ")[0],
      cumplimiento: s.pct,
      completadas: s.completed,
    };
  });

  const last30 = summarize(itemsInRange(state, addDays(today, -29), today));
  const pie = [
    { name: "Completadas", value: last30.completed },
    { name: "Pendientes", value: last30.pending },
  ];
  const extra30 = state.activities.filter(
    (a) => a.date >= addDays(today, -29) && a.date <= today,
  ).length;

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-semibold tracking-tight">Estadísticas</h1>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          icon={CheckCircle2}
          label="Completadas (30 días)"
          value={last30.completed}
          tone="emerald"
        />
        <StatCard
          icon={Percent}
          label="Cumplimiento (30 días)"
          value={`${last30.pct}%`}
        />
        <StatCard
          icon={Layers}
          label="Extraordinarias (30 días)"
          value={extra30}
          tone="amber"
        />
        <StatCard
          icon={Activity}
          label="Extraordinarias (total)"
          value={state.activities.length}
          tone="rose"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <SectionTitle title="Completadas por día (14 días)" />
          <div className="h-64">
            <ResponsiveContainer>
              <BarChart data={daily}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="name" fontSize={11} />
                <YAxis fontSize={11} allowDecimals={false} />
                <Tooltip contentStyle={TT} />
                <Bar dataKey="completadas" fill={C.ok} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <SectionTitle title="Completadas vs. pendientes (30 días)" />
          <div className="h-64">
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={pie}
                  dataKey="value"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={3}
                >
                  <Cell fill={C.ok} />
                  <Cell fill={C.pend} />
                </Pie>
                <Tooltip contentStyle={TT} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <SectionTitle title="Comparación entre semanas" />
          <div className="h-64">
            <ResponsiveContainer>
              <BarChart data={weeks}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="name" fontSize={11} />
                <YAxis fontSize={11} allowDecimals={false} />
                <Tooltip contentStyle={TT} />
                <Legend />
                <Bar dataKey="completadas" fill={C.ok} radius={[6, 6, 0, 0]} />
                <Bar dataKey="pendientes" fill={C.pend} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <SectionTitle title="Evolución mensual de cumplimiento (%)" />
          <div className="h-64">
            <ResponsiveContainer>
              <LineChart data={months}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="name" fontSize={11} />
                <YAxis fontSize={11} domain={[0, 100]} />
                <Tooltip contentStyle={TT} />
                <Line
                  type="monotone"
                  dataKey="cumplimiento"
                  stroke={C.ind}
                  strokeWidth={3}
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card>
        <SectionTitle title="Cumplimiento diario (%) – últimos 14 días" />
        <div className="h-56">
          <ResponsiveContainer>
            <LineChart data={daily}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
              <XAxis dataKey="name" fontSize={11} />
              <YAxis fontSize={11} domain={[0, 100]} />
              <Tooltip contentStyle={TT} />
              <Line
                type="monotone"
                dataKey="pct"
                stroke={C.ind}
                strokeWidth={2}
                dot={false}
                name="%"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}
