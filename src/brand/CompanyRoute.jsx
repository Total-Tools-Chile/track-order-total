import { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { useParams } from "react-router-dom";
import { Spin, Result } from "antd";
import { API_BASE } from "../config/api";
import { BrandProvider, brandFromCompany } from "./BrandContext";

// /<código>/order/:id y /<código>/own/:id: resuelve la empresa por su código y entrega su marca.
export default function CompanyRoute({ children }) {
  const { company } = useParams();
  const [state, setState] = useState({ loading: true, brand: null });

  useEffect(() => {
    let cancelled = false;
    setState({ loading: true, brand: null });
    fetch(`${API_BASE}/shopsale/v1/public/tracking-company?slug=${encodeURIComponent(company || "")}`)
      .then(async (r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!cancelled) setState({ loading: false, brand: data?.companyId ? brandFromCompany(data) : null });
      })
      .catch(() => !cancelled && setState({ loading: false, brand: null }));
    return () => {
      cancelled = true;
    };
  }, [company]);

  if (state.loading) {
    return (
      <div style={{ minHeight: "60vh", display: "grid", placeItems: "center" }}>
        <Spin size="large" />
      </div>
    );
  }
  if (!state.brand) {
    return <Result status="404" title="Link de seguimiento no válido" subTitle="Revisa el link que recibiste o contacta a la tienda." />;
  }
  return <BrandProvider brand={state.brand}>{children}</BrandProvider>;
}
CompanyRoute.propTypes = { children: PropTypes.node };
