import PropTypes from "prop-types";

/**
 * Tarjeta base del diseño: banda roja arriba/abajo + esquina doblada,
 * cabecera con título (y texto/acciones a la derecha) y cuerpo.
 */
const Panel = ({ title, aside, children, className = "", bodyClassName = "" }) => (
  <section className={`tt-panel ${className}`.trim()}>
    <header className="tt-panel__head">
      <h2 className="tt-panel__title">{title}</h2>
      {aside ? <div className="tt-panel__aside">{aside}</div> : null}
    </header>
    {children ? (
      <div className={`tt-panel__body ${bodyClassName}`.trim()}>{children}</div>
    ) : null}
  </section>
);

Panel.propTypes = {
  title: PropTypes.node.isRequired,
  aside: PropTypes.node,
  children: PropTypes.node,
  className: PropTypes.string,
  bodyClassName: PropTypes.string
};

export default Panel;
