import { useEffect, useState, useRef } from "react";
import PropTypes from "prop-types";
import {
  Box,
  TextField,
  Typography,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText,
} from "@mui/material";
import AttachFileIcon from "@mui/icons-material/AttachFile";
import "@src/pages/SignUp/SignUp.scss";
import SignUpBtn from "@src/components/common/Button/Button";
import { useLocation, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { setAuthState } from "@src/app/Slices/authSlice";
import {
  SIGNUP_CONSTANTS,
  ROUTE_CONSTANTS,
  AUTH_CONSTANT,
} from "@src/constants/ui-constants";
import { Formik, Form, Field } from "formik";
import { getRequiredLabel } from "@src/utils/CommonUtils";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import { truncateText } from "@src/utils/CommonUtils.jsx";
import SignUpAdminImg from "@src/assets/svgs/SignUpAdminImg.svg";
import SignUpUserImg from "@src/assets/svgs/SignUpUserImg.svg";
import { setOpenPopup } from "@src/app/Slices/joinsAsAdminOrUserSlice";
import { userSignUp } from "@src/services/CommonServices";
import { getValidationSchema } from "@src/pages/SignUp/SignUpValidationSchema";
import ConsentPopup from "@src/components/common/ConsentPopup";
import * as Yup from "yup";
import { toast, ToastContainer } from "react-toastify";

const SignUpPopup = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const location = useLocation();
  const [signUpRole, setSignUpRole] = useState();
  const [files, setFiles] = useState({
    aadharCard: null,
    panCard: null,
    finCert: null,
    sevaCertificate: null,
    profile: null,
  });
  const [showConsentPopup, setShowConsentPopup] = useState(false);
  const [finalSubmissionData, setFinalSubmissionData] = useState();
  const fileInputRef = useRef(null);

  const fileInputRefs = useRef({
    aadharCard: useRef(null),
    panCard: useRef(null),
    finCert: useRef(null),
    sevaCertificate: useRef(null),
    profile: useRef(null),
  });

  const getLastSegmentOrRole = () => {
    const lastSegment = location.pathname.split("/").filter(Boolean).pop();
    setSignUpRole(lastSegment.charAt(0).toUpperCase() + lastSegment.slice(1));
  };

  useEffect(() => {
    dispatch(setOpenPopup(false));
    getLastSegmentOrRole();
  }, []);

  const handleFileUpload = async (
    event,
    field,
    setFieldValue,
    setFieldTouched,
    validateField
  ) => {
    const file = event.target.files[0];
    if (!file) return;

    await setFieldValue(field, file);
    await setFieldTouched(field, true, false);

    await validateField(field);

    setFiles((prevFiles) => ({
      ...prevFiles,
      [field]: file,
    }));
  };

  const validationSchema = getValidationSchema(signUpRole);

  function removeFileKeys(values, files) {
    const fileKeys = new Set([...Object.keys(files), "photo", "photoName"]);

    return Object.keys(values).reduce((filteredValues, key) => {
      if (!fileKeys.has(key)) {
        filteredValues[key] = values[key];
      }
      return filteredValues;
    }, {});
  }
  const handleSubmit = async (values) => {
    try {
      let response;

      const formattedValues = {
        ...values,
        dateOfBirth: values.dateOfBirth
          ? dayjs(values.dateOfBirth, "DD-MM-YYYY").format("YYYY-MM-DD")
          : "",
      };

      if (signUpRole === SIGNUP_CONSTANTS.ADMIN) {
        const formData = new FormData();

        ["aadharCard", "panCard", "profile"].forEach((key) => {
          if (files[key]) {
            formData.append(key, files[key]);
          } else {
            console.warn(`${key} is missing!`);
          }
        });

        const formValue = removeFileKeys(formattedValues, files);
        formData.append(
          "adminRegisterRequest",
          new Blob([JSON.stringify(formValue)], { type: "application/json" })
        );

        if (!files["aadharCard"] || !files["panCard"] || !files["profile"]) {
          console.error("Error: Required files are missing!");
          return;
        }

        response = await userSignUp(formData);
      } else {
        const formData = new FormData();

        [
          "aadharCard",
          "panCard",
          "finCert",
          "sevaCertificate",
          "profile",
        ].forEach((key) => {
          if (files[key]) {
            formData.append(key, files[key]);
          } else {
            console.warn(`${key} is missing!`);
          }
        });

        const formValue = removeFileKeys(formattedValues, files);
        formData.append(
          "userRegisterRequest",
          new Blob([JSON.stringify(formValue)], { type: "application/json" })
        );

        const isValid = getValidationSchema(values);

        if (isValid) {
          response = await userSignUp(formData);
        } else {
          console.warn("Validation failed inside getValidationSchema");
        }
      }

      if (response?.statusCode === 201) {
        dispatch(setAuthState(true));
        setTimeout(() => {
          navigate(ROUTE_CONSTANTS.REGISTRATION_SUCCESSFUL, {
            state: { role: signUpRole },
          });
        }, 1000);
      }
    } catch (error) {
      toast.error(error?.response?.data?.response);
      console.error("Sign-up error:", error.response?.data || error);
    }
  };

  const pathname = location.pathname.toLowerCase();
  const backgroundImage = pathname.includes(ROUTE_CONSTANTS.SIGN_UP_ADMIN)
    ? SignUpAdminImg
    : SignUpUserImg;

  const handleClosePopup = () => {
    setShowConsentPopup(false);
  };
  const handleAcceptConsent = () => {
    setShowConsentPopup(false);
    handleSubmit(finalSubmissionData);
  };
  const handleSignUpClick = async (value) => {
    try {
      await validationSchema.validate(value, { abortEarly: false });
      const requiredFields = [
        "fullName",
        "email",
        "mobileNumber",
        "dateOfBirth",
        "address",
        "aadharNumber",
        "panNumber",
        "aadharCard",
        "panCard",
        "profile",
        "finCert",
      ];

      if (signUpRole !== SIGNUP_CONSTANTS.USER) {
        requiredFields.splice(requiredFields.indexOf("finCert"), 1);
      }

      const emptyFields = requiredFields.filter(
        (field) =>
          !value[field] ||
          (typeof value[field] === "object" && !value[field]?.name)
      );

      if (emptyFields.length > 0) {
        console.error("Missing Fields:", emptyFields);
        return;
      }

      setFinalSubmissionData(value);
      setShowConsentPopup(true);
    } catch (error) {
      console.error("Validation Errors:", error.errors);
    }
  };

  const isMobile = window.innerWidth < 480;
  return (
    <>
      <div className="main-parent-container">
        <img src={backgroundImage} alt="Welcome" />
        <div className="content-container">
          <Box className="signup-box">
            <Box className="box-header">
              <Typography variant="h5" className="signUp-text">
                {SIGNUP_CONSTANTS.SIGN_UP_TEXT}{" "}
                <span className="highlight">{signUpRole}</span>
              </Typography>
            </Box>
            <Formik
              initialValues={{
                fullName: "",
                email: "",
                mobileNumber: "",
                dateOfBirth: "",
                address: "",
                aadharNumber: "",
                panNumber: "",
                aadharCard: null,
                panCard: null,
                profile: null,
                occupation: signUpRole === SIGNUP_CONSTANTS.USER ? "" : null,
                workPlace: signUpRole === SIGNUP_CONSTANTS.USER ? "" : null,
                sevaType: signUpRole === SIGNUP_CONSTANTS.USER ? "" : null,
                sevaPlace: signUpRole === SIGNUP_CONSTANTS.USER ? "" : null,
                annualIncome: signUpRole === SIGNUP_CONSTANTS.USER ? "" : null,
                finCert: signUpRole === SIGNUP_CONSTANTS.USER ? null : null,
                sevaCertificate:
                  signUpRole === SIGNUP_CONSTANTS.USER ? null : null,
              }}
              validationSchema={validationSchema}
              validateOnBlur={true}
              validateOnChange={true}
            >
              {({
                values,
                errors,
                touched,
                handleChange,
                setFieldValue,
                handleBlur,
                setFieldTouched,
              }) => (
                <Form>
                  <Box className="form">
                    <div className="form-fields">
                      <div className="section">
                        <TextField
                          label={getRequiredLabel(
                            SIGNUP_CONSTANTS.FORM_FIELDS.FULL_NAME_LABEL
                          )}
                          variant="outlined"
                          fullWidth
                          className="input"
                          size="small"
                          name="fullName"
                          value={values.fullName}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          error={touched.fullName && Boolean(errors.fullName)}
                          helperText={touched.fullName && errors.fullName}
                        />

                        <TextField
                          label={getRequiredLabel(
                            SIGNUP_CONSTANTS.FORM_FIELDS.EMAIL_LABEL
                          )}
                          variant="outlined"
                          fullWidth
                          className="input"
                          size="small"
                          name="email"
                          sx={{ marginBottom: "4px" }}
                          value={values.email}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          error={touched.email && Boolean(errors.email)}
                          helperText={touched.email && errors.email}
                        />
                      </div>

                      <div className="section">
                        <TextField
                          label={getRequiredLabel(
                            SIGNUP_CONSTANTS.FORM_FIELDS.MOBILE_NUMBER_LABEL
                          )}
                          variant="outlined"
                          fullWidth
                          className="input"
                          size="small"
                          name="mobileNumber"
                          value={values.mobileNumber}
                          onChange={(event) => {
                            let inputValue = event.target.value.replace(
                              /\D/g,
                              ""
                            );

                            if (
                              inputValue.length === 1 &&
                              !/^[6-9]$/.test(inputValue)
                            ) {
                              inputValue = "";
                            }
                            if (inputValue.length <= 10) {
                              handleChange({
                                target: {
                                  name: "mobileNumber",
                                  value: inputValue,
                                },
                              });
                            }
                          }}
                          onBlur={handleBlur}
                          error={
                            touched.mobileNumber && Boolean(errors.mobileNumber)
                          }
                          helperText={
                            touched.mobileNumber && errors.mobileNumber
                          }
                        />
                        <Box sx={{ flex: 1 }}>
                          <LocalizationProvider dateAdapter={AdapterDayjs}>
                            <DatePicker
                              label={getRequiredLabel(
                                SIGNUP_CONSTANTS.FORM_FIELDS.DATE_OF_BIRTH_LABEL
                              )}
                              value={
                                values.dateOfBirth
                                  ? dayjs(values.dateOfBirth, "DD-MM-YYYY")
                                  : null
                              }
                              onChange={(newValue) => {
                                const formattedDate = newValue
                                  ? newValue.format("DD-MM-YYYY")
                                  : "";
                                setFieldValue("dateOfBirth", formattedDate);
                              }}
                              onClose={() =>
                                setFieldTouched("dateOfBirth", false)
                              }
                              maxDate={dayjs().subtract(18, "year")}
                              format={AUTH_CONSTANT.DATE_DD_MM_YYYY}
                              slotProps={{
                                textField: {
                                  size: "small",
                                  fullWidth: true,
                                  variant: "outlined",
                                  error:
                                    touched.dateOfBirth &&
                                    Boolean(errors.dateOfBirth),
                                  helperText: touched.dateOfBirth
                                    ? errors.dateOfBirth
                                    : "",
                                },
                              }}
                            />
                          </LocalizationProvider>
                        </Box>
                      </div>
                      <TextField
                        label={getRequiredLabel(
                          SIGNUP_CONSTANTS.FORM_FIELDS.ADDRESS_LABEL
                        )}
                        variant="outlined"
                        fullWidth
                        className="input"
                        size="small"
                        name="address"
                        sx={{
                          marginBottom: "4px",
                          "& .MuiInputBase-root": {
                            paddingTop: "16.5px",
                          },
                          "& .MuiInputLabel-root": {
                            zIndex: 1,
                            backgroundColor: "#fff",
                            padding: "0 4px",
                          },
                        }}
                        value={values.address}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        error={touched.address && Boolean(errors.address)}
                        helperText={touched.address && errors.address}
                        multiline
                        rows={4}
                      />

                      {signUpRole === "User" && (
                        <>
                          <div className="section">
                            <TextField
                              label={getRequiredLabel(
                                SIGNUP_CONSTANTS.FORM_FIELDS.OCCUPATION
                              )}
                              variant="outlined"
                              fullWidth
                              size="small"
                              name="occupation"
                              value={values.occupation}
                              onChange={handleChange}
                              onBlur={handleBlur}
                              error={
                                touched.occupation && Boolean(errors.occupation)
                              }
                              helperText={
                                touched.occupation && errors.occupation
                              }
                            />

                            <TextField
                              label={getRequiredLabel(
                                SIGNUP_CONSTANTS.FORM_FIELDS.WORKPLACE
                              )}
                              variant="outlined"
                              fullWidth
                              size="small"
                              name="workPlace"
                              value={values.workPlace}
                              onChange={handleChange}
                              onBlur={handleBlur}
                              error={
                                touched.workPlace && Boolean(errors.workPlace)
                              }
                              helperText={touched.workPlace && errors.workPlace}
                            />
                          </div>

                          <div className="section">
                            <TextField
                              label={getRequiredLabel(
                                SIGNUP_CONSTANTS.FORM_FIELDS.SEVA_PLACE
                              )}
                              variant="outlined"
                              fullWidth
                              size="small"
                              name="sevaPlace"
                              sx={{ marginBottom: "4px" }}
                              value={values.sevaPlace}
                              onChange={handleChange}
                              onBlur={handleBlur}
                              error={
                                touched.sevaPlace && Boolean(errors.sevaPlace)
                              }
                              helperText={touched.sevaPlace && errors.sevaPlace}
                            />

                            <FormControl
                              fullWidth
                              variant="outlined"
                              size="small"
                              error={
                                touched.sevaType && Boolean(errors.sevaType)
                              }
                            >
                              <InputLabel>
                                {getRequiredLabel(
                                  SIGNUP_CONSTANTS.FORM_FIELDS.TYPE_OF_SEVA
                                )}
                              </InputLabel>
                              <Select
                                name="sevaType"
                                value={values.sevaType}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                label={getRequiredLabel(
                                  SIGNUP_CONSTANTS.FORM_FIELDS.TYPE_OF_SEVA
                                )}
                              >
                                <MenuItem value=""></MenuItem>
                                <MenuItem value="TRUSTEE">TRUSTEE</MenuItem>
                                <MenuItem value="EMPLOYEE">EMPLOYEE</MenuItem>
                                <MenuItem value="VOLUNTEER">VOLUNTEER</MenuItem>
                                <MenuItem value="OTHERS">OTHERS</MenuItem>
                              </Select>
                              {touched.sevaType && errors.sevaType && (
                                <FormHelperText>
                                  {errors.sevaType}
                                </FormHelperText>
                              )}
                            </FormControl>
                          </div>

                          <TextField
                            label={getRequiredLabel(
                              SIGNUP_CONSTANTS.FORM_FIELDS.ANNUAL_INCOME
                            )}
                            variant="outlined"
                            fullWidth
                            size="small"
                            name="annualIncome"
                            value={values.annualIncome}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            error={
                              touched.annualIncome &&
                              Boolean(errors.annualIncome)
                            }
                            helperText={
                              touched.annualIncome && errors.annualIncome
                            }
                          />
                        </>
                      )}

                      <div className="section">
                        <TextField
                          label={getRequiredLabel(
                            SIGNUP_CONSTANTS.FORM_FIELDS
                              .AADHAAR_CARD_NUMBER_LABEL
                          )}
                          variant="outlined"
                          fullWidth
                          className="input"
                          size="small"
                          name="aadharNumber"
                          value={values.aadharNumber}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          error={
                            touched.aadharNumber && Boolean(errors.aadharNumber)
                          }
                          helperText={
                            touched.aadharNumber && errors.aadharNumber
                          }
                        />

                        <TextField
                          label={getRequiredLabel(
                            SIGNUP_CONSTANTS.FORM_FIELDS.PAN_CARD_NUMBER_LABEL
                          )}
                          variant="outlined"
                          fullWidth
                          className="input"
                          size="small"
                          name="panNumber"
                          sx={{ marginBottom: "4px" }}
                          value={values.panNumber}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          error={touched.panNumber && Boolean(errors.panNumber)}
                          helperText={touched.panNumber && errors.panNumber}
                        />
                      </div>

                      <Box className="photo-upload-container">
                        <Box className="photo-upload-actions">
                          <Field name="profile">
                            {({ field, meta, form }) => (
                              <>
                                <Button
                                  variant="contained"
                                  component="label"
                                  className="upload-btn"
                                >
                                  {!files.profile
                                    ? "Upload Photo (JPEG ONLY)"
                                    : files.profile.name}
                                  <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/jpeg"
                                    hidden
                                    onChange={(event) => {
                                      const uploadedFile =
                                        event.target.files[0];

                                      if (!uploadedFile) return;

                                      form.setFieldValue(
                                        "profile",
                                        uploadedFile
                                      );
                                      form.setFieldTouched(
                                        "profile",
                                        true,
                                        false
                                      );
                                      form.validateField("profile");

                                      setFiles((prevFiles) => ({
                                        ...prevFiles,
                                        profile: uploadedFile,
                                      }));
                                    }}
                                  />
                                </Button>

                                {meta.touched && meta.error && (
                                  <Typography
                                    variant="caption"
                                    color="error"
                                    sx={{ marginTop: "5px" }}
                                  >
                                    {meta.error}
                                  </Typography>
                                )}

                                {files.profile && (
                                  <Button
                                    variant="text"
                                    className="change-btn"
                                    onClick={() => {
                                      form.setFieldValue("profile", null);
                                      form.setFieldTouched(
                                        "profile",
                                        true,
                                        false
                                      );
                                      form.validateField("profile");

                                      setFiles((prevFiles) => ({
                                        ...prevFiles,
                                        profile: null,
                                      }));

                                      if (fileInputRef.current) {
                                        fileInputRef.current.value = "";
                                      }
                                    }}
                                  >
                                    Change
                                  </Button>
                                )}
                              </>
                            )}
                          </Field>
                        </Box>
                      </Box>
                      <Box className="uploadfiles">
                        {[
                          {
                            label: "Upload Aadhaar Card (JPEG/PDF)",
                            field: "aadharCard",
                          },
                          {
                            label: "Upload PAN Card (JPEG/PDF)",
                            field: "panCard",
                          },
                          ...(signUpRole === SIGNUP_CONSTANTS.USER
                            ? [
                                {
                                  label:
                                    "Upload Financial Certificate From CA (JPEG/PDF)",
                                  field: "finCert",
                                },
                                {
                                  label: "Upload Seva Certificate (JPEG/PDF)",
                                  field: "sevaCertificate",
                                },
                              ]
                            : []),
                        ].map(({ label, field }) => (
                          <Field name={field} key={field}>
                            {({ field: formikField, meta, form }) => (
                              <div className="unique-job-post-file-upload-section">
                                <label
                                  className={`unique-job-post-attach-file-button ${
                                    files[field] ? "file-uploaded-label" : ""
                                  }`}
                                >
                                  {!files[field] && (
                                    <span className="unique-job-post-button-icon">
                                      <AttachFileIcon />
                                    </span>
                                  )}

                                  {files[field]
                                    ? truncateText(files[field]?.name, 30)
                                    : label}

                                  <input
                                    type="file"
                                    ref={fileInputRefs.current[field]}
                                    className="unique-job-post-file-input"
                                    accept=".pdf, .jpeg, .jpg"
                                    onChange={(event) =>
                                      handleFileUpload(
                                        event,
                                        field,
                                        form.setFieldValue,
                                        form.setFieldTouched,
                                        form.validateField
                                      )
                                    }
                                    style={{ display: "none" }}
                                  />
                                </label>

                                {meta.touched && meta.error && (
                                  <Typography variant="caption" color="error">
                                    {meta.error}
                                  </Typography>
                                )}

                                {files[field] && (
                                  <Button
                                    variant="text"
                                    className="change-btn"
                                    onClick={() =>
                                      fileInputRefs.current[
                                        field
                                      ].current.click()
                                    }
                                  >
                                    Change File
                                  </Button>
                                )}
                              </div>
                            )}
                          </Field>
                        ))}
                      </Box>
                    </div>

                    <div className="signup-button">
                      <SignUpBtn
                        variant="primary"
                        size="lg"
                        width="285px"
                        className="view-details-button"
                        type="submit"
                        onClick={() => {
                          handleSignUpClick(values);
                        }}
                      >
                        {SIGNUP_CONSTANTS.BUTTON_TEXT}
                      </SignUpBtn>
                    </div>
                  </Box>
                </Form>
              )}
            </Formik>
          </Box>
        </div>
        <ToastContainer
          autoClose={AUTH_CONSTANT.TOAST_TIMER}
          position={isMobile ? "top-center" : "bottom-right"}
          style={{ zIndex: 999 }}
        />
      </div>
      <ConsentPopup
        open={showConsentPopup}
        onAccept={handleAcceptConsent}
        onClose={handleClosePopup}
      />
    </>
  );
};

SignUpPopup.propTypes = {
  setOpenSignUpPopup: PropTypes.func,
  setOpenJoinsAsClientOrFreelancerPopup: PropTypes.func,
};

export default SignUpPopup;
