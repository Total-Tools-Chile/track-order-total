import PropTypes from "prop-types";
import Panel from "./ui/Panel";
import { useBrand } from "../brand/BrandContext";

const carrierLabels = {
  chilexpress: "Chilexpress",
  bluexpress: "Bluexpress",
  pullman: "Pullman Cargo"
};

const SupportHelp = ({ carrierName, carrierLabel }) => {
  const brand = useBrand();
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
        {brand.whatsapp ? (
          <a
            className="tt-btn tt-btn--green"
            href={`https://wa.me/${brand.whatsapp}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            WhatsApp
          </a>
        ) : null}
        {brand.email ? (
          <a className="tt-btn tt-btn--green" href={`mailto:${brand.email}`}>
            Correo
          </a>
        ) : null}
        {brand.whatsapp ? (
          <a className="tt-btn tt-btn--green" href={`tel:+${brand.whatsapp}`}>
            Llamar
          </a>
        ) : null}
      </div>
    </Panel>
  );
};

SupportHelp.propTypes = {
  carrierName: PropTypes.string,
  carrierLabel: PropTypes.string
};

export default SupportHelp;
