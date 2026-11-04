import PropTypes from "prop-types";

/** Lista vertical de hitos: punto teal + título en mayúsculas + líneas de detalle. */
const EventTimeline = ({ events, emptyText = "Aún no hay eventos registrados." }) => {
  if (!events.length) return <p className="tt-text tt-text--small">{emptyText}</p>;
  return (
    <ol className="tt-events">
      {events.map((ev, idx) => (
        <li key={ev.key || idx} className={`tt-events__item tt-events__item--${ev.tone || "default"}`}>
          <span className="tt-events__dot" />
          <div>
            <div className="tt-events__title">{ev.title}</div>
            {(ev.meta || []).filter(Boolean).map((line, i) => (
              <div key={i} className="tt-events__meta">
                {line}
              </div>
            ))}
          </div>
        </li>
      ))}
    </ol>
  );
};

EventTimeline.propTypes = {
  events: PropTypes.arrayOf(
    PropTypes.shape({
      key: PropTypes.string,
      title: PropTypes.node,
      meta: PropTypes.arrayOf(PropTypes.node),
      tone: PropTypes.oneOf(["default", "success", "warning", "muted", "info"])
    })
  ).isRequired,
  emptyText: PropTypes.node
};

export default EventTimeline;
