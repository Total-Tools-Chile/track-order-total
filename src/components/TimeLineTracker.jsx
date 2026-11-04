import PropTypes from "prop-types";
import Panel from "./ui/Panel";
import PanelSkeleton from "./ui/PanelSkeleton";
import TealCollapse from "./ui/TealCollapse";
import EventTimeline from "./ui/EventTimeline";
import { formatDateTime } from "../utils/formatDate";

const toEvents = (trackingData) => {
  const isBluex = trackingData?.provider === "bluexpress" && trackingData?.frontend;
  const items = isBluex
    ? trackingData?.events?.length
      ? trackingData.events
      : Array.isArray(trackingData?.frontend?.steps)
        ? trackingData.frontend.steps
        : []
    : Array.isArray(trackingData)
      ? trackingData
      : [];

  return items.map((item, idx) => {
    const title = isBluex ? item?.title || item?.status : item?.ULTIMO_ESTADO;
    const date = isBluex ? item?.date || item?.updatedAt : item?.FECHA;
    const place = isBluex ? item?.location || item?.agency : item?.ULTIMA_AGENCIA;
    return {
      key: item?.key || String(idx),
      title: String(title || "Evento registrado").trim(),
      meta: [formatDateTime(date), place]
    };
  });
};

const TimeLineTracker = ({ trackingData }) => {
  if (!trackingData) {
    return <PanelSkeleton title="Bitácora del courier" aside="Eventos de transporte" />;
  }

  return (
    <Panel title="Bitácora del courier" aside="Eventos de transporte">
      <TealCollapse
        title="Seguimiento paso a paso"
        subtitle="Si el courier demora en propagar hitos, aquí seguirás viendo el último evento operativo disponible."
      >
        <div className="tt-scroll">
          <EventTimeline events={toEvents(trackingData)} />
        </div>
      </TealCollapse>
    </Panel>
  );
};

TimeLineTracker.propTypes = {
  trackingData: PropTypes.oneOfType([PropTypes.array, PropTypes.object])
};

export default TimeLineTracker;
