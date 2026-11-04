import PropTypes from "prop-types";
import Panel from "./ui/Panel";
import PanelSkeleton from "./ui/PanelSkeleton";
import InfoTile from "./ui/InfoTile";
import { BagIcon, PersonIcon, TruckIcon } from "./ui/icons";

const CustomerInfo = ({ orderDetails }) => {
  if (!orderDetails) return <PanelSkeleton title="Despacho en curso" rows={2} />;

  const fullName = [orderDetails?.firstName, orderDetails?.lastName]
    .filter(Boolean)
    .join(" ");

  return (
    <Panel
      title="Despacho en curso"
      className="tt-panel--hero"
      aside={
        <div className="tt-chips">
          <span className="tt-chip tt-chip--muted">Pedido #{orderDetails?.nameSP}</span>
          <span className="tt-chip tt-chip--teal">ODT {orderDetails?.ODT}</span>
        </div>
      }
    >
      <p className="tt-text tt-intro">
        Revisa el avance operativo de tu pedido, los hitos del courier y la
        referencia exacta del despacho.
      </p>
      <div className="tt-tiles tt-tiles--3">
        <InfoTile icon={<PersonIcon />} label="Cliente" value={fullName || "—"} />
        <InfoTile
          icon={<TruckIcon />}
          label="Código de transporte"
          value={orderDetails?.ODT || "—"}
        />
        <InfoTile
          icon={<BagIcon />}
          label="Orden comercial"
          value={orderDetails?.nameSP ? `#${orderDetails.nameSP}` : "—"}
        />
      </div>
    </Panel>
  );
};

CustomerInfo.propTypes = {
  orderDetails: PropTypes.shape({
    firstName: PropTypes.string,
    lastName: PropTypes.string,
    ODT: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    nameSP: PropTypes.oneOfType([PropTypes.string, PropTypes.number])
  })
};

export default CustomerInfo;
