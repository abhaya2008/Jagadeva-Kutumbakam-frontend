import React, { useEffect, useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useLocation, useNavigate } from "react-router-dom";
import TextField from "@mui/material/TextField";
import Button from "@src/components/common/Button/Button.jsx";
import "@src/pages/SetNewPassword/SetNewPassword.scss";
import { Box, IconButton, Typography, InputAdornment } from "@mui/material";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import {
  ERROR_MESSAGE,
  STATUS_CODE_CONSTANTS,
  ROUTE_CONSTANTS,
  RESET_PASSWORD_CONSTANTS,
  AUTH_CONSTANT,
} from "@src/constants/ui-constants";
import { resetPassword } from "@src/services/CommonServices";
import { toast, ToastContainer } from "react-toastify";

const SetNewPassword = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    formik.setFieldValue(
      AUTH_CONSTANT.ACCESS_TOKEN,
      params.get(AUTH_CONSTANT.ACCESS_TOKEN) || ""
    );
    formik.setFieldValue(
      AUTH_CONSTANT.MOBILE_NUMBER,
      params.get(AUTH_CONSTANT.MOBILE_NUMBER) || ""
    );
  }, [location.search]);
  const formik = useFormik({
    initialValues: {
      newPassword: "",
      confirmPassword: "",
      accessToken: "",
      mobileNumber: "",
    },
    validationSchema: Yup.object({
      newPassword: Yup.string()
        .min(8, "Password must be at least 8 characters")
        .matches(
          /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[^\w\s]).*$/,
          "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character"
        )
        .required("New password is required"),
      confirmPassword: Yup.string()
        .oneOf([Yup.ref("newPassword"), null], "Passwords must match")
        .required("Confirm password is required"),
    }),
    onSubmit: async (values, { setSubmitting, setStatus }) => {
      try {
        const response = await resetPassword(
          values.newPassword,
          values.accessToken,
          values.mobileNumber
        );
        setStatus({ success: RESET_PASSWORD_CONSTANTS.SUCCESS_MESSAGE });
        toast.success("Password has been reset successfully");
        setTimeout(() => {
          navigate(ROUTE_CONSTANTS.LOGINPAGE);
        }, 3000);
      } catch (error) {
        console.error("Reset password error:", error.response);
        const statusCode = error?.response?.data?.statusCode;
        const message =
          error?.response?.data?.response || ERROR_MESSAGE.SOMETHING_WENT_WRONG;
        if (statusCode === 400) {
          toast.error(message);
        }
        setStatus({
          error: message,
        });
      } finally {
        setSubmitting(false);
      }
    },
  });

  const togglePasswordVisibility = () => setShowPassword((prev) => !prev);
  const toggleConfirmPasswordVisibility = () =>
    setShowConfirmPassword((prev) => !prev);

  const isMobile = window.innerWidth < 480;
  return (
    <>
      <div className="reset-container">
        <div className="set-new-pw-card">
          <Box className="set-new-pw-header">
            <Typography variant="h5" className="set-new-pw-header">
              {RESET_PASSWORD_CONSTANTS.TITLE}
            </Typography>
          </Box>
          <p className="set-new-pw-message">
            {RESET_PASSWORD_CONSTANTS.SET_NEW_PASSWORD_MESSAGE}
          </p>
          <form onSubmit={formik.handleSubmit} className="set-new-pw-form mt-4">
            <TextField
              label={
                <>
                  <span className="asterisk">*</span>{" "}
                  {RESET_PASSWORD_CONSTANTS.NEW_PASSWORD_LABEL}
                </>
              }
              variant="outlined"
              size="small"
              type={showPassword ? "text" : "password"}
              name="newPassword"
              value={formik.values.newPassword}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={
                formik.touched.newPassword && Boolean(formik.errors.newPassword)
              }
              helperText={
                formik.touched.newPassword && formik.errors.newPassword
              }
              className="reset-text-field"
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={togglePasswordVisibility}
                      edge="end"
                      aria-label="toggle password visibility"
                    >
                      {showPassword ? <Visibility /> : <VisibilityOff />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              label={
                <>
                  <span className="asterisk">*</span>{" "}
                  {RESET_PASSWORD_CONSTANTS.CONFIRM_PASSWORD_LABEL}
                </>
              }
              variant="outlined"
              size="small"
              type={showConfirmPassword ? "text" : "password"}
              name="confirmPassword"
              value={formik.values.confirmPassword}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={
                formik.touched.confirmPassword &&
                Boolean(formik.errors.confirmPassword)
              }
              helperText={
                formik.touched.confirmPassword && formik.errors.confirmPassword
              }
              className="reset-text-field"
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={toggleConfirmPasswordVisibility}
                      edge="end"
                      aria-label="toggle confirm password visibility"
                    >
                      {showConfirmPassword ? <Visibility /> : <VisibilityOff />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
            <div className="error-or-success">
              {formik.status?.error && (
                <Typography color="error">{formik.status.error}</Typography>
              )}
              {formik.status?.success && (
                <Typography color="primary">{formik.status.success}</Typography>
              )}
            </div>

            <div className="set-new-pw-actions">
              <Button
                variant="primary"
                size="sm"
                iconPosition="left"
                className="p-5 r-8"
                width="202px"
                height="40px"
                onClick={() => navigate(ROUTE_CONSTANTS.LOGINPAGE)}
              >
                {RESET_PASSWORD_CONSTANTS.BACK_BUTTON_TEXT}
              </Button>
              <Button
                variant="primary"
                size="sm"
                className="r-8"
                width="202px"
                height="40px"
                type="submit"
                disabled={formik.isSubmitting}
              >
                {RESET_PASSWORD_CONSTANTS.SET_PASSWORD_BUTTON_TEXT}
              </Button>
            </div>
          </form>
        </div>
      </div>
      <ToastContainer
        autoClose={AUTH_CONSTANT.TOAST_TIMER}
        position={isMobile ? "top-center" : "bottom-right"}
        style={{ zIndex: 999 }}
      />
    </>
  );
};

export default SetNewPassword;
