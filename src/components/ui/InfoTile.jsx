import PropTypes from "prop-types";

/** Bloque celeste con borde teal a la izquierda: ícono + etiqueta + valor. */
const InfoTile = ({ icon, label, value, action }) => (
  <div className={`tt-tile${action ? " tt-tile--with-action" : ""}`}>
    {icon ? <span className="tt-tile__icon">{icon}</span> : null}
    <div className="tt-tile__text">
      <div className="tt-tile__label">{label}</div>
      <div className="tt-tile__value">{value}</div>
    </div>
    {action ? <div className="tt-tile__action">{action}</div> : null}
  </div>
);

InfoTile.propTypes = {
  icon: PropTypes.node,
  label: PropTypes.node.isRequired,
  value: PropTypes.node,
  action: PropTypes.node
};

export default InfoTile;
