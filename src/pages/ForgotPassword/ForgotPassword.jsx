import "@src/pages/ForgotPassword/ForgotPassword.scss";
import ForgotPasswordImg from "@src/assets/svgs/ForgotPasswordImg.svg";
import {
  FORGOT_PASSWORD_CONSTANTS,
  STATUS_CODE_CONSTANTS,
  ROUTE_CONSTANTS,
} from "@src/constants/ui-constants";
import { useNavigate } from "react-router-dom";
import * as Yup from "yup";
import { useFormik } from "formik";
import { TextField } from "@mui/material";
import Button from "@src/components/common/Button/Button.jsx";
import { forgotPassword } from "@src/services/CommonServices";

const ForgotPassword = () => {
  const navigate = useNavigate();

  const validationSchema = Yup.object({
    mobileNumber: Yup.string()
      .matches(/^[6-9]\d{9}$/, "Invalid mobile number")
      .required("Mobile number is required"),
  });

  const submitResetPasswordLink = async (
    values,
    { setSubmitting, setStatus }
  ) => {
    try {
      const response = await forgotPassword(values.mobileNumber);
      if (response.statusCode == STATUS_CODE_CONSTANTS.OK) {
        setStatus({ success: FORGOT_PASSWORD_CONSTANTS.RESET_LINK_SENT });

        setTimeout(() => {
          navigate("success");
        }, 2000);
      }
    } catch (error) {
      console.error("Error sending reset link:", error);
      setStatus({ error: error.response.data.response });
    } finally {
      setSubmitting(false);
    }
  };

  const formik = useFormik({
    initialValues: {
      mobileNumber: "",
    },
    validationSchema,
    onSubmit: submitResetPasswordLink,
  });

  const handleBackToSignInOnClick = () => {
    navigate(ROUTE_CONSTANTS.LOGINPAGE);
  };

  return (
    <div className="forgot-main-container">
      <img src={ForgotPasswordImg} alt="Welcome" />

      <div className="forgot-content-container">
        <div className="forgot-container">
          <h2 className="forgot-title">{FORGOT_PASSWORD_CONSTANTS.TITLE}</h2>
          <p className="forgot-message">{FORGOT_PASSWORD_CONSTANTS.MESSAGE}</p>
          <form onSubmit={formik.handleSubmit} className="forgot-form ">
            <TextField
              label="MobileNumber"
              variant="outlined"
              size="small"
              name="mobileNumber"
              value={formik.values.mobileNumber}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={
                formik.touched.mobileNumber &&
                Boolean(formik.errors.mobileNumber)
              }
              helperText={
                formik.touched.mobileNumber && formik.errors.mobileNumber
              }
              className="forgot-text-field"
            />
            <p className="forgot-note">{FORGOT_PASSWORD_CONSTANTS.NOTE}</p>
            {formik.status?.success && (
              <p className="forgot-success">{formik.status.success}</p>
            )}
            {formik.status?.error && (
              <p className="forgot-error">{formik.status.error}</p>
            )}
            <div className="forgot-actions">
              <Button
                variant="secondary"
                size="lg"
                iconPosition="left"
                width="226px"
                className="forgot-back-button"
                onClick={handleBackToSignInOnClick}
              >
                {FORGOT_PASSWORD_CONSTANTS.BACK_TO_SIGNIN}
              </Button>
              <Button
                variant="primary"
                size="lg"
                width="226px"
                className="forgot-view-details-button"
                type="submit"
                disabled={formik.isSubmitting}
              >
                {FORGOT_PASSWORD_CONSTANTS.SEND_RESET_LINK}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
