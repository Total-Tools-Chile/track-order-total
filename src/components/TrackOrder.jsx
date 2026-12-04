import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { Alert } from "antd";
import TrackingLayout from "./layout/TrackingLayout";
import CustomerInfo from "./CustomerInfo";
import TimeLineOrder from "./TimeLineOrder";
import TimeLineTracker from "./TimeLineTracker";
import ProductsList from "./ListOfProducts";
import InfoDestiny from "./InfoDestiny";
import FAQ from "./FAQ";
import StatusSummary from "./StatusSummary";
import SupportHelp from "./SupportHelp";
import { API_BASE } from "../config/api";
import { useBrand } from "../brand/BrandContext";

// Empresa Total Tools (raíz actual 6a2c…). El id anterior (6414…) era la cuenta raíz antigua, ya
// borrada: Chilexpress/Bluexpress/Shopify respondían 400 "Usuario no encontrado" (2026-12-04).
const CHX_USER_ID =
  (import.meta.env.VITE_CHX_USER_ID || "").trim() || "6a2c74bc4a5a319f7db152bd";
const BX_USER_ID =
  (import.meta.env.VITE_BX_USER_ID || "").trim() || "6a2c74bc4a5a319f7db152bd";
const SHOPIFY_USER_ID =
  (import.meta.env.VITE_SHOPIFY_USER_ID || "").trim() ||
  "6a2c74bc4a5a319f7db152bd";
// Desde ahora, todas las llamadas pasan por el backend (fly.dev). No usamos token ni userId en el cliente.

const getODT = (order) => {
  if (!order || typeof order !== "object") return "";
  return (
    order.ODT ||
    order.odt ||
    order.transportOrderNumber ||
    order.trackingNumber ||
    order.codigo ||
    ""
  );
};

const getShopifyId = (order) => {
  if (!order || typeof order !== "object") return "";
  return (
    order.idShop ||
    order.id_shop ||
    order.shopifyId ||
    order.shopify_id ||
    order.orderIdShopify ||
    ""
  );
};

const pickOrderFromResponse = (raw, wantedOdt) => {
  try {
    if (!raw) return null;
    if (Array.isArray(raw)) {
      const byMatch =
        raw.find(
          (it) =>
            getODT(it) && String(getODT(it)).trim() === String(wantedOdt).trim()
        ) || raw[0];
      return byMatch || null;
    }
    if (typeof raw === "object") return raw;
    return null;
  } catch {
    return null;
  }
};

