import { dow } from "./dates";

export const CATEGORIES = [
  "Depósito",
  "Salón",
  "Reposición",
  "Precios",
  "Ofertas",
  "Devoluciones",
  "Camión",
  "Supervisor",
  "Administración",
  "Otras",
];
export const PRIORITIES = ["alta", "media", "baja"];
export const PRIORITY_LABEL = { alta: "Alta", media: "Media", baja: "Baja" };
export const PRIORITY_WEIGHT = { alta: 0, media: 1, baja: 2 };
export const STATUSES = ["pendiente", "en proceso", "completada"];

const R = (key, name, description, category, priority, time = null) => ({
  key,
  name,
  description,
  category,
  priority,
  time,
});

// ── Todos los días ─────────────────────────────────────────────
const DAILY = [
  R(
    "dep-inicio",
    "Revisar estado y espacio del depósito",
    "Al comenzar la jornada.",
    "Depósito",
    "alta",
  ),
  R("salon-estado", "Revisar estado general del salón", "", "Salón", "media"),
  R(
    "repo-elementos",
    "Controlar desengrasante, trapo y changuito de repositores",
    "Verificar elementos y procedimientos indicados.",
    "Reposición",
    "media",
  ),
  R(
    "precios-nueva",
    "Controlar precios de la mercadería nueva",
    "",
    "Precios",
    "alta",
  ),
  R(
    "carteles-viejos",
    "Retirar carteles de precios anteriores",
    "",
    "Precios",
    "media",
  ),
  R("sin-precio", "Evitar productos sin precio", "", "Precios", "alta"),
  R(
    "cajita",
    "Productos nuevos a identificar en la cajita de la punta de góndola",
    "",
    "Reposición",
    "baja",
  ),
  R(
    "acomodo",
    "Acomodo del salón",
    "Realizar al mediodía.",
    "Salón",
    "media",
    "12:00",
  ),
  R(
    "cierre-deposito",
    "Control de orden del salón y depósito antes del cierre",
    "OBLIGATORIO todos los días, sin excepción.",
    "Depósito",
    "alta",
    "21:00",
  ),
  R(
    "fotos",
    "Fotos del salón y depósito enviadas al supervisor",
    "",
    "Supervisor",
    "media",
  ),
];

// ── Todos los días excepto domingos y feriados ──────────────────
const CIRCULAR = R(
  "circular",
  "Actualizar precios de circular",
  "Antes de las 19:00.",
  "Precios",
  "alta",
  "19:00",
);

// ── Lunes, miércoles y viernes ──────────────────────────────────
const TRUCK = [
  R(
    "camion-recepcion",
    "Recepción de camión y control del proceso de reposición",
    "",
    "Camión",
    "alta",
  ),
];

// ── Martes, jueves y sábados ────────────────────────────────────
const OFFERS = [
  R(
    "camion-listado",
    "Revisar listado del próximo camión",
    "",
    "Camión",
    "media",
  ),
  R("camion-calculo", "Calcular mercadería que llegará", "", "Camión", "media"),
  R(
    "camion-espacio",
    "Preparar espacio necesario en depósito",
    "",
    "Depósito",
    "media",
  ),
  R(
    "ofertas-manana",
    "Controlar ofertas por la mañana",
    "",
    "Ofertas",
    "media",
  ),
];

// ── Jueves ──────────────────────────────────────────────────────
const THURSDAY = [
  R("devol-jue", "Devoluciones", "", "Devoluciones", "alta"),
  R(
    "cartel-noche",
    "Cambio completo de cartelería de ofertas (noche)",
    "Tarea de alta prioridad.",
    "Ofertas",
    "alta",
    "22:00",
  ),
];

/**
 * Tareas recurrentes de una fecha.
 * franco: día de semana (0 = Dom … 6 = Sáb) que es franco esta semana, o null si no está definido.
 * Las devoluciones de fin de semana se asignan al día que NO es franco.
 */
export function recurringFor(dateKey, { holidays = [], franco = null } = {}) {
  const d = dow(dateKey);
  const list = [...DAILY];
  if (d !== 0 && !holidays.includes(dateKey)) list.push(CIRCULAR);
  if ([1, 3, 5].includes(d)) list.push(...TRUCK);
  if ([2, 4, 6].includes(d)) list.push(...OFFERS);
  if (d === 4) list.push(...THURSDAY);
  if ((d === 0 || d === 6) && franco !== d) {
    list.push(
      R(
        "devol-fin",
        "Devoluciones (según franco rotativo)",
        "Día de devoluciones de esta semana.",
        "Devoluciones",
        "media",
      ),
    );
  }
  return list;
}
