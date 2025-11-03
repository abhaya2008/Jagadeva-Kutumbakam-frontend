import { Visibility, VisibilityOff } from "@mui/icons-material";
import { IconButton, TextField } from "@mui/material";
import "@src/pages/ChangePassword/ChangePassword.scss";
import { Form, Formik } from "formik";
import { toast, ToastContainer } from "react-toastify";
import PropTypes from "prop-types";
import { useState } from "react";
import * as Yup from "yup";
import { getRequiredLabel } from "@src/utils/CommonUtils";
import { changePassword } from "@src/services/UserServices";
import { useNavigate } from "react-router-dom";
import Button from "@src/components/common/Button/Button.jsx";
import { CHANGE_PASSWORD, COLOR_CONSTANTS,AUTH_CONSTANT} from "@src/constants/ui-constants";

const ChangePassword = ({ onClose, mobileNumber }) => {
  const [showPassword, setShowPassword] = useState({
    oldPassword: false,
    newPassword: false,
    confirmPassword: false,
  });
  const navigate = useNavigate();

  const togglePasswordVisibility = (field) => {
    setShowPassword((prev) => ({
      ...prev,
      [field]: !prev[field],
    }));
  };
  const validationSchema = Yup.object().shape({
    oldPassword: Yup.string()
      .min(8, "Password must be at least 8 characters long")
      .required("Password is required"),

    newPassword: Yup.string()
      .matches(/^[^\s]*$/, "New password must not contain spaces")
      .matches(
        /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,}$/,
        "Password must be at least 8 characters and include at least one uppercase letter, one lowercase letter, one number, and one special character"
      )
      .max(20, "Password cannot exceed 20 characters")
      .test(
        "not-same-as-old",
        "New password must be different from old password",
        function (value) {
          return this.parent.oldPassword !== value;
        }
      )
      .required("New password is required"),

    confirmPassword: Yup.string()
      .oneOf([Yup.ref("newPassword"), null], "Passwords must match")
      .required("Confirm password is required"),
  });

  const handleChangePassword = async (values) => {
    try {
      const response = await changePassword(
        mobileNumber,
        values.oldPassword,
        values.newPassword
      );
      if (response.statusCode === 200) {
        toast.success("Password Changed Successfully!");
        setTimeout(() => {
          navigate("/signin");
          onClose();
        }, 2000);
      }
    } catch (error) {
      const errorData = error?.response?.data;
      const errorMessage =
        errorData?.response || "Something went wrong";
    
      toast.error(errorMessage);
    }
  };
  const isMobile = window.innerWidth < 480;
  return (
    <>
      <div className="modal-overlay">
        <div className="change-password-container">
          <div className="change-password-header">
            <span className="title">{CHANGE_PASSWORD.TITLE}</span>
          </div>
          <Formik
            initialValues={{
              oldPassword: "",
              newPassword: "",
              confirmPassword: "",
            }}
            validationSchema={validationSchema}
            onSubmit={handleChangePassword}
          >
            {({ values, errors, touched, handleChange, handleBlur }) => (
              <Form className="change-password-form">
                <div className="sub-form">
                  <div className="form-fields">
                    <TextField
                      label={getRequiredLabel("Old Password")}
                      size="small"
                      sx={{ width: "100%", mb: 0 }}
                      variant="outlined"
                      fullWidth
                      className="input"
                      type={showPassword.oldPassword ? "text" : "password"}
                      name="oldPassword"
                      value={values.oldPassword}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={touched.oldPassword && Boolean(errors.oldPassword)}
                      helperText={touched.oldPassword && errors.oldPassword}
                      InputProps={{
                        endAdornment: (
                          <IconButton
                            onClick={() =>
                              togglePasswordVisibility("oldPassword")
                            }
                          >
                            {showPassword.oldPassword ? (
                              <Visibility />
                            ) : (
                              <VisibilityOff />
                            )}
                          </IconButton>
                        ),
                      }}
                    />
                  </div>

                  <div className="form-fields">
                    <TextField
                      label={getRequiredLabel("New Password")}
                      size="small"
                      variant="outlined"
                      fullWidth
                      className="input"
                      type={showPassword.newPassword ? "text" : "password"}
                      name="newPassword"
                      value={values.newPassword}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={touched.newPassword && Boolean(errors.newPassword)}
                      helperText={touched.newPassword && errors.newPassword}
                      InputProps={{
                        endAdornment: (
                          <IconButton
                            onClick={() =>
                              togglePasswordVisibility("newPassword")
                            }
                          >
                            {showPassword.newPassword ? (
                              <Visibility />
                            ) : (
                              <VisibilityOff />
                            )}
                          </IconButton>
                        ),
                      }}
                    />
                  </div>

                  <div className="form-fields">
                    <TextField
                      label={getRequiredLabel("Confirm Password")}
                      size="small"
                      sx={{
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
                      variant="outlined"
                      fullWidth
                      className="input"
                      type={showPassword.confirmPassword ? "text" : "password"}
                      name="confirmPassword"
                      value={values.confirmPassword}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={
                        touched.confirmPassword &&
                        Boolean(errors.confirmPassword)
                      }
                      helperText={
                        touched.confirmPassword && errors.confirmPassword
                      }
                      InputProps={{
                        endAdornment: (
                          <IconButton
                            onClick={() =>
                              togglePasswordVisibility("confirmPassword")
                            }
                          >
                            {showPassword.confirmPassword ? (
                              <Visibility />
                            ) : (
                              <VisibilityOff />
                            )}
                          </IconButton>
                        ),
                      }}
                    />
                  </div>
                </div>
                <div className="form-actions">
                  <Button variant="secondary" onClick={onClose}>
                    {CHANGE_PASSWORD.BUTTONS.back}
                  </Button>
                  <Button variant="primary" type="submit">
                    {CHANGE_PASSWORD.BUTTONS.change}
                  </Button>
                </div>
              </Form>
            )}
          </Formik>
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

ChangePassword.propTypes = {
  onClose: PropTypes.func,
  mobileNumber: PropTypes.string,
};

export default ChangePassword;
