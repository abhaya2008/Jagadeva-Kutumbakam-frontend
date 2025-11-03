import "@src/components/common/ViewDetails/ViewDetails.scss";
import { NavLink } from "react-router-dom";
import PropTypes from "prop-types";
import Button from "@src/components/common/Button/Button";
import { VIEW_DETAILS } from "@src/constants/ui-constants";

const ViewDetails = ({
  label,
  value,
  isPreviewable,
  handlePreviewFile,
  data,
}) => {
  const cleanedValue = value
    ?.replace(/\u00A0/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  return (
    <div className="view-details-container">
      <div className="view-details-label">
        <strong>{label}:</strong> <h1>{data?.user?.fullName}</h1>
      </div>
      <div className="view-details-value">
        {isPreviewable ? (
          <NavLink
            onClick={() => handlePreviewFile(value)}
            className="preview-link"
          >
            <Button variant="primary">
              {VIEW_DETAILS.BUTTONS.viewdocument}
            </Button>
          </NavLink>
        ) : (
          <span className="data-value">{cleanedValue}</span>
        )}
      </div>
    </div>
  );
};

ViewDetails.propTypes = {
  label: PropTypes.string,
  value: PropTypes.string,
  isPreviewable: PropTypes.bool,
  handlePreviewFile: PropTypes.func,
};
export default ViewDetails;
