import { createContext, useContext } from "react";
import PropTypes from "prop-types";
import logoWhite from "../assets/img/logo-total-white.svg";

// Marca del sitio de seguimiento (multiempresa, Shopysale fase 2.4).
// TOTAL_TOOLS = EXACTAMENTE lo que el sitio mostraba fijo antes: las rutas de siempre
// (/order/:id, /own/:id en seguimientostotal.cl) lo siguen usando, así que Total Tools se ve igual.
// Las rutas /<código>/… cargan la marca de la empresa desde Shopysale (ver CompanyRoute).
export const TOTAL_TOOLS = {
  legacy: true, // diseño, promos y preguntas frecuentes propios de Total Tools
  companyId: "6a2c74bc4a5a319f7db152bd",
  name: "Total Tools",
  siteUrl: "https://herramientastotal.cl",
  siteLabel: "herramientastotal.cl",
  email: "ventas@herramientastotal.cl",
  whatsapp: "56950444597",
  logo: logoWhite,
  logoAlt: "TOTAL One-Stop Tools Station",
  color: "#007078"
};

const BrandContext = createContext(TOTAL_TOOLS);

export function BrandProvider({ brand, children }) {
  return <BrandContext.Provider value={brand}>{children}</BrandContext.Provider>;
}
BrandProvider.propTypes = { brand: PropTypes.object.isRequired, children: PropTypes.node };

export const useBrand = () => useContext(BrandContext);

// Respuesta de GET /public/tracking-company → marca del sitio para esa empresa.
export function brandFromCompany(data = {}) {
  const b = data.brand || {};
  const siteUrl = String(b.storefrontUrl || "").replace(/\/+$/, "");
  return {
    legacy: false,
    companyId: String(data.companyId || ""),
    slug: String(data.slug || ""),
    name: b.customerName || b.name || "",
    siteUrl,
    siteLabel: siteUrl.replace(/^https?:\/\//i, "").replace(/^www\./i, ""),
    email: b.contactEmail || "",
    whatsapp: String(b.supportWhatsapp || "").replace(/\D/g, ""),
    logo: b.logo || "",
    logoAlt: b.customerName || b.name || "",
    color: b.color || "#1f2937"
  };
}