const toSentenceCase = (value = "") => {
  const normalized = String(value || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
  if (!normalized) return "";
  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
};

const normalizeBluexpressStepTitle = (value = "") =>
  String(value || "").trim().replace("En transito", "En tránsito");

const normalizeBluexpressTracking = (bxResponse) => {
  try {
    const frontend = bxResponse?.frontend || null;
    const data = bxResponse?.data || null;
    const packages = Array.isArray(data?.packages) ? data.packages : [];

    const events = packages
      .flatMap((pkg) =>
        (Array.isArray(pkg?.trackings) ? pkg.trackings : []).map((tracking) => ({
          key: `${pkg?.packageId || "pkg"}-${tracking?.trackingId || "evt"}`,
          title: toSentenceCase(
            tracking?.eventCodeDesc ||
              tracking?.evetCodeDesc ||
              tracking?.eventTypeDesc ||
              frontend?.statusDescription ||
              frontend?.stepTitle ||
              "Evento registrado"
          ),
          date: tracking?.eventDate || tracking?.creationDate || "",
          location: tracking?.location || data?.deliveryAddress?.fullAddress || "",
          statusCode: tracking?.eventCode || frontend?.statusCode || "",
          packageId: pkg?.packageId || ""
        }))
      )
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    // El backend es la única fuente de verdad del paso alcanzado: arma el
    // resumen monotónico por el mayor hito operativo (nunca retrocede tras
    // DL/ENTREGADO). El frontend solo confía en `frontend.steps` / `stepIndex`
    // y ya no recalcula (antes había una derivación paralela que divergía).
    // Aquí únicamente se normaliza el acento de los títulos para la UI.
    const normalizedFrontend = frontend
      ? {
          ...frontend,
          stepTitle: normalizeBluexpressStepTitle(frontend.stepTitle || "Ordenada"),
          steps: Array.isArray(frontend.steps)
            ? frontend.steps.map((step) => ({
                ...step,
                title: normalizeBluexpressStepTitle(step?.title || "")
              }))
            : frontend?.steps
        }
      : frontend;

    return {
      provider: "bluexpress",
      frontend: normalizedFrontend,
      raw: data,
      events
    };
  } catch (error) {
    console.error("Normalize Bluexpress error:", error);
    return {
      provider: "bluexpress",
      frontend: bxResponse?.frontend || null,
      raw: bxResponse?.data || null,
      events: []
    };
  }
};

function TrackOrder() {
  const { orderId } = useParams(); // Extrae el ID del pedido de la URL
  // Empresa: Total Tools en las rutas de siempre; la del código en /<código>/order/…
  const brand = useBrand();
  const chxUserId = brand.legacy ? CHX_USER_ID : brand.companyId;
  const bxUserId = brand.legacy ? BX_USER_ID : brand.companyId;
  const shopifyUserId = brand.legacy ? SHOPIFY_USER_ID : brand.companyId;
  const [orderDetails, setOrderDetails] = useState(null);
  const [trackingInfo, setTrackingInfo] = useState(null);
  const [shopifyDetails, setShopifyDetails] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  // Fetch initial order details
  useEffect(() => {
    const url = `${API_BASE}/shopsale/v1/order-pullman-track?ODT=${encodeURIComponent(
      orderId
    )}`;
    fetch(url)
      .then(async (response) => {
        const text = await response.text();
        try {
          return text ? JSON.parse(text) : null;
        } catch (e) {
          console.error("Respuesta no JSON de order-pullman-track:", text);
          return null;
        }
      })
      .then((data) => {
        const picked = pickOrderFromResponse(data, orderId);
        if (!picked) {
          setErrorMessage(
            `No se encontró una orden para el ODT ${orderId}. Verifica el número.`
          );
          setOrderDetails(null);
          return;
        }
        setErrorMessage("");
        setOrderDetails(picked);
      })
      .catch((error) => {
        console.error("Error fetching order details:", error);
        setErrorMessage(
          "No pudimos obtener la orden. Intenta nuevamente en unos minutos."
        );
      });
  }, [orderId]); // Only depends on orderId

  // Fetch tracking and shopify details once orderDetails is available
  useEffect(() => {
    if (orderDetails) {
      const isChilexpressOrder = (order) => {
        const carrierLike =
          (order?.carrier ||
            order?.empresa ||
            order?.courier ||
            order?.shippingCompany ||
            order?.transportCompany ||
            order?.carrierName ||
            order?.empresaEnvio ||
            order?.servicio ||
            order?.serviceName ||
            "") + "";
        return carrierLike.toLowerCase().includes("chilexpress");
      };

      const isBluexpressOrder = (order) => {
        const carrierLike =
          (order?.carrier ||
            order?.empresa ||
            order?.courier ||
            order?.shippingCompany ||
            order?.transportCompany ||
            order?.carrierName ||
            order?.empresaEnvio ||
            order?.servicio ||
            order?.serviceName ||
            "") + "";
        const s = carrierLike.toLowerCase();
        return (
          s.includes("bluexpress") ||
          s.includes("blue express") ||
          s.includes("bluex")
        );
      };

      const buildChilexpressUrl = (odt) => {
        const transportOrderNumber =
          Number(odt) || (typeof odt === "string" ? odt : "");
        const params = new URLSearchParams({
          transportOrderNumber: String(transportOrderNumber),
          rut: "76338734",
          showTrackingEvents: "1"
        });
        return `${API_BASE}/shopsale/v1/chilexpress/${chxUserId}/tracking?${params.toString()}`;
      };

      const load = async () => {
        try {
          const odt = getODT(orderDetails) || orderId;
          if (!odt) {
            setErrorMessage(
              "La orden no contiene ODT válido para consultar tracking."
            );
            return;
          }
          if (isBluexpressOrder(orderDetails)) {
            const bxUrl = `${API_BASE}/shopsale/v1/public/bluexpress/${bxUserId}/tracking/${encodeURIComponent(
              odt
            )}`;
            const bxResp = await fetch(bxUrl);
            if (!bxResp.ok) throw new Error(`Bluexpress status ${bxResp.status}`);
            const bx = await bxResp.json();
            setTrackingInfo(normalizeBluexpressTracking(bx));
            return;
          }
          if (isChilexpressOrder(orderDetails)) {
            // Ir directo a Chilexpress usando el ODT encontrado en Mongo
            const chxUrl = buildChilexpressUrl(odt);
            const chxResp = await fetch(chxUrl);
            if (!chxResp.ok)
              throw new Error(`Chilexpress status ${chxResp.status}`);
            const chx = await chxResp.json();
            const normalized = normalizeChilexpressTracking(chx);
            setTrackingInfo(normalized);
          } else {
            // Pullman por defecto
            const resp = await fetch(
              `${API_BASE}/shopsale/v1/pullman/tracking/${encodeURIComponent(
                odt
              )}?codigoComercio=INTTOTAL2023`
            );
            if (!resp.ok) {
              throw new Error(`Pullman status ${resp.status}`);
            }
            const data = await resp.json();
            const hasPullman =
              Array.isArray(data?.Seguimiento) && data.Seguimiento.length > 0;
            if (hasPullman) {
              setTrackingInfo(data.Seguimiento);
            } else if (isChilexpressOrder(orderDetails)) {
              // Fallback por falta de eventos
              try {
                const chxUrl = buildChilexpressUrl(odt);
                const chxResp = await fetch(chxUrl);
                if (!chxResp.ok)
                  throw new Error(`Chilexpress status ${chxResp.status}`);
                const chx = await chxResp.json();
                const normalized = normalizeChilexpressTracking(chx);
                setTrackingInfo(normalized);
              } catch (err) {
                console.error("Fallback Chilexpress error:", err);
              }
            }
          }
        } catch (error) {
          console.error("Pullman tracking error:", error);
          // Fallback inmediato si Pullman arrojó error y la orden es de Chilexpress
          if (isChilexpressOrder(orderDetails)) {
            try {
              const odt = getODT(orderDetails) || orderId;
              const chxUrl = buildChilexpressUrl(odt);
              const chxResp = await fetch(chxUrl);
              if (!chxResp.ok)
                throw new Error(`Chilexpress status ${chxResp.status}`);
              const chx = await chxResp.json();
              const normalized = normalizeChilexpressTracking(chx);
              setTrackingInfo(normalized);
            } catch (err) {
              console.error("Fallback Chilexpress error:", err);
            }
          }
        } finally {
          const shopId = getShopifyId(orderDetails);
          if (shopId) {
            try {
              // Consultar pedido Shopify vía backend usando idShop de la orden
              const shopifyUrl = `${API_BASE}/shopsale/v1/shopify/${shopifyUserId}/orders?orderId=${encodeURIComponent(shopId)}&odt=${encodeURIComponent(orderId)}`;
              const response = await fetch(shopifyUrl, { method: "GET" });
              if (!response.ok) {
                console.error(`Shopify status ${response.status}`);
              } else {
                const data = await response.json();
                const normalized = normalizeShopifyOrder(data);
                if (normalized) setShopifyDetails(normalized);
              }
            } catch (e) {
              console.error("Error fetching Shopify data:", e);
            }
          }
        }
      };

      load();
    }
  }, [orderDetails, orderId]);

  // Adapta respuesta Chilexpress al formato esperado por el UI (ULTIMO_ESTADO, FECHA, ULTIMA_AGENCIA)
  const normalizeChilexpressTracking = (chxResponse) => {
    try {
      const data = chxResponse?.data;
      const events = Array.isArray(data?.trackingEvents)
        ? data.trackingEvents
        : [];

      const mapDescriptionToEstado = (desc = "") => {
        const d = desc.toUpperCase();
        if (d.includes("ENTREGADA")) return "Entregado";
        if (d.includes("RUTA AL") || d.includes("RUTA AL  DESTINATARIO"))
          return "En reparto";
        if (d.includes("DISPONIBLE EN OFICINA"))
          return "Recepcionado en lugar de entrega";
        if (
          d.includes("RECEPCION TRANSFERENCIA") ||
          d.includes("TRANSFERENCIA")
        )
          return "En Viaje entre regiones";
        if (d.includes("RETIRO DESDE PDT")) return "En proceso de despacho";
        if (d.includes("RECEPCIONADA")) return "Recepcionado en Agencia";
        // Estado genérico si no calza con ninguno -> que compute "Enviada"
        return "En proceso de despacho";
      };

      const normalizedFromEvents = events.map((evt) => {
        const estado = mapDescriptionToEstado(evt?.description);
        const fecha =
          evt?.eventDateTime ||
          `${evt?.eventDate} ${evt?.eventHour || ""}`.trim();
        return {
          ULTIMO_ESTADO: estado,
          FECHA: fecha,
          ULTIMA_AGENCIA: evt?.location || ""
        };
      });

      if (normalizedFromEvents.length > 0) return normalizedFromEvents;

      // Si no hay eventos aún (pre-recepción), generar un placeholder con datos de la orden
      const location =
        data?.transportOrderData?.locationStatus ||
        data?.addressData?.originCoverageCode ||
        "";
      // Sin eventos => mostrar como "Procesada" en el UI (usando estado que mapea a esa etapa)
      const estadoFallback = "Clasificado en Bodega";
      return [
        {
          ULTIMO_ESTADO: estadoFallback,
          FECHA: "",
          ULTIMA_AGENCIA: location
        }
      ];
    } catch (e) {
      console.error("Normalize Chilexpress error:", e);
      return [];
    }
  };

  // Normaliza la respuesta del nuevo endpoint Shopify al formato esperado por el UI
  const normalizeShopifyOrder = (shopifyResponse) => {
    try {
      const order = shopifyResponse?.data?.order;
      if (!order) return null;

      // Mapear lineItems de edges a arreglo similar al usado actualmente
      const edges = order?.lineItems?.edges || [];
      const lineItems = edges.map((edge) => {
        const node = edge?.node || {};
        const variantGid = node?.variant?.id || "";
        // Extraer el ID numérico del GID: gid://shopify/ProductVariant/41000787017898
        const variantId = (() => {
          const parts = variantGid.split("/");
          return parts[parts.length - 1] || "";
        })();
        return {
          name: node?.title || "",
          price: node?.variant?.price || "0",
          quantity: node?.quantity || 0,
          total_discount: "0",
          variant_id: variantId
        };
      });

      // Shipping address al formato previo
      const shippingAddress = order?.shippingAddress || {};
      const shipping_address = {
        province: shippingAddress?.province || "",
        city: shippingAddress?.city || ""
      };

      // Mapear customAttributes -> note_attributes esperadas por InfoDestiny
      const note_attributes = Array.isArray(order?.customAttributes)
        ? order.customAttributes.map((attr) => ({
            name: attr?.key || "",
            value: attr?.value || ""
          }))
        : [];

      return {
        order: {
          line_items: lineItems,
          shipping_address,
          note_attributes
        },
        qtyProducts: lineItems.reduce(
          (acc, it) => acc + (Number(it.quantity) || 0),
          0
        )
      };
    } catch (e) {
      console.error("Normalize Shopify error:", e);
      return null;
    }
  };

  return (
    <TrackingLayout>
      {errorMessage && (
        <Alert
          message="No pudimos recuperar la orden"
          description={errorMessage}
          type="error"
          showIcon
          className="tt-alert"
        />
      )}

      <CustomerInfo orderDetails={orderDetails} />
      <StatusSummary trackingData={trackingInfo} />
      <TimeLineOrder trackingData={trackingInfo} />

      <div className="tt-grid">
        <TimeLineTracker trackingData={trackingInfo} />
        <ProductsList lineItems={shopifyDetails?.order?.line_items} />
        <InfoDestiny client={shopifyDetails} />
        <SupportHelp carrierName={orderDetails?.carrier} />
      </div>

      {brand.legacy ? <FAQ /> : null}
    </TrackingLayout>
  );
}

export default TrackOrder;
