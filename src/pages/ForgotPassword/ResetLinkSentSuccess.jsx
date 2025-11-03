import {
  FORGOT_PASSWORD_CONSTANTS,
  RESET_PASSWORD_CONSTANTS,
} from "@src/constants/ui-constants";
import Button from "@src/components/common/Button/Button.jsx";
import "@src/pages/ForgotPassword/ResetLinkSentSuccess.scss";
import { Link, useNavigate } from "react-router-dom";
import LogoImg from "@src/assets/svgs/LogoImg.svg";

const ResetLinkSentSuccess = () => {
  const navigate = useNavigate();

  return (
    <>
      <span className="navbar-logo-login">
        <Link to="/about-us">
          {" "}
          <img src={LogoImg} alt="" />
        </Link>
      </span>
      <div className="main-reset-container">
        <div className="reset-success-container">
          <h1 className="reset-success-title">
            {RESET_PASSWORD_CONSTANTS.RESET_LINK_SENT_SUCCESS_TITLE}
          </h1>
          <p className="reset-success-message">
            An email has been sent to{" "}
            <span className="message-email">Registered Email</span> <br />
            Kindly check your inbox for reset link.
          </p>
          <div className="resend-link-button-container">
            <Button
              width="202px"
              variant="primary"
              size="lg"
              onClick={() => navigate("/signin")}
              className="text-sm"
            >
              {FORGOT_PASSWORD_CONSTANTS.BACK_TO_SIGNIN}
            </Button>
          </div>
        </div>
      </div>
    </>
  );
};

ResetLinkSentSuccess.propTypes = {};

export default ResetLinkSentSuccess;
