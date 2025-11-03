import { useState } from "react";
import {
  Modal,
  Box,
  Typography,
  Button,
  Checkbox,
  FormControlLabel,
} from "@mui/material";
import { CONSENT_POPUP_CONSTANTS } from "@src/constants/ui-constants";
import PropTypes from "prop-types";
import { CONSENT_COLOR_POPUP_CONSTANT } from "@src/utils/ColorConstants.jsx";

const ConsentPopup = ({ open, onAccept, onClose }) => {
  const [isChecked, setIsChecked] = useState(false);

  const handleCheckboxChange = (event) => {
    setIsChecked(event.target.checked);
  };

  return (
    <Modal open={open} onClose={onClose} aria-labelledby="modal-title">
      <Box
        sx={{
          position: "absolute",
          width: {
            xs: "88%",
            sm: 400,
          },
          bgcolor: "background.paper",
          boxShadow: 24,
          p: 3,
          borderRadius: {
            xs: "6px 6px 0 0",
            sm: "2px",
          },
          maxHeight: {
            xs: "70vh",
            sm: "90vh",
          },
          display: "flex",
          flexDirection: "column",

          top: {
            xs: "auto",
            sm: "50%",
          },
          bottom: {
            xs: 0,
            sm: "auto",
          },
          left: "50%",
          transform: {
            xs: "translateX(-50%)",
            sm: "translate(-50%, -50%)",
          },
        }}
      >
        <Typography
          id="modal-title"
          variant="h6"
          component="h2"
          sx={{
            fontSize: {
              xs: "16px",
              sm: "20px",
            },
            fontWeight: 600,
          }}
        >
          {CONSENT_POPUP_CONSTANTS.title}
        </Typography>

        <Box
          sx={{
            mt: 2,
            overflowY: {
              xs: "auto",
              sm: "visible",
            },
            maxHeight: {
              xs: "200px",
              sm: "none",
            },
            pr: 1,
          }}
        >
          <Typography
            sx={{
              fontSize: {
                xs: "14px",
                sm: "16px",
              },
              mt: 2,
            }}
          >
            {CONSENT_POPUP_CONSTANTS.description}
          </Typography>

          <Typography
            sx={{
              fontSize: {
                xs: "14px",
                sm: "16px",
              },
              mt: 2,
            }}
          >
            <b>{CONSENT_POPUP_CONSTANTS.descriptionKannada.split("\n")[0]}</b>
            <br />
            {CONSENT_POPUP_CONSTANTS.descriptionKannada
              .split("\n")
              .slice(1)
              .join(" ")}
          </Typography>
        </Box>
        <FormControlLabel
          control={
            <Checkbox checked={isChecked} onChange={handleCheckboxChange} />
          }
          label={CONSENT_POPUP_CONSTANTS.TERMS_AND_CONDITONS}
          sx={{
            mt: 2,
            "& .MuiFormControlLabel-label": {
              fontSize: {
                xs: "14px",
                sm: "16px",
              },
            },
          }}
        />

        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            justifyContent: "flex-end",
            alignItems: "flex-end",
            mt: 2,
            gap: 2,
          }}
        >
          <Button
            variant="outlined"
            color="secondary"
            onClick={onClose}
            fullWidth
            sx={{
              borderColor: CONSENT_COLOR_POPUP_CONSTANT.COLOR,
              color: CONSENT_COLOR_POPUP_CONSTANT.COLOR,
              "&:hover": { borderColor: CONSENT_COLOR_POPUP_CONSTANT.COLOR },
            }}
          >
            {CONSENT_POPUP_CONSTANTS.buttons.cancel}
          </Button>

          <Button
            variant="contained"
            color="primary"
            onClick={onAccept}
            disabled={!isChecked}
            fullWidth
            sx={{ background: "#fc7d07" }}
          >
            {CONSENT_POPUP_CONSTANTS.buttons.accept}
          </Button>
        </Box>
      </Box>
    </Modal>
  );
};

ConsentPopup.propTypes = {
  open: PropTypes.bool.isRequired,
  onAccept: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
};

export default ConsentPopup;
