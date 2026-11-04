import PropTypes from "prop-types";
import { Skeleton } from "antd";
import Panel from "./Panel";

/** Panel con su título real y un skeleton mientras llegan los datos. */
const PanelSkeleton = ({ title, aside, rows = 3 }) => (
  <Panel title={title} aside={aside}>
    <Skeleton active title={false} paragraph={{ rows }} />
  </Panel>
);

PanelSkeleton.propTypes = {
  title: PropTypes.node.isRequired,
  aside: PropTypes.node,
  rows: PropTypes.number
};

export default PanelSkeleton;
