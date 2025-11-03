import { TextField, Button, useTheme, useMediaQuery, Box } from "@mui/material";
import "@src/pages/EditServiceProvider/EditServiceProvider.scss";
import { Formik } from "formik";
import { Form, useLocation, useNavigate, useParams } from "react-router-dom";
import { getRequiredLabel } from "@src/utils/CommonUtils";
import PropTypes from "prop-types";
import { EDIT_USER_DETAILS_STYLE } from "@src/utils/ColorConstants.jsx";
import * as Yup from "yup";
import { toast, ToastContainer } from "react-toastify";
import {
  SERVICE_PROVIDER_FORM_CONSTANTS,
  AUTH_CONSTANT,
  EDIT_PROFILE_CONSTANTS,
} from "@src/constants/ui-constants";
import { useEffect, useState } from "react";
import { getUserDetailsByMobileNumber } from "@src/services/CommonServices";
import { updateServiceProvider } from "@src/services/serviceproviderServices";
import OtpVerification from "@src/components/common/OtpVerification/OtpVerification";

const EditServiceProvider = () => {
  const navigate = useNavigate();
  const { mobileNumber } = useParams();
  const [openModal, setOpenModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const [initialValues, setInitialValues] = useState({
    serviceName: "",
    email: "",
    address: "",
    mobileNumber: "",
    typeOfService: "",
    discountRate: "",
    remarks: "",
  });
  const [emailVerified, setEmailVerified] = useState(false);
  const [emailChanged, setEmailChanged] = useState(false);
  const [email, setEmail] = useState("");
  const baseUserDetails = JSON.parse(localStorage.getItem("baseUserDetails"));
  const adminMobileNumber = baseUserDetails?.mobileNumber;
  const emailFromStorage = localStorage.getItem("editedServiceProviderEmail");
  const PrevEmailFromStorage = localStorage.getItem("previousEmail");
  const location = useLocation();
  const { item } = location.state || {};

  const validationSchema = (isEditing) =>
    Yup.object({
      serviceName: Yup.string()
        .matches(/^[A-Za-z\s]+$/, "Service Name must contain only letters")
        .required("Service Name is Required"),

      email: Yup.string().matches(
        /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
        "Invalid email format"
      ),
      address: Yup.string()
        .max(256, "Address cannot exceed 256 characters")
        .required("Address is Required").min(10, "Address cannot be less than 10 characters"),

      mobileNumber: Yup.string().matches(
        /^[6789]\d{9}$/,
        "Mobile Number must start with 6, 7, 8, or 9 and be 10 digits long"
      ),
      typeOfService: Yup.string().required("Type Of Service is Required"),

      discountRate: Yup.string().required("Benefits For The Users is Required"),
      remarks: isEditing
        ? Yup.string()
            .required("Remarks is Required")
            .max(500, "Remarks cannot exceed 500 characters").min(10, "Remarks cannot be less than 10 characters")
        : Yup.string().notRequired(),
    });

  useEffect(() => {
    if (item) {
      const cleanedItem = { ...item };
      cleanedItem.remarks = "";
      Object.keys(cleanedItem).forEach((key) => {
        if (cleanedItem[key] === "---") {
          cleanedItem[key] = "";
        }
      });
      setInitialValues(cleanedItem);
      setEmail(cleanedItem.email || "");
      localStorage.setItem(
        AUTH_CONSTANT.EDIT_SERVICE_PROVIDER_EMAIL,
        cleanedItem.email || ""
      );
      setEmailVerified(true);
    }
  }, [mobileNumber]);

  const handleUpdatePopupClick = () => {
    setOpenModal(false);
    navigate("/admin/service-providers");
  };

  const handleSubmit = async (values) => {
    if (
      [emailFromStorage, PrevEmailFromStorage].includes(!email) &&
      !emailVerified
    ) {
      toast.error("Please verify your email before submitting.");
      return;
    }
    try {
      const updatedFields = Object.keys(values).reduce((acc, key) => {
        if (values[key] !== initialValues[key] && values[key] !== "") {
          acc[key] = values[key];
        }
        return acc;
      }, {});
      if (email !== initialValues.email) {
        updatedFields.email = email;
      }
      if (Object.keys(updatedFields).length === 0) {
        toast.info("No changes detected.");
        return;
      }
      const response = await updateServiceProvider(
        initialValues.id,
        adminMobileNumber,
        updatedFields
      );
      if (response.statusCode == "202") {
        setOpenModal(true);
      }
    } catch (error) {
      console.error("Error updating service provider:", error);
      toast.error("Failed to update service provider.");
    }
  };
  const handleFormChange = (e) => {
    const { name, value } = e.target;
    if (name !== "remarks") {
      const isFieldChanged = initialValues[name] !== value;
      setIsEditing(isFieldChanged);
    }
  };

  const handleEmailChange = (e) => {
    const newEmail = e.target.value;
    setEmail(newEmail);
    setEmailChanged(newEmail !== emailFromStorage);
    if (newEmail !== emailFromStorage) {
      setEmailVerified(false);
    }
    setIsEditing(true);
  };

  const theme = useTheme();
  const isSmallScreen = useMediaQuery(theme.breakpoints.down("sm"));
  const isMobile = window.innerWidth < 480;
    const getRequiredLabel = (labelText) => (
  <>
    <span className="asterisk" >*</span>
    {labelText}
  </>
);
  return (
    <>
      {" "}
      <div className="main-service-form">
        <div className="main-service-form-edit-container">
          <div className="modal-header">
            <span className="title">Edit Service Provider</span>
          </div>

          <Formik
            enableReinitialize
            initialValues={initialValues}
            validationSchema={validationSchema(isEditing)}
            onSubmit={handleSubmit}
          >
            {({
              values,
              errors,
              touched,
              handleChange,
              handleBlur,
              handleSubmit,
            }) => (
              <Form className="service-provider-form" onSubmit={handleSubmit}>
                <div className="sub-form">
                  <div className="form-fields">
                    <TextField
                      label={getRequiredLabel(
                        SERVICE_PROVIDER_FORM_CONSTANTS.FULLNAME
                      )}
                      size="small"
                      sx={{ mb: 0 }}
                      variant="outlined"
                      fullWidth
                      className="input"
                      type="serviceName"
                      name="serviceName"
                      value={values.serviceName}
                      onChange={(e) => {
                        handleChange(e);
                        handleFormChange(e);
                      }}
                      onBlur={handleBlur}
                      error={touched.serviceName && Boolean(errors.serviceName)}
                      helperText={touched.serviceName && errors.serviceName}
                    />

                    <TextField
                      label={SERVICE_PROVIDER_FORM_CONSTANTS.MOBILE_NUMBER}
                      size="small"
                      sx={{ mb: 0 }}
                      variant="outlined"
                      fullWidth
                      className="input"
                      type="mobileNumber"
                      name="mobileNumber"
                      value={values.mobileNumber}
                      onChange={(e) => {
                        handleChange(e);
                        handleFormChange(e);
                      }}
                      onBlur={handleBlur}
                      error={
                        touched.mobileNumber && Boolean(errors.mobileNumber)
                      }
                      helperText={touched.mobileNumber && errors.mobileNumber}
                    />
                  </div>
                  <div className="form-fields">
                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 1,
                        flexWrap: "nowrap",
                        width: "100%",
                      }}
                    >
                      <TextField
                        label={SERVICE_PROVIDER_FORM_CONSTANTS.EMAIL}
                        size="small"
                        variant="outlined"
                        type="email"
                        name="email"
                        value={email}
                        onChange={(e) => {
                          handleEmailChange(e);
                          handleFormChange(e);
                        }}
                        onBlur={handleBlur}
                        error={touched.email && Boolean(errors.email)}
                        helperText={touched.email && errors.email}
                        fullWidth
                        sx={{
                          flex: 1,
                          minWidth: isSmallScreen ? "180px" : "auto",
                        }}
                      />

                      <Box
                        sx={{
                          flexShrink: 0,
                          minWidth: isSmallScreen ? "fit-content" : "auto",
                        }}
                      >
                        <OtpVerification
                          email={email}
                          onVerified={setEmailVerified}
                          emailVerified={emailVerified}
                          setEmailVerified={setEmailVerified}
                          disableVerify={!emailChanged}
                        />
                      </Box>
                    </Box>
                  </div>

                  <div className="form-fields">
                    <TextField
                      label={getRequiredLabel(
                        SERVICE_PROVIDER_FORM_CONSTANTS.ADDRESS
                      )}
                      size="small"
                      sx={{ mb: 0 }}
                      variant="outlined"
                      fullWidth
                      className="input"
                      type="address"
                      name="address"
                      value={values.address}
                      onChange={(e) => {
                        handleChange(e);
                        handleFormChange(e);
                      }}
                      onBlur={handleBlur}
                      error={touched.address && Boolean(errors.address)}
                      helperText={touched.address && errors.address}
                    />
                  </div>

                  <div className="form-fields">
                    <TextField
                      label={getRequiredLabel(
                        SERVICE_PROVIDER_FORM_CONSTANTS.TYPE_OF_SERVICE
                      )}
                      size="small"
                      sx={{ mb: 0 }}
                      variant="outlined"
                      fullWidth
                      className="input"
                      type="typeOfService"
                      name="typeOfService"
                      value={values.typeOfService}
                      onChange={(e) => {
                        handleChange(e);
                        handleFormChange(e);
                      }}
                      onBlur={handleBlur}
                      error={
                        touched.typeOfService && Boolean(errors.typeOfService)
                      }
                      helperText={touched.typeOfService && errors.typeOfService}
                    />
                    <TextField
                      label={getRequiredLabel(
                        SERVICE_PROVIDER_FORM_CONSTANTS.DISCOUNT_RATE
                      )}
                      size="small"
                      sx={{ mb: 0 }}
                      variant="outlined"
                      fullWidth
                      className="input"
                      type="discountRate"
                      name="discountRate"
                      value={values.discountRate}
                      onChange={(e) => {
                        handleChange(e);
                        handleFormChange(e);
                      }}
                      onBlur={handleBlur}
                      error={
                        touched.discountRate && Boolean(errors.discountRate)
                      }
                      helperText={touched.discountRate && errors.discountRate}
                    />
                  </div>
                  {isEditing && (
                    <div className="form-fields">
                      <TextField
                        label={getRequiredLabel("Required")}
                        size="small"
                        sx={{ mb: 0 }}
                        variant="outlined"
                        fullWidth
                        className="input"
                        name="remarks"
                        value={values.remarks}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        error={touched.remarks && Boolean(errors.remarks)}
                        helperText={touched.remarks && errors.remarks}
                      />
                    </div>
                  )}
                </div>

                <div className="form-actions">
                  <button
                    type="button"
                    className="backbutton"
                    onClick={() => navigate("/admin/service-providers")}
                  >
                    Back
                  </button>
                  <button type="submit" className="add-button">
                    Update
                  </button>
                </div>
              </Form>
            )}
          </Formik>
          <ToastContainer
            autoClose={AUTH_CONSTANT.TOAST_TIMER}
            position={isMobile ? "top-center" : "bottom-right"}
            style={{ zIndex: 999 }}
          />
        </div>
      </div>
      {openModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>{EDIT_PROFILE_CONSTANTS.MODAL_TITLE}</h3>
            <p>{EDIT_PROFILE_CONSTANTS.MODAL_MESSAGE}</p>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              className="popup-update-btn"
              onClick={() => handleUpdatePopupClick()}
              sx={EDIT_USER_DETAILS_STYLE}
            >
              {EDIT_PROFILE_CONSTANTS.MODAL_BUTTON_TEXT}
            </Button>
          </div>
        </div>
      )}
    </>
  );
};

EditServiceProvider.propTypes = {
  onClose: PropTypes.func,
  mobileNumber: PropTypes.string,
};

export default EditServiceProvider;