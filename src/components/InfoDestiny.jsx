import { useState } from "react";
import PropTypes from "prop-types";
import { Modal } from "antd";
import { EnvironmentFilled, FileTextFilled, HomeFilled } from "@ant-design/icons";
import Panel from "./ui/Panel";
import PanelSkeleton from "./ui/PanelSkeleton";
import InfoTile from "./ui/InfoTile";
import { useBrand } from "../brand/BrandContext";

const ASIDE = "Entrega y documento tributario";

const InfoDestiny = ({ client }) => {
  const brand = useBrand();
  const [open, setOpen] = useState(false);
  if (!client) return <PanelSkeleton title="Destino" aside={ASIDE} />;

  const boletaUrl = client?.order?.note_attributes?.find(
    (attr) => attr.name === "URL"
  )?.value;

  return (
    <Panel title="Destino" aside={ASIDE}>
      <div className="tt-tiles">
        <InfoTile
          icon={<EnvironmentFilled />}
          label="Región"
          value={client?.order?.shipping_address?.province || "No informada"}
        />
        <InfoTile
          icon={<HomeFilled />}
          label="Comuna"
          value={client?.order?.shipping_address?.city || "No informada"}
        />
        <InfoTile
          icon={<FileTextFilled />}
          label="Documento"
          value="Boleta o factura"
          action={
            boletaUrl ? (
              <a
                className="tt-btn tt-btn--teal"
                href={boletaUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Ver documento
              </a>
            ) : (
              <button
                type="button"
                className="tt-btn tt-btn--outline"
                onClick={() => setOpen(true)}
              >
                No disponible
              </button>
            )
          }
        />
      </div>
      <Modal
        title="Documento no disponible"
        open={open}
        onCancel={() => setOpen(false)}
        onOk={() => setOpen(false)}
        okText="Entendido"
        cancelText="Cerrar"
      >
        <p>
          Aún no se ha generado la boleta/factura para esta orden. Por favor
          contáctate con nuestro equipo de soporte indicando tu número de orden.
        </p>
        <p>
          {brand.email ? (
            <>
              Escribe a <a href={`mailto:${brand.email}`}>{brand.email}</a>
              {brand.whatsapp ? " o usa el botón de WhatsApp en la esquina para atención rápida." : "."}
            </>
          ) : brand.whatsapp ? (
            "Usa el botón de WhatsApp en la esquina para atención rápida."
          ) : null}
        </p>
      </Modal>
    </Panel>
  );
};

InfoDestiny.propTypes = {
  client: PropTypes.shape({
    order: PropTypes.shape({
      shipping_address: PropTypes.shape({
        province: PropTypes.string,
        city: PropTypes.string
      }),
      note_attributes: PropTypes.arrayOf(
        PropTypes.shape({ name: PropTypes.string, value: PropTypes.string })
      )
    }),
    qtyProducts: PropTypes.number
  })
};

export default InfoDestiny;
