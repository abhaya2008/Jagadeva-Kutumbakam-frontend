import { useEffect, useState } from "react";
import "@src/pages/Loginpage/Login.scss";
import {
  Box,
  TextField,
  Typography,
  IconButton,
  InputAdornment,
} from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import Button from "@src/components/common/Button/Button";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import { getRequiredLabel, getCurrentUserRole } from "@src/utils/CommonUtils";
import { setOpenPopup } from "@src/app/Slices/joinsAsAdminOrUserSlice";
import {
  login,
  getUserDetailsByMobileNumber,
} from "@src/services/CommonServices";
import { jwtDecode } from "jwt-decode";
import { setAuthState } from "@src/app/Slices/authSlice";
import {
  AUTH_CONSTANT,
  ROUTE_CONSTANTS,
  LOGIN_CONSTANT,
  ERROR_FALLBACK_CONSTANT,
} from "@src/constants/ui-constants";
import JoinsAsAdminOrUser from "@src/components/NavBar/JoinsAsAdminOrUser";
import LogoImg from "@src/assets/svgs/LogoImg.svg";

import SignInImg from "@src/assets/svgs/SignInImg.svg";
import { toast, ToastContainer } from "react-toastify";

const Login = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [openJoinsAsPopup, setOpenJoinsAsPopup] = useState(false);
  const _openPopup = useSelector((state) => state.joinsAsAdminOrUser.openPopup);

  useEffect(() => {
    setOpenJoinsAsPopup(_openPopup);
  }, [_openPopup]);

  const [showPassword, setShowPassword] = useState(false);
  const togglePasswordVisibility = () => setShowPassword(!showPassword);

  const validationSchema = Yup.object({
    mobileNumber: Yup.string()
      .matches(
        /^[6-9][0-9]{9}$/,
        "Mobile number must start with 6, 7, 8, or 9 and be exactly 10 digits"
      )
      .required("Mobile number is required"),
    password: Yup.string()
      .min(8, "Password must be at least 8 characters long")
      .required("Password is required"),
  });

  const handleLogin = async (values) => {
    const { mobileNumber, password } = values;
    try {
      const loginResponse = await login(mobileNumber, password);
      return loginResponse?.response;
    } catch (error) {
      console.error("Login failed:", error);
      const errorMessage =
        error?.response?.data?.response ||
        ERROR_FALLBACK_CONSTANT.FIRST_HEADING;

      toast.error(errorMessage);
      throw new Error("Invalid mobile number or password");
    }
  };

  const handleSignin = async (values, { setSubmitting, setFieldError }) => {
    try {
      const response = await handleLogin(values);

      if (response) {
        const decodedUserdata = jwtDecode(response?.accessToken);

        localStorage.setItem(
          AUTH_CONSTANT.DECODED_TOKEN,
          JSON.stringify(decodedUserdata)
        );
        localStorage.setItem(
          AUTH_CONSTANT.TOKEN,
          JSON.stringify(response?.accessToken)
        );
        localStorage.setItem(
          AUTH_CONSTANT.ACCESS_TOKEN,
          JSON.stringify(response?.accessToken)
        );
        localStorage.setItem(
          AUTH_CONSTANT.REFRESH_TOKEN,
          JSON.stringify(response?.refreshToken)
        );

        const userDetails = await getUserDetailsByMobileNumber(
          decodedUserdata.mobileNumber
        );
        localStorage.setItem(
          AUTH_CONSTANT.USER_DETAILS,
          JSON.stringify(userDetails.response)
        );

        dispatch(setAuthState(response?.accessToken));

        toast.success("Login Successful!", {
          style: {
            width: window.innerWidth < 480 ? "90vw" : "360px",
            wordWrap: "break-word",
          },
        });
        let postLoginUrl;
        const role = getCurrentUserRole();

        if (role === AUTH_CONSTANT.ADMIN_ROLE) {
          postLoginUrl = ROUTE_CONSTANTS.ADMIN_HOME;
        } else if (role === AUTH_CONSTANT.PROMOTER_ROLE) {
          postLoginUrl = ROUTE_CONSTANTS.PROMOTER_HOME;
        } else {
          postLoginUrl = ROUTE_CONSTANTS.USER_HOME;
        }

        setTimeout(() => {
          navigate(postLoginUrl);
        }, 1000);
      }
    } catch (error) {
      console.log(error.response);
      setFieldError("general", error.message);
    } finally {
      setSubmitting(false);
    }
  };
  const isMobile = window.innerWidth < 480;
  return (
    <>
      <span className="navbar-logo-login">
        <Link to="/about-us">
          {" "}
          <img src={LogoImg} alt="" />
        </Link>
      </span>
      <div className="main-login-conatainer">
        <img src={SignInImg} alt="Welcome" />

        <div className="login-content-container">
          <div className="login-section">
            <h2 className="login-title">{LOGIN_CONSTANT.WELCOME_BACK}</h2>
            <p className="login-subtitle">{LOGIN_CONSTANT.SUB_TITLE}</p>
            <Formik
              initialValues={{ mobileNumber: "", password: "" }}
              validationSchema={validationSchema}
              onSubmit={handleSignin}
            >
              {({
                values,
                errors,
                touched,
                handleChange,
                handleBlur,
                isSubmitting,
                isValid,
                dirty,
              }) => (
                <Form className="login-form">
                  <TextField
                    label={getRequiredLabel("Mobile Number")}
                    size="small"
                    variant="outlined"
                    className="input"
                    type="phone"
                    name="mobileNumber"
                    value={values.mobileNumber}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.mobileNumber && Boolean(errors.mobileNumber)}
                    helperText={touched.mobileNumber && errors.mobileNumber}
                    sx={{
                      mb: 0,
                      width: {
                        xs: "90%",
                        sm: "400px",
                      },
                    }}
                  />
                  <TextField
                    label={getRequiredLabel("Password")}
                    variant="outlined"
                    size="small"
                    className="input"
                    sx={{
                      mb: 0,
                      width: {
                        xs: "90%",
                        sm: "400px",
                      },
                    }}
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={values.password}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.password && Boolean(errors.password)}
                    helperText={touched.password && errors.password}
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            onClick={togglePasswordVisibility}
                            edge="end"
                          >
                            {showPassword ? <Visibility /> : <VisibilityOff />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />
                  <div className="actions">
                    <NavLink
                      className="forgot-password"
                      to={"/forgot-password"}
                    >
                      Forgot Password?
                    </NavLink>
                    <Button
                      size="lg"
                      width="258px"
                      className={
                        isSubmitting || !isValid || !dirty
                          ? "disabled"
                          : "view-details-button mt-8"
                      }
                      type="submit"
                      disabled={isSubmitting || !isValid || !dirty}
                    >
                      {isSubmitting ? "Signing In..." : "Sign In"}
                    </Button>
                    <Box className="terms">
                      <Typography variant="body2" fontSize={"12px"}>
                        Don’t have an Account?{" "}
                        <NavLink
                          className="sign-up-link"
                          onClick={() => dispatch(setOpenPopup(true))}
                        >
                          Sign Up
                        </NavLink>
                      </Typography>
                    </Box>
                  </div>
                </Form>
              )}
            </Formik>

            <ToastContainer
              autoClose={AUTH_CONSTANT.TOAST_TIMER}
              position={isMobile ? "top-center" : "bottom-right"}
            />

            {_openPopup && (
              <div className="joinsAsAdminOrUser">
                <JoinsAsAdminOrUser
                  setOpenJoinsAsAdminOrUserPopUp={setOpenJoinsAsPopup}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Login;
