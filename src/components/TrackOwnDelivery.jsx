import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import moment from "moment";
import { Alert, Image, Result, Spin } from "antd";
import { CheckCircleFilled, EnvironmentFilled } from "@ant-design/icons";
import TrackingLayout from "./layout/TrackingLayout";
import Panel from "./ui/Panel";
import InfoTile from "./ui/InfoTile";
import StatusCard from "./ui/StatusCard";
import MilestoneStepper from "./ui/MilestoneStepper";
import EventTimeline from "./ui/EventTimeline";
import { PersonIcon, TruckIcon } from "./ui/icons";
import SupportHelp from "./SupportHelp";
import { formatDateTime } from "../utils/formatDate";
import { API_BASE } from "../config/api";


// Progreso visual por etapa (Envío Propio / courier interno).
const PROGRESS_BY_STAGE = {
  pending_approval: 10,
  pending_assign: 20,
  assigned: 45,
  en_reparto: 75,
  devolver_bodega: 75,
  entregado: 100,
  cancelled: 100,
  rejected: 100
};

const EVENT_TONE = {
  entregado: "success",
  cancelled: "muted",
  failed_attempt: "warning",
  recibido_bodega: "warning",
  aviso_cerca: "info",
  aviso_afuera: "info"
};

// Recuadro "Compromiso": hora estimada de la ruta de hoy o el estado del momento.
function commitment(data) {
  if (data.isDelivered) {
    return { title: "Entregado", value: formatDateTime(data.deliveredAt) || "Entregado" };
  }
  if (data.isCancelled) return { title: "Compromiso", value: "Cancelado" };
  if (data.llegada?.horaEstimada) {
    return {
      title: "Llegada estimada",
      value: `Aprox. ${moment(data.llegada.horaEstimada).format("HH:mm")}`,
      hint:
        data.llegada.parada && data.llegada.totalParadas
          ? `Eres la parada ${data.llegada.parada} de ${data.llegada.totalParadas}`
          : ""
    };
  }
  if (data.stage === "en_reparto") return { title: "Compromiso", value: "Hoy" };
  if (data.stage === "devolver_bodega") return { title: "Compromiso", value: "Por coordinar" };
  if (data.stage === "pending_approval") return { title: "Compromiso", value: "Por confirmar" };
  return { title: "Compromiso", value: "En preparación" };
}

