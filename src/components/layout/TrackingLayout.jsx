import PropTypes from "prop-types";
import { LeftOutlined } from "@ant-design/icons";
import { FloatingWhatsApp } from "../WhatsAppButton/FloatingWhatsApp";
import { useBrand } from "../../brand/BrandContext";

/**
 * Marco común: "volver a la web", cabecera, contenido y footer con logo.
 * Total Tools (marca legacy) se ve EXACTAMENTE como antes (cabecera teal + logo blanco). Otras
 * empresas: su color en la cabecera y su logo sobre fondo blanco (su logo puede no ser blanco).
 */
const TrackingLayout = ({ children }) => {
  const brand = useBrand();
  const headerStyle = brand.legacy ? undefined : { background: brand.color };
  const logo = brand.logo ? (
    brand.legacy ? (
      <img src={brand.logo} alt={brand.logoAlt} />
    ) : (
      <span style={{ background: "#ffffff", padding: "6px 12px", borderRadius: 8, display: "inline-flex" }}>
        <img src={brand.logo} alt={brand.logoAlt} style={{ maxHeight: 40, width: "auto" }} />
      </span>
    )
  ) : (
    <strong style={{ color: "#ffffff", fontSize: 20 }}>{brand.name}</strong>
  );
  return (
    <div className="tt-page">
      {brand.siteUrl ? (
        <div className="tt-topbar">
          <a href={brand.siteUrl} className="tt-topbar__link">
            <LeftOutlined /> Volver a la web: {brand.siteLabel}
          </a>
        </div>
      ) : null}
      <header className="tt-header" style={headerStyle}>
        <a href={brand.siteUrl || undefined} className="tt-header__logo" aria-label={brand.legacy ? "Herramientas Total" : brand.name}>
          {logo}
        </a>
        <h1 className="tt-header__title">Centro de seguimiento</h1>
      </header>
      <main className="tt-main">{children}</main>
      <footer className="tt-footer" style={headerStyle}>
        <a href={brand.siteUrl || undefined} aria-label={brand.legacy ? "Herramientas Total" : brand.name}>
          {logo}
        </a>
      </footer>
      {brand.legacy ? (
        <FloatingWhatsApp />
      ) : brand.whatsapp ? (
        <FloatingWhatsApp phoneNumber={brand.whatsapp} accountName={brand.name} avatar={brand.logo || undefined} />
      ) : null}
    </div>
  );
};

TrackingLayout.propTypes = {
  children: PropTypes.node
};

export default TrackingLayout;
