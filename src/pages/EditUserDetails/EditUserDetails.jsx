import React, { useEffect, useState } from "react";
import "@src/pages/EditUserDetails/EditUserDetails.scss";
import { Formik, Form, Field, ErrorMessage } from "formik";
import { TextField, Button } from "@mui/material";
import * as Yup from "yup";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers";
import { EDIT_USER_DETAILS_STYLE } from "@src/utils/ColorConstants.jsx";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import { MenuItem } from "@mui/material";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import Tooltip from "@mui/material/Tooltip";
import { useNavigate } from "react-router-dom";
import { updateUser } from "@src/services/UserServices";
import { previewFileFromS3 } from "@src/services/CommonServices";
import { toast, ToastContainer } from "react-toastify";
import OtpVerification from "@src/components/common/OtpVerification/OtpVerification";
import {
  AUTH_CONSTANT,
  EDIT_PROFILE_CONSTANTS,
  ROUTE_CONSTANTS,
  ERROR_MESSAGE,
  ERROR_FALLBACK_CONSTANT,
  ADD_FAMILY_MEMBER_MODEL_CONSTANT,
} from "@src/constants/ui-constants";
import { getTruncatedText } from "@src/utils/CommonUtils";

const EditUserDetails = () => {
  const [userDetails, setUserDetails] = useState(null);
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);
  const [email, setEmail] = useState(userDetails?.email || "");
  const [filePreviews, setFilePreviews] = useState({
    photo: null,
    aadharCard: null,
    panCard: null,
    finCert: null,
    sevaCertificate: null,
  });
  const [openModal, setOpenModal] = useState(false);
  const handleFormChange = (e) => {
    if (dayjs.isDayjs(e)) {
      const isFieldChanged =
        initialValues.dateOfBirth !== e.format("YYYY-MM-DD");
      setIsEditing(isFieldChanged);
      return;
    }
    if (e?.target?.type === "file") {
      const file = e.target.files[0];
      const isFieldChanged = file !== undefined;
      setIsEditing(isFieldChanged);
      return;
    }

    const { name, value } = e.target;
    if (name && name !== "remarks") {
      const isFieldChanged = initialValues[name] !== value;
      setIsEditing(isFieldChanged);
    }
  };
  useEffect(() => {
    const storedData = localStorage.getItem(AUTH_CONSTANT?.USER_DETAILS);
    if (storedData) {
      setUserDetails(JSON.parse(storedData));
    }
  }, []);

  useEffect(() => {
    if (userDetails?.email) {
      setEmail(userDetails.email);
    }
  }, [userDetails]);

  const isAdmin = userDetails?.role === AUTH_CONSTANT.ADMIN_ROLE;
  if (!userDetails) return null;

  const initialValues = {
    fullName: userDetails?.fullName || "",
    dateOfBirth: userDetails?.dateOfBirth || "",
    mobileNumber: userDetails?.mobileNumber || "",
    email: userDetails?.email || "",
    address: userDetails?.address || "",
    remarks: null,
    aadharCard: null,
    panCard: null,
    photo: null,
    ...(isAdmin
      ? {}
      : {
          workPlace: userDetails?.workPlace || "",
          occupation: userDetails?.occupation || "",
          sevaType: userDetails?.sevaType || "",
          sevaPlace: userDetails?.sevaPlace || "",
          finCert: null,
          sevaCert: null,
        }),
  };

  const sevaTypeOptions = ["TRUSTEE", "EMPLOYEE", "VOLUNTEER", "OTHERS"];
  const FILE_SIZE = 1024 * 1024;
  const SUPPORTED_IMAGE_TYPES = ["image/jpeg"];
  const SUPPORTED_DOC_TYPES = ["image/jpeg", "application/pdf"];

  const validationSchema = Yup.object().shape({
    fullName: Yup.string().required("Full name is required"),
    dateOfBirth: Yup.string().required("Date of birth is required"),
    email: Yup.string().email("Invalid email").required("Email is required"),
    address: Yup.string()
      .required("Address is required")
      .min(10, "Address must be at least 10 characters")
      .max(256, "Address cannot exceed 256 characters"),
      
    remarks: Yup.string()
      .required("Remarks is required")
      .min(10, "Remarks must be at least 10 characters")
      .max(256, "Remarks cannot exceed 256 characters"),

    aadharCard: Yup.mixed()
      .nullable()
      .test("fileSize", "Aadhar Card must be less than 1MB", (value) => {
        return !value || (value && value.size <= FILE_SIZE);
      })
      .test("fileType", "Only JPEG and PDF files are allowed", (value) => {
        return !value || (value && SUPPORTED_DOC_TYPES.includes(value.type));
      }),

    panCard: Yup.mixed()
      .nullable()
      .test("fileSize", "PAN Card must be less than 1MB", (value) => {
        return !value || (value && value.size <= FILE_SIZE);
      })
      .test("fileType", "Only JPEG and PDF files are allowed", (value) => {
        return !value || (value && SUPPORTED_DOC_TYPES.includes(value.type));
      }),

    photo: Yup.mixed()
      .nullable()
      .test("fileSize", "Photo must be less than 1MB", (value) => {
        return !value || (value && value.size <= FILE_SIZE);
      })
      .test("fileType", "Only JPEG files are allowed", (value) => {
        return !value || (value && SUPPORTED_IMAGE_TYPES.includes(value.type));
      }),

    ...(isAdmin
      ? {}
      : {
          workPlace: Yup.string()
            .required("Workplace is required")
            .max(50, "Workplace cannot exceed 50 characters"),

          occupation: Yup.string()
            .required("Occupation is required")
            .max(50, "Occupation cannot exceed 50 characters"),

          sevaType: Yup.string()
            .required("Sevatype is required")
            .max(50, "Sevatype cannot exceed 50 characters"),

          sevaPlace: Yup.string()
            .required("Sevaplace is required")
            .max(50, "Sevaplace cannot exceed 50 characters"),

          finCert: Yup.mixed()
            .nullable()
            .test(
              "fileSize",
              "Financial Certificate must be less than 1MB",
              (value) => {
                return !value || (value && value.size <= FILE_SIZE);
              }
            )
            .test(
              "fileType",
              "Only JPEG and PDF files are allowed",
              (value) => {
                return (
                  !value || (value && SUPPORTED_DOC_TYPES.includes(value.type))
                );
              }
            ),

          sevaCertificate: Yup.mixed()
            .nullable()
            .test(
              "fileSize",
              "Seva Certificate must be less than 1MB",
              (value) => {
                return !value || (value && value.size <= FILE_SIZE);
              }
            )
            .test(
              "fileType",
              "Only JPEG and PDF files are allowed",
              (value) => {
                return (
                  !value || (value && SUPPORTED_DOC_TYPES.includes(value.type))
                );
              }
            ),
        }),
  });
  const handleUpdatePopupClick = () => {
    setOpenModal(false);
    navigate(
      isAdmin
        ? ROUTE_CONSTANTS.ADMIN_SERVICE_PROVIDER
        : ROUTE_CONSTANTS.USER_HOME
    );
  };

  const handleSubmit = async (values) => {
    try {
      if (!emailVerified && email !== userDetails.email) {
        toast.error("Please verify your email before submitting");
        return;
      }
      if (
        !values.dateOfBirth ||
        isNaN(new Date(values.dateOfBirth).getTime())
      ) {
        toast.error("Please enter a valid date of birth");
        return;
      }
      const formData = new FormData();
      const updatedFields = {};

      Object.entries(values).forEach(([key, value]) => {
        if (typeof value === "object" && !(value instanceof File)) return;

        if (userDetails[key] !== value) {
          updatedFields[key] = value;
        }
      });

      const fileFields = [
        "aadharCard",
        "panCard",
        "photo",
        ...(isAdmin ? [] : ["finCert", "sevaCertificate"]),
      ];

      const changedFiles = {};
      fileFields.forEach((field) => {
        const originalFile = userDetails[field];
        const newFile = values[field];

        if (newFile instanceof File) {
          changedFiles[field === "photo" ? "profile" : field] = newFile;
        } else if (originalFile && !newFile) {
          changedFiles[field === "photo" ? "profile" : field] = null;
        }
      });

      if (
        Object.keys(updatedFields).length === 0 &&
        Object.keys(changedFiles).length === 0
      ) {
        toast.info("No changes were made.");
        return;
      }

      if (
        Object.keys(updatedFields).length > 0 ||
        Object.keys(changedFiles).length > 0
      ) {
        updatedFields.activationStatus = AUTH_CONSTANT.REVIEW;
      }

      if (updatedFields.dateOfBirth) {
        updatedFields.dateOfBirth = dayjs(updatedFields.dateOfBirth).format(
          "YYYY-MM-DD"
        );
      }

      if (Object.keys(updatedFields).length > 0) {
        const blob = new Blob([JSON.stringify(updatedFields)], {
          type: "application/json",
        });
        formData.append("updateUserRequest", blob);
      }

      Object.entries(changedFiles).forEach(([field, file]) => {
        formData.append(field, file === null ? "" : file);
      });

      const res = await updateUser(userDetails.mobileNumber, formData);

      const existingData =
        JSON.parse(localStorage.getItem(AUTH_CONSTANT.USER_DETAILS)) || {};

      localStorage.setItem(AUTH_CONSTANT.PREVIOUS_EMAIL, existingData.email);

      const {
        email: _excludedEmail,
        mobileNumber: _excludedMobile,
        photo: _photo,
        fullName: _fullName,
        ...fieldsWithoutEmailAndMobile
      } = updatedFields;

      const updatedUser = {
        ...userDetails,
        ...fieldsWithoutEmailAndMobile,
        ...Object.keys(changedFiles).reduce((acc, field) => {
          acc[field] =
            changedFiles[field] instanceof File
              ? userDetails[field]
              : changedFiles[field];
          return acc;
        }, {}),
      };

      updatedUser.email = existingData.email;
      updatedUser.mobileNumber = existingData.mobileNumber;
      updatedUser.photo = existingData.photo;

      localStorage.setItem(
        AUTH_CONSTANT.USER_DETAILS,
        JSON.stringify(updatedUser)
      );

      setOpenModal(true);
    } catch (error) {
      const errorData = error?.response?.data;
      if (typeof errorData === "string") {
        toast.error(errorData);
      } else if (typeof errorData === "object" && errorData !== null) {
        const errorMessages = Object.values(errorData);
        if (errorMessages.length > 0) {
          toast.error(errorMessages);
        } else {
          toast.error(ERROR_FALLBACK_CONSTANT.FIRST_HEADING);
        }
      } else {
        toast.error(ERROR_FALLBACK_CONSTANT.FIRST_HEADING);
      }
    }
  };

  const handleBack = (e) => {
    e.preventDefault();
    if (userDetails?.role === AUTH_CONSTANT.USER_ROLE) {
      navigate(ROUTE_CONSTANTS.USER_HOME);
    } else {
      navigate(ROUTE_CONSTANTS.ADMIN_SERVICE_PROVIDER);
    }
  };

  const handlePreviewFile = async (fileName) => {
    const existingFileUrl = userDetails?.[fileName];
    try {
      await previewFileFromS3(existingFileUrl);
    } catch (error) {
      toast.error(ERROR_MESSAGE.SOMETHING_WENT_WRONG);
      console.error(error);
    }
  };

  const isMobile = window.innerWidth < 480;
  const getRequiredLabel = (labelText) => (
    <>
      <span className="asterisk">*</span>
      {labelText}
    </>
  );
  return (
    <>
      <div className="main-user-form">
        <div className="main-user-form-edit-container">
          <div className="modal-header">
            <span className="title">{AUTH_CONSTANT.EDIT_PROFILE_DETAILS}</span>
          </div>

          <Formik
            enableReinitialize
            initialValues={initialValues}
            validationSchema={validationSchema}
            onSubmit={handleSubmit}
          >
            {({
              values,
              errors,
              touched,
              setFieldValue,
              handleChange,
              handleBlur,
            }) => (
              <Form className="user-form">
                <div className="sub-form">
                  <div className="form-fields">
                    <TextField
                      label="Full Name"
                      size="small"
                      variant="outlined"
                      fullWidth
                      name="fullName"
                      value={values.fullName}
                      onChange={(e) => {
                        handleChange(e);
                        handleFormChange(e);
                      }}
                      onBlur={handleBlur}
                      error={touched.fullName && Boolean(errors.fullName)}
                      helperText={touched.fullName && errors.fullName}
                    />
                  </div>

                  <div className="full-width-field">
                    <div className="email-field">
                      <TextField
                        label="Email"
                        size="small"
                        variant="outlined"
                        fullWidth
                        name="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          setEmailVerified(false);
                          handleFormChange(e);
                          setFieldValue("email", e.target.value);
                        }}
                        onBlur={handleBlur}
                        error={touched.email && Boolean(errors.email)}
                        helperText={touched.email && errors.email}
                        className="email-field"
                      />
                      <OtpVerification
                        email={email}
                        onVerified={setEmailVerified}
                        emailVerified={emailVerified}
                        setEmailVerified={setEmailVerified}
                      />
                    </div>
                  </div>

                  <div className="form-fields">
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                      <DatePicker
                        label="Date of Birth"
                        value={
                          values.dateOfBirth &&
                          dayjs(
                            values.dateOfBirth,
                            AUTH_CONSTANT.DATE_YYYY_MM_DD
                          ).isValid()
                            ? dayjs(
                                values.dateOfBirth,
                                AUTH_CONSTANT.DATE_YYYY_MM_DD
                              )
                            : null
                        }
                        maxDate={dayjs().subtract(18, "year")}
                        onChange={(date) => {
                          handleFormChange(date);
                          setFieldValue(
                            "dateOfBirth",
                            date && date.isValid()
                              ? date.format(AUTH_CONSTANT.DATE_YYYY_MM_DD)
                              : ""
                          );
                        }}
                        format={AUTH_CONSTANT.DATE_DD_MM_YYYY}
                        slotProps={{
                          textField: {
                            size: "small",
                            variant: "outlined",
                            fullWidth: true,
                            error:
                              touched.dateOfBirth &&
                              Boolean(errors.dateOfBirth),
                            helperText:
                              touched.dateOfBirth && errors.dateOfBirth,
                            error:
                              touched.dateOfBirth &&
                              Boolean(errors.dateOfBirth),
                            helperText:
                              touched.dateOfBirth && errors.dateOfBirth,
                          },
                        }}
                      />
                    </LocalizationProvider>

                    <TextField
                      label="Address"
                      size="small"
                      variant="outlined"
                      fullWidth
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

                  {!isAdmin && (
                    <>
                      <div className="form-fields">
                        <TextField
                          label="Workplace"
                          size="small"
                          variant="outlined"
                          fullWidth
                          name="workPlace"
                          value={values.workPlace}
                          onChange={(e) => {
                            handleChange(e);
                            handleFormChange(e);
                          }}
                          onBlur={handleBlur}
                          error={touched.workPlace && Boolean(errors.workPlace)}
                          helperText={touched.workPlace && errors.workPlace}
                        />
                        <TextField
                          label="Occupation"
                          size="small"
                          variant="outlined"
                          fullWidth
                          name="occupation"
                          value={values.occupation}
                          onChange={(e) => {
                            handleChange(e);
                            handleFormChange(e);
                          }}
                          onBlur={handleBlur}
                          error={
                            touched.occupation && Boolean(errors.occupation)
                          }
                          helperText={touched.occupation && errors.occupation}
                        />
                      </div>

                      <div className="form-fields">
                        <TextField
                          label="Seva Type"
                          size="small"
                          variant="outlined"
                          fullWidth
                          name="sevaType"
                          value={values.sevaType}
                          onChange={(e) => {
                            handleChange(e);
                            handleFormChange(e);
                          }}
                          onBlur={handleBlur}
                          error={touched.sevaType && Boolean(errors.sevaType)}
                          helperText={touched.sevaType && errors.sevaType}
                          select
                        >
                          {sevaTypeOptions.map((option) => (
                            <MenuItem key={option} value={option}>
                              {option}
                            </MenuItem>
                          ))}
                        </TextField>
                        <TextField
                          label="Seva Place"
                          size="small"
                          variant="outlined"
                          fullWidth
                          name="sevaPlace"
                          value={values.sevaPlace}
                          onChange={(e) => {
                            handleChange(e);
                            handleFormChange(e);
                          }}
                          onBlur={handleBlur}
                          error={touched.sevaPlace && Boolean(errors.sevaPlace)}
                          helperText={touched.sevaPlace && errors.sevaPlace}
                        />
                      </div>
                    </>
                  )}
                  {isEditing && (
                    <div className="full-width-field">
                      <TextField
                        label={getRequiredLabel("Remarks")}
                        size="small"
                        variant="outlined"
                        fullWidth
                        name="remarks"
                        value={values.remarks}
                        onChange={(e) => {
                          handleChange(e);
                          handleFormChange(e);
                        }}
                        onBlur={handleBlur}
                        error={touched.remarks && Boolean(errors.remarks)}
                        helperText={touched.remarks && errors.remarks}
                        className="remarks-field"
                      />
                    </div>
                  )}
                  <div className="upload-files">
                    {[
                      "photo",
                      "aadharCard",
                      "panCard",
                      ...(isAdmin ? [] : ["finCert", "sevaCertificate"]),
                    ].map((fieldName) => {
                      const existingFileUrl = userDetails?.[fieldName];
                      const fileValue = values[fieldName];
                      const isExistingFileUrl =
                        existingFileUrl && existingFileUrl.trim() !== "";
                      const hasNewFile = fileValue instanceof File;
                      const shouldShowPreview =
                        isExistingFileUrl && !hasNewFile;
                      const previewUrl =
                        filePreviews[fieldName] || existingFileUrl;

                      const displayFieldName = fieldName;

                      const uploadLabel =
                        fileValue?.name?.length > 5
                          ? getTruncatedText(fileValue.name, 15)
                          : `Upload ${
                              displayFieldName === "photo"
                                ? "Profile Picture (JPEG)"
                                : displayFieldName === "aadharCard"
                                ? "Aadhaar Card (PDF/JPEG)"
                                : displayFieldName === "panCard"
                                ? "PAN Card (PDF/JPEG)"
                                : displayFieldName === "finCert"
                                ? "Financial Certificate From CA (PDF/JPEG)"
                                : "Seva Certificate (PDF/JPEG)"
                            }`;

                      return (
                        <div className="photo-upload-actions" key={fieldName}>
                          <Field name={fieldName}>
                            {({ form }) => (
                              <div>
                                <input
                                  type="file"
                                  accept={
                                    fieldName === "photo"
                                      ? "image/jpeg"
                                      : "application/pdf, image/jpeg"
                                  }
                                  hidden
                                  id={fieldName}
                                  onChange={(event) => {
                                    handleFormChange(event);
                                    const file = event.currentTarget.files[0];
                                    form.setFieldValue(fieldName, file);
                                    form.setFieldTouched(
                                      fieldName,
                                      true,
                                      false
                                    );
                                    form.validateField(fieldName);
                                  }}
                                />
                                <label htmlFor={fieldName}>
                                  <Button
                                    variant="contained"
                                    component="span"
                                    className="upload-btn"
                                  >
                                    <CloudUploadIcon />
                                    <Tooltip title={uploadLabel} arrow>
                                      <span>{uploadLabel}</span>
                                    </Tooltip>
                                  </Button>
                                </label>
                                {shouldShowPreview && previewUrl && (
                                  <div className="file-links">
                                    {fieldName === "photo" ? (
                                      <div
                                        className="links"
                                        onClick={() => {
                                          handlePreviewFile(fieldName);
                                        }}
                                      >
                                        View Profile Picture
                                      </div>
                                    ) : (
                                      <div
                                        className="links"
                                        onClick={() => {
                                          handlePreviewFile(fieldName);
                                        }}
                                      >
                                        {fieldName === "aadharCard"
                                          ? "View Aadhaar Card"
                                          : fieldName === "panCard"
                                          ? "View PAN Card"
                                          : fieldName === "finCert"
                                          ? "View Financial Certificate"
                                          : fieldName === "sevaCertificate" &&
                                            "View Seva Certificate"}
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            )}
                          </Field>
                          <ErrorMessage
                            name={fieldName}
                            component="div"
                            className="error"
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="form-actions">
                  <Button
                    type="button"
                    variant="outlined"
                    className="back-btn"
                    onClick={handleBack}
                  >
                    {EDIT_PROFILE_CONSTANTS.BACK}
                  </Button>
                  <Button
                    type="submit"
                    variant="contained"
                    color="primary"
                    className="update-btn"
                    onClick={() => {
                      if (
                        JSON.stringify(values) === JSON.stringify(initialValues)
                      ) {
                        toast.info("No changes made");
                      }
                    }}
                  >
                    {EDIT_PROFILE_CONSTANTS.UPDATE_PROFILE}
                  </Button>
                </div>
              </Form>
            )}
          </Formik>
        </div>
      </div>
      {openModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>{EDIT_PROFILE_CONSTANTS.MODAL_TITLE}</h3>
            <p>
              {userDetails.role == AUTH_CONSTANT.ADMIN_ROLE
                ? EDIT_PROFILE_CONSTANTS.MODAL_MESSAGE_ADMIN
                : EDIT_PROFILE_CONSTANTS.MODAL_MESSAGE}
            </p>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              className="popup-update-btn"
              onClick={handleUpdatePopupClick}
              sx={EDIT_USER_DETAILS_STYLE}
            >
              {EDIT_PROFILE_CONSTANTS.MODAL_BUTTON_TEXT}
            </Button>
          </div>
        </div>
      )}
      <ToastContainer
        autoClose={AUTH_CONSTANT.TOAST_TIMER}
        position={isMobile ? "top-center" : "bottom-right"}
        style={{ zIndex: 999 }}
      />
    </>
  );
};

export default EditUserDetails;
