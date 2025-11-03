import { useState, useEffect } from "react";
import "@src/components/common/ApprovalNotificationModal/ApprovalNotificationModal.scss";
import Button from "@src/components/common/Button/Button";
import { APPROVE_NOTIFICATION_POPUP_CONSTANTS } from "@src/constants/ui-constants";
import { Modal } from "@mui/material";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
const ApprovalNotificationModal = ({
  isOpen,
  onClose,
  isFamilyMemberUpdateRequest,
  setIsFamilyMemberUpdateRequest,
}) => {
  return (
    <Modal open={isOpen} onClose={onClose} sx={{ outline: "none" }}>
      <div className="modal-content">
        <div className="status-icon">
          <WarningAmberIcon style={{ color: "orange", fontSize: 60 }} />
        </div>
        <h3>{APPROVE_NOTIFICATION_POPUP_CONSTANTS.TITLE}</h3>
        <p className="instructions">
          {isFamilyMemberUpdateRequest
            ? APPROVE_NOTIFICATION_POPUP_CONSTANTS.UPDATE_REQUEST_MESSAGE
            : APPROVE_NOTIFICATION_POPUP_CONSTANTS.MESSAGE}
        </p>
        <div className="btn-container">
          <Button
            onClick={() => {
              if (isFamilyMemberUpdateRequest) {
                setIsFamilyMemberUpdateRequest(false);
              }
              onClose();
            }}
            width="80px"
          >
            {APPROVE_NOTIFICATION_POPUP_CONSTANTS.BUTTON_TEXT}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default ApprovalNotificationModal;
