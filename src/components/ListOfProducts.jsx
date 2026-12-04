import { useMemo } from "react";
import PropTypes from "prop-types";
import { formatCLP } from "../utils/formatCLP";
import Panel from "./ui/Panel";
import PanelSkeleton from "./ui/PanelSkeleton";
import TealCollapse from "./ui/TealCollapse";
import { useBrand } from "../brand/BrandContext";

// Carrito de la tienda de la empresa (Total Tools: https://herramientastotal.cl/cart).

const computeTotals = (lineItems) => {
  const totals = lineItems.reduce(
    (acc, item) => {
      const itemPrice = Number(item.price) * Number(item.quantity || 0);
      const itemDiscount = Number(item.total_discount) || 0;
      acc.totalBeforeTax += itemPrice;
      acc.totalDiscount += itemDiscount;
      const taxRate =
        item.tax_lines && item.tax_lines.length > 0 && itemPrice
          ? Number(item.tax_lines[0].price) / itemPrice
          : 0;
      acc.totalTax += (itemPrice - itemDiscount) * taxRate;
      return acc;
    },
    { totalBeforeTax: 0, totalDiscount: 0, totalTax: 0 }
  );
  return {
    ...totals,
    totalAfterTax: totals.totalBeforeTax - totals.totalDiscount + totals.totalTax
  };
};

const ProductsList = ({ lineItems }) => {
  const brand = useBrand();
  const totals = useMemo(() => computeTotals(lineItems || []), [lineItems]);

  if (!lineItems) {
    return <PanelSkeleton title="Carga de la orden" aside="Productos despachados" />;
  }

  const cartItems = lineItems
    .filter((item) => item.variant_id)
    .map((item) => `${item.variant_id}:${item.quantity}`)
    .join(",");

  return (
    <Panel title="Carga de la orden" aside="Productos despachados">
      <TealCollapse title="Detalle de artículos">
        <ul className="tt-products">
          {lineItems.map((item, index) => (
            <li key={`${item.variant_id}-${index}`} className="tt-products__item">
              <div className="tt-products__name">{item.name}</div>
              <div className="tt-products__meta">
                Cantidad: {item.quantity} • Unitario: {formatCLP(item.price)} •
                Descuento: {formatCLP(item.total_discount || 0)}
              </div>
            </li>
          ))}
        </ul>
        <div className="tt-products__totals">
          <span className="tt-chip tt-chip--steel">
            Descuento total: {formatCLP(Math.round(totals.totalDiscount))}
          </span>
          <span className="tt-chip tt-chip--steel">
            Total: {formatCLP(Math.round(totals.totalAfterTax))}
          </span>
        </div>
        {cartItems && brand.siteUrl ? (
          <a
            className="tt-btn tt-btn--red tt-btn--block"
            href={`${brand.siteUrl}/cart/${cartItems}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            Repetir compra
          </a>
        ) : null}
      </TealCollapse>
    </Panel>
  );
};

ProductsList.propTypes = {
  lineItems: PropTypes.array
};

export default ProductsList;
