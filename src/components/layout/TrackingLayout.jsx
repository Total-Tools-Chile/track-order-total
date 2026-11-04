import PropTypes from "prop-types";
import { LeftOutlined } from "@ant-design/icons";
import logoWhite from "../../assets/img/logo-total-white.svg";
import { FloatingWhatsApp } from "../WhatsAppButton/FloatingWhatsApp";

const SITE_URL = "https://herramientastotal.cl";

/** Marco común: "volver a la web", cabecera teal, contenido y footer teal con logo. */
const TrackingLayout = ({ children }) => (
  <div className="tt-page">
    <div className="tt-topbar">
      <a href={SITE_URL} className="tt-topbar__link">
        <LeftOutlined /> Volver a la web: herramientastotal.cl
      </a>
    </div>
    <header className="tt-header">
      <a href={SITE_URL} className="tt-header__logo" aria-label="Herramientas Total">
        <img src={logoWhite} alt="TOTAL One-Stop Tools Station" />
      </a>
      <h1 className="tt-header__title">Centro de seguimiento</h1>
    </header>
    <main className="tt-main">{children}</main>
    <footer className="tt-footer">
      <a href={SITE_URL} aria-label="Herramientas Total">
        <img src={logoWhite} alt="TOTAL One-Stop Tools Station" />
      </a>
    </footer>
    <FloatingWhatsApp />
  </div>
);

TrackingLayout.propTypes = {
  children: PropTypes.node
};

export default TrackingLayout;
