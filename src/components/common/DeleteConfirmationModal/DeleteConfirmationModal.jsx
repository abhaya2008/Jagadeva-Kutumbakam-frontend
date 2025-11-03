import { useEffect, useState } from "react";
import "@src/components/common/DeleteConfirmationModal/DeleteConfirmationModal.scss";
import { Modal, Box, Typography, TextField } from "@mui/material";
import Button from "@src/components/common/Button/Button";
import {
  DELETE_POPUP_CONSTANT,
  AUTH_CONSTANT,
  COLOR_CONSTANTS,
  ROUTE_CONSTANTS,
} from "@src/constants/ui-constants";
import PropTypes from "prop-types";
import { useLocation } from "react-router-dom";

const DeleteConfirmationModal = ({
  show,
  handleClose,
  handleDelete,
  popupHeading,
  isServiceProviderDelete,
}) => {
  const [remark, setRemark] = useState("");
  const [error, setError] = useState(false);
  const [touched, setTouched] = useState(false);
  const location = useLocation();
  const isServiceProviderPath =
    location.pathname.includes(ROUTE_CONSTANTS.ADMIN_SERVICE_PROVIDER) ||
    location.pathname.includes(ROUTE_CONSTANTS.PROMOTER_SERVICE_PROVIDER);
  let headingTitle =
    location.pathname === ROUTE_CONSTANTS.ADD_FAMILY_MEMBER
      ? DELETE_POPUP_CONSTANT.DELETE_FAMILY_MEMBER
      : isServiceProviderPath && (isServiceProviderDelete ?? false)
      ? DELETE_POPUP_CONSTANT.DELETE_SERVICE_PROVIDER
      : DELETE_POPUP_CONSTANT.DELETE_USER;

  headingTitle = headingTitle || DELETE_POPUP_CONSTANT.DELETE_ACCOUNT;

  const validateRemark = () => {
    setError(remark.trim().length < 1);
  };

  const handleDeleteClick = () => {
    setTouched(true);
    if (remark.trim().length < 10) {
      setError(true);
      return;
    }
    handleDelete(remark);
    handleClose();
  };

  useEffect(() => {
    if (!show) {
      setTouched(false);
      setError(false);
      setRemark("");
    }
  }, [show]);
  const errorStyles = {
    marginTop: "-10px",
    minWidth: "300px",
    marginLeft:
      error && touched && remark.trim().length === 0 ? "-60px" : "0px",
  };

  return (
    <Modal open={show} onClose={handleClose}>
      <Box className="custom-modal-container">
        <div className="custom-modal-content">
          <div className="custom-modal-header">
            <p className="custom-modal-title">{headingTitle}</p>
          </div>
          <div className="custom-modal-body">
            <p className="title">
              {popupHeading || DELETE_POPUP_CONSTANT.TITLE}
            </p>
            <div className="remark">
              <span className="asterik">*</span>
              <p className="subtitle">{DELETE_POPUP_CONSTANT.REASON}</p>
            </div>
            <TextField
              sx={{
                m: 1,
                Width: 130,
                width: "95%",
                "& label.Mui-focused": {
                  color: COLOR_CONSTANTS.BRIGHT_ORANGE_V1,
                },
                "& .MuiOutlinedInput-root": {
                  "&:hover fieldset": {
                    borderColor: COLOR_CONSTANTS.BRIGHT_ORANGE_V1,
                  },
                  "&.Mui-focused fieldset": {
                    borderColor: COLOR_CONSTANTS.BRIGHT_ORANGE_V1,
                  },
                },
              }}
              multiline
              rows={3}
              value={remark}
              onChange={(e) => {
                if (e.target.value.length <= 200) {
                  setRemark(e.target.value);
                  if (touched) validateRemark();
                }
              }}
              onBlur={validateRemark}
              onFocus={() => setTouched(true)}
            />

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginTop: "5px",
                width: "97%",
              }}
            >
              <Typography color="error" variant="body2" sx={errorStyles}>
                {error
                  ? touched && remark.trim().length === 0
                    ? "Remark is required"
                    : "Remark must be at least 10 characters"
                  : ""}
              </Typography>

              <Typography
                variant="body2"
                color="textSecondary"
                sx={{
                  marginTop: "-10px",
                  textAlign: {
                    xs: "left",
                    sm: "right",
                  },
                  marginLeft: {
                    xs: "-100px",
                  },
                }}
                className="remark-length"
              >
                {remark.length}/200
              </Typography>
            </div>
          </div>

          <div className="custom-modal-footer">
            <Button variant="secondary" onClick={handleClose}>
              {DELETE_POPUP_CONSTANT.CANCEL_BUTTON}
            </Button>
            <Button variant="danger" onClick={handleDeleteClick}>
              {DELETE_POPUP_CONSTANT.DELETE_BUTTON}
            </Button>
          </div>
        </div>
      </Box>
    </Modal>
  );
};

DeleteConfirmationModal.propTypes = {
  show: PropTypes.bool.isRequired,
  popupHeading: PropTypes.isRequired,
  handleClose: PropTypes.func.isRequired,
  handleDelete: PropTypes.func.isRequired,
};

export default DeleteConfirmationModal;
