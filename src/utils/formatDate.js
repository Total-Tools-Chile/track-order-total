import moment from "moment";

const FORMATS = [
  moment.ISO_8601,
  "DD/MM/YYYY HH:mm:ss",
  "DD/MM/YYYY HH:mm",
  "DD/MM/YYYY",
  "DD-MM-YYYY HH:mm:ss",
  "DD-MM-YYYY HH:mm",
  "YYYY-MM-DD HH:mm:ss"
];

/** Fecha legible "DD/MM/YYYY HH:mm"; si no se reconoce el formato, devuelve el texto original. */
export function formatDateTime(value) {
  if (!value) return "";
  const m = moment(value, FORMATS, true);
  return m.isValid() ? m.format("DD/MM/YYYY HH:mm") : String(value);
}
