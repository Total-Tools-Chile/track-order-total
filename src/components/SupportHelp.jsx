import PropTypes from "prop-types";
import Panel from "./ui/Panel";

const carrierLabels = {
  chilexpress: "Chilexpress",
  bluexpress: "Bluexpress",
  pullman: "Pullman Cargo"
};

const SupportHelp = ({ carrierName, carrierLabel }) => {
  const carrierKey = String(carrierName || "").toLowerCase();
  const carrier =
    carrierLabel ||
    Object.entries(carrierLabels).find(([key]) => carrierKey.includes(key))?.[1] ||
    "Courier asignado";

  return (
    <Panel title="Soporte de despacho">
      <h3 className="tt-subtitle tt-subtitle--sm">¿Necesitas mover esta incidencia?</h3>
      <p className="tt-text tt-text--small">
        Si tu seguimiento no cambia o necesitas la boleta, comparte tu número de
        orden y ODT para acelerar la atención.
      </p>
      <div className="tt-support__chips">
        <span className="tt-chip tt-chip--teal">{carrier}</span>
        <span className="tt-chip tt-chip--soft">Respuesta estimada: 1 hora</span>
      </div>
      <div className="tt-support__actions">
        <a
          className="tt-btn tt-btn--green"
          href="https://wa.me/56950444597"
          target="_blank"
          rel="noopener noreferrer"
        >
          WhatsApp
        </a>
        <a className="tt-btn tt-btn--green" href="mailto:ventas@herramientastotal.cl">
          Correo
        </a>
        <a className="tt-btn tt-btn--green" href="tel:+56950444597">
          Llamar
        </a>
      </div>
    </Panel>
  );
};

SupportHelp.propTypes = {
  carrierName: PropTypes.string,
  carrierLabel: PropTypes.string
};

export default SupportHelp;
