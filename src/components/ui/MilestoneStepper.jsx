import PropTypes from "prop-types";

/**
 * Stepper del diseño: círculos teal (alcanzado) / gris (pendiente) unidos por líneas.
 * Horizontal en desktop, vertical en móvil (lo resuelve el CSS).
 */
const MilestoneStepper = ({ steps }) => (
  <ol className="tt-steps">
    {steps.map((step, idx) => {
      const nextReached = Boolean(steps[idx + 1]?.reached);
      const classes = [
        "tt-steps__item",
        step.reached ? "is-reached" : "",
        nextReached ? "is-link-reached" : ""
      ]
        .filter(Boolean)
        .join(" ");
      return (
        <li
          key={step.key || idx}
          className={classes}
          aria-current={step.current ? "step" : undefined}
        >
          <span className="tt-steps__dot" />
          <div className="tt-steps__text">
            <div className="tt-steps__title">{step.title}</div>
            {step.description ? (
              <div className="tt-steps__desc">{step.description}</div>
            ) : null}
          </div>
        </li>
      );
    })}
  </ol>
);

MilestoneStepper.propTypes = {
  steps: PropTypes.arrayOf(
    PropTypes.shape({
      key: PropTypes.string,
      title: PropTypes.node.isRequired,
      description: PropTypes.node,
      reached: PropTypes.bool,
      current: PropTypes.bool
    })
  ).isRequired
};

export default MilestoneStepper;
