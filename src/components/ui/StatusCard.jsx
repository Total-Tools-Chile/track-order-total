import PropTypes from "prop-types";
import Panel from "./Panel";

/** Panel "Estado operacional": estado grande, última actualización, ETA y barra de avance. */
const StatusCard = ({
  title = "Estado operacional",
  status,
  updatedText,
  etaLabel,
  etaValue,
  etaHint,
  percent,
  tone
}) => (
  <Panel title={title} bodyClassName={`tt-status${tone ? ` tt-status--${tone}` : ""}`}>
    <div className="tt-status__main">
      <div className="tt-status__value">{status}</div>
      {updatedText ? <div className="tt-status__updated">{updatedText}</div> : null}
    </div>
    <div className="tt-status__eta">
      <div className="tt-tile__label">{etaLabel}</div>
      <div className="tt-tile__value">{etaValue}</div>
      {etaHint ? <div className="tt-status__hint">{etaHint}</div> : null}
    </div>
    <div
      className="tt-status__bar"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
    >
      <span style={{ width: `${Math.max(0, Math.min(100, percent))}%` }} />
    </div>
  </Panel>
);

StatusCard.propTypes = {
  title: PropTypes.node,
  status: PropTypes.node.isRequired,
  updatedText: PropTypes.node,
  etaLabel: PropTypes.node,
  etaValue: PropTypes.node,
  etaHint: PropTypes.node,
  percent: PropTypes.number.isRequired,
  tone: PropTypes.oneOf(["danger", "warning"])
};

export default StatusCard;
