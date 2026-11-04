import { useId, useState } from "react";
import PropTypes from "prop-types";
import { DownOutlined } from "@ant-design/icons";

/** Desplegable con cabecera teal y cuerpo celeste (Bitácora / Detalle de artículos). */
const TealCollapse = ({ title, subtitle, children, defaultOpen = true }) => {
  const [open, setOpen] = useState(defaultOpen);
  const bodyId = useId();
  return (
    <div className={`tt-collapse${open ? " is-open" : ""}`}>
      <button
        type="button"
        className="tt-collapse__head"
        aria-expanded={open}
        aria-controls={bodyId}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="tt-collapse__titles">
          <span className="tt-collapse__title">{title}</span>
          {subtitle ? <span className="tt-collapse__subtitle">{subtitle}</span> : null}
        </span>
        <DownOutlined className="tt-collapse__chevron" />
      </button>
      <div id={bodyId} className="tt-collapse__body" hidden={!open}>
        {children}
      </div>
    </div>
  );
};

TealCollapse.propTypes = {
  title: PropTypes.node.isRequired,
  subtitle: PropTypes.node,
  children: PropTypes.node,
  defaultOpen: PropTypes.bool
};

export default TealCollapse;