function TrackOwnDelivery() {
  const { orderId } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    fetch(
      `${API_BASE}/shopsale/v1/public/own-deliveries/tracking/${encodeURIComponent(
        orderId
      )}`
    )
      .then((r) => r.json())
      .then((json) => {
        if (cancelled) return;
        if (!json || json.found === false) {
          setData(null);
          setError(
            `No encontramos un envío con el seguimiento ${orderId}. Verifica el número.`
          );
        } else {
          setData(json);
        }
      })
      .catch(() => {
        if (!cancelled)
          setError("No pudimos obtener tu seguimiento. Intenta nuevamente en unos minutos.");
      })
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [orderId]);

  const rawSteps = Array.isArray(data?.steps) ? data.steps : [];
  const steps = rawSteps.map((s, idx) => ({
    key: s.key || String(idx),
    title: s.label,
    description: s.description,
    reached: s.status === "done" || s.status === "current",
    current: s.status === "current"
  }));

  const events = (Array.isArray(data?.timeline) ? data.timeline : [])
    .slice()
    .reverse()
    .map((ev, idx) => ({
      key: `${ev.event || "ev"}-${idx}`,
      title: ev.label,
      meta: [formatDateTime(ev.at)],
      tone: EVENT_TONE[ev.event] || "default"
    }));

  const eta = data ? commitment(data) : null;

  return (
    <TrackingLayout>
      <Panel
        title="Envío a domicilio"
        className="tt-panel--hero"
        aside={
          data ? (
            <div className="tt-chips">
              {data.orderName ? (
                <span className="tt-chip tt-chip--muted">Pedido {data.orderName}</span>
              ) : null}
              <span className="tt-chip tt-chip--teal">
                Seguimiento {data.trackingNumber}
              </span>
            </div>
          ) : null
        }
      >
        <p className="tt-text tt-intro">
          Reparto propio de Herramientas Total. Acá ves el estado de tu entrega en
          tiempo real.
        </p>
      </Panel>

      {error ? (
        <Alert
          message="No pudimos recuperar tu envío"
          description={error}
          type="error"
          showIcon
          className="tt-alert"
        />
      ) : null}

      {loading ? (
        <div className="tt-loading">
          <Spin size="large" />
        </div>
      ) : data ? (
        <>
          {data.isCancelled ? (
            <Alert
              message={
                data.stage === "rejected"
                  ? "No pudimos programar tu envío"
                  : "Este envío fue cancelado"
              }
              description="Si crees que es un error, escríbenos por WhatsApp y lo revisamos."
              type="warning"
              showIcon
              className="tt-alert"
            />
          ) : null}

          <StatusCard
            title="Estado actual"
            status={data.statusLabel}
            updatedText={
              data.updatedAt
                ? `Última actualización: ${formatDateTime(data.updatedAt)}`
                : null
            }
            etaLabel={eta.title}
            etaValue={eta.value}
            etaHint={eta.hint}
            percent={PROGRESS_BY_STAGE[data.stage] ?? 20}
            tone={
              data.isCancelled
                ? "danger"
                : data.stage === "devolver_bodega"
                  ? "warning"
                  : undefined
            }
          />

          {/* Intentos de entrega fallidos: cuántos, por qué y qué sigue */}
          {data.intentos ? (
            <Alert
              message={`Intento de entrega ${data.intentos.realizados} de ${data.intentos.maximo}: ${data.intentos.ultimoMotivo}`}
              description={
                <>
                  {data.intentos.siguiente}
                  {data.intentos.ultimoIntentoEl ? (
                    <div style={{ fontSize: 12, marginTop: 4 }}>
                      Último intento: {formatDateTime(data.intentos.ultimoIntentoEl)}
                    </div>
                  ) : null}
                </>
              }
              type="warning"
              showIcon
              className="tt-alert"
            />
          ) : null}

          {!data.isCancelled && steps.length ? (
            <Panel title="Ruta de reparto" aside="Progreso de tu entrega.">
              <h3 className="tt-subtitle">Hitos del reparto</h3>
              <MilestoneStepper steps={steps} />
            </Panel>
          ) : null}

          <div className="tt-grid">
            <div className="tt-stack">
              <Panel title="Historial" aside="Hitos de tu envío">
                <EventTimeline events={events} />
              </Panel>

              {data.isDelivered && data.proofPhotoUrl ? (
                <Panel title="Evidencia de entrega">
                  <Image
                    src={data.proofPhotoUrl}
                    alt="Evidencia de entrega"
                    className="tt-proof"
                  />
                </Panel>
              ) : null}
            </div>

            <div className="tt-stack">
              <Panel title="Destino" aside="Datos de la entrega">
                <div className="tt-tiles">
                  <InfoTile
                    icon={<EnvironmentFilled />}
                    label="Dirección"
                    value={data?.destination?.address || "—"}
                  />
                  {data?.destination?.name ? (
                    <InfoTile
                      icon={<PersonIcon />}
                      label="Recibe"
                      value={data.destination.name}
                    />
                  ) : null}
                  {data.isDelivered && data.receivedBy ? (
                    <InfoTile
                      icon={<CheckCircleFilled />}
                      label="Recibido por"
                      value={data.receivedBy}
                    />
                  ) : null}
                  {data.driverFirstName ? (
                    <InfoTile
                      icon={<TruckIcon />}
                      label="Repartidor"
                      value={data.driverFirstName}
                    />
                  ) : null}
                </div>
              </Panel>
              <SupportHelp carrierLabel="Reparto propio" />
            </div>
          </div>
        </>
      ) : !error ? (
        <Result
          status="404"
          title="Sin resultados"
          subTitle="No encontramos un envío con ese número de seguimiento."
        />
      ) : null}
    </TrackingLayout>
  );
}

export default TrackOwnDelivery;
