import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { ConfigProvider } from "antd";
import TrackOrder from "./components/TrackOrder";
import TrackOwnDelivery from "./components/TrackOwnDelivery";
import "./assets/styles/main.css";
import "antd/dist/reset.css";
import CompanyRoute from "./brand/CompanyRoute";

function App() {
  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: "#007078",
          colorInfo: "#007078",
          colorSuccess: "#02b500",
          colorWarning: "#d98e04",
          colorError: "#e2261b",
          colorTextBase: "#1f2328",
          colorBgBase: "#ffffff",
          borderRadius: 0,
          borderRadiusLG: 0,
          fontFamily: "'Eurostile Next', 'Segoe UI', Arial, sans-serif"
        }
      }}
    >
      <Router>
        <Routes>
          <Route path="/order/:orderId" element={<TrackOrder />} />
          {/* Envío Propio (courier interno). N° seguimiento = ID de Shopify. */}
          <Route path="/own/:orderId" element={<TrackOwnDelivery />} />
          {/* Multiempresa (Shopysale): /<código de empresa>/… con la marca de esa empresa. */}
          <Route path="/:company/order/:orderId" element={<CompanyRoute><TrackOrder /></CompanyRoute>} />
          <Route path="/:company/own/:orderId" element={<CompanyRoute><TrackOwnDelivery /></CompanyRoute>} />
        </Routes>
      </Router>
    </ConfigProvider>
  );
}

export default App;
