import { useState } from "react";
import RegistrationSuccessfull from "@src/assets/svgs/RegistrationSuccessfull.svg?react";
import "@src/pages/RegistrationSuccessful/RegistrationSuccessful.scss";
import { REGISTRATION_POPUP } from "@src/constants/ui-constants";
import Button from "@src/components/common/Button/Button";
import { useLocation, useNavigate } from "react-router-dom";

const RegistrationSuccessful = () => {
  const [open, setOpen] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();
  const role = location.state?.role;

  return (
    <div className="registration-success-container">
      {open && (
        <div className="registration-popup-overlay">
          <div className="registration-popup-container">
            <div className="svg-container">
              <RegistrationSuccessfull />
            </div>
            <div className="heading">
              <h1 className="register-popup-title">
                {REGISTRATION_POPUP.TITLE}
              </h1>
            </div>
            <div className="congratulation-message">
              <p
                className="register-popup-message"
                dangerouslySetInnerHTML={{
                  __html: `<span class="register-highlight">Congratulations!</span> ${REGISTRATION_POPUP.MESSAGE}`,
                }}
              />
            </div>

            <div className="final-activation-paragraph">
              {role == "Admin" && (
                <p className="final-activation-text">
                  {REGISTRATION_POPUP.WELCOME_MESSAGE_ADMIN}
                </p>
              )}
              {role == "User" && (
                <p className="final-activation-text">
                  {REGISTRATION_POPUP.WELCOME_MESSAGE_USER}
                </p>
              )}
              {role == "Admin" && (
                <p className="check-email-text">
                  {REGISTRATION_POPUP.NOTE.NOTE_ONE_ADMIN}
                </p>
              )}
              {role == "User" && (
                <p className="check-email-text">
                  {REGISTRATION_POPUP.NOTE.NOTE_ONE_USER}
                </p>
              )}

            </div>
          </div>
          <div className="registration-resend-link-btn">
            <div className="btn-container">
              <Button
                className="registration-btn"
                size="lg"
                variant="primary"
                type="submit"
                onClick={() => {
                  navigate("/");
                }}
              >
                {REGISTRATION_POPUP.BACK_TO_WEBSITE}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RegistrationSuccessful;
