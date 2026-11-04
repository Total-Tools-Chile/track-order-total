import PropTypes from "prop-types";
import Panel from "./ui/Panel";
import PanelSkeleton from "./ui/PanelSkeleton";
import MilestoneStepper from "./ui/MilestoneStepper";

// Mapea los estados del courier (Pullman / Chilexpress normalizado) a las etapas comunes.
// eslint-disable-next-line react-refresh/only-export-components
export const STATUS_TO_STEP = {
  Venta: "Ordenada",
  "Clasificado en Bodega": "Procesada",
  "Recepcionado en Agencia": "Enviada",
  "En proceso de despacho": "Enviada",
  "Procesando para envio": "Enviada",
  "En Viaje entre regiones": "En tránsito",
  "Recepcionado en lugar de entrega": "En reparto",
  "Clasificado en bodega para reparto": "En reparto",
  "En proceso de reparto": "En reparto",
  "En reparto": "En reparto",
  Entregado: "Entregada"
};

const STEPS = [
  { title: "Ordenada", description: "La orden ha sido realizada." },
  { title: "Procesada", description: "La orden está siendo procesada." },
  { title: "Enviada", description: "La orden ha sido enviada." },
  { title: "En tránsito", description: "La orden está en tránsito." },
  { title: "En reparto", description: "La orden está en reparto." },
  { title: "Entregada", description: "La orden ha sido entregada." }
];
const STEP_ORDER = STEPS.map((s) => s.title);

const getLatestStepIndex = (events) =>
  (Array.isArray(events) ? events : []).reduce((best, event) => {
    const step = STATUS_TO_STEP[String(event?.ULTIMO_ESTADO || "").trim()];
    return Math.max(best, STEP_ORDER.indexOf(step));
  }, 0);

const PANEL_ASIDE = "Esta secuencia resume el punto exacto en el que va tu envío.";

const TimeLineOrder = ({ trackingData }) => {
  if (!trackingData) {
    return <PanelSkeleton title="Ruta operativa" aside={PANEL_ASIDE} rows={2} />;
  }

  const isBluex = trackingData?.provider === "bluexpress" && trackingData?.frontend;
  const currentIdx = isBluex
    ? Number(trackingData.frontend.stepIndex || 0)
    : getLatestStepIndex(trackingData);

  const steps = STEPS.map((s, idx) => ({
    key: s.title,
    ...s,
    reached: idx <= currentIdx,
    current: idx === currentIdx
  }));

  return (
    <Panel title="Ruta operativa" aside={PANEL_ASIDE}>
      <h3 className="tt-subtitle">Hitos del despacho</h3>
      <MilestoneStepper steps={steps} />
    </Panel>
  );
};

TimeLineOrder.propTypes = {
  trackingData: PropTypes.oneOfType([PropTypes.array, PropTypes.object])
};

export default TimeLineOrder;
