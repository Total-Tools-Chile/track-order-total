import PropTypes from "prop-types";
import StatusCard from "./ui/StatusCard";
import PanelSkeleton from "./ui/PanelSkeleton";
import { STATUS_TO_STEP } from "./TimeLineOrder";

const parseDate = (str) => {
  if (!str) return null;
  const d = new Date(str);
  if (!isNaN(d.getTime())) return d;
  // fallback: DD/MM/YYYY HH:mm:ss
  const parts = String(str).split(" ");
  const [dd, mm, yyyy] = (parts[0] || "").split("/");
  if (dd && mm && yyyy) {
    const time = parts[1] || "00:00:00";
    const parsed = new Date(`${yyyy}-${mm}-${dd}T${time}`);
    return isNaN(parsed.getTime()) ? null : parsed;
  }
  return null;
};

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

const humanizeDiff = (date) => {
  if (!date) return "sin registro";
  const mins = Math.floor((Date.now() - date.getTime()) / 60000);
  if (mins < 1) return "hace un momento";
  if (mins < 60) return plural(mins, "minuto", "minutos");
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return plural(hrs, "hora", "horas");
  return plural(Math.floor(hrs / 24), "día", "días");
};

const estimateEta = (step) => {
  switch (step) {
    case "En reparto":
      return "Hoy antes de las 21:00";
    case "En tránsito":
      return "1-2 días hábiles";
    case "Enviada":
      return "2-3 días hábiles";
    case "Procesada":
      return "2-4 días hábiles";
    case "Entregada":
      return "Entregado";
    default:
      return "En evaluación";
  }
};

const progressByStep = {
  Ordenada: 16,
  Procesada: 32,
  Enviada: 48,
  "En tránsito": 68,
  "En reparto": 88,
  Entregada: 100
};

const StatusSummary = ({ trackingData }) => {
  if (!trackingData) return <PanelSkeleton title="Estado operacional" rows={2} />;

  let step;
  let updatedText;

  if (trackingData?.provider === "bluexpress" && trackingData?.frontend) {
    const f = trackingData.frontend;
    step = (f.stepTitle || "Enviada").replace("En transito", "En tránsito");
    const parsed = parseDate(trackingData?.events?.[0]?.date || f.updatedAt);
    updatedText = `Última actualización: ${humanizeDiff(parsed)}`;
  } else {
    // Se asume que el primer evento es el más reciente.
    const latest = Array.isArray(trackingData) ? trackingData[0] : null;
    const estado = latest?.ULTIMO_ESTADO?.trim();
    step = STATUS_TO_STEP[estado] || "Enviada";
    const parsed = parseDate(latest?.FECHA);
    const isPlaceholderProcessed =
      !parsed && (estado === "Clasificado en Bodega" || step === "Procesada");
    updatedText = isPlaceholderProcessed
      ? "Procesada en bodega"
      : `Última actualización: ${humanizeDiff(parsed)}`;
  }

  return (
    <StatusCard
      status={step}
      updatedText={updatedText}
      etaLabel={step === "Entregada" ? "Estado" : "Compromiso estimado"}
      etaValue={estimateEta(step)}
      percent={progressByStep[step] || 24}
    />
  );
};

StatusSummary.propTypes = {
  trackingData: PropTypes.oneOfType([PropTypes.array, PropTypes.object])
};

export default StatusSummary;
