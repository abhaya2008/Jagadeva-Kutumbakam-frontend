import { useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  TextField,
  Button,
  Tooltip,
} from "@mui/material";
import { Formik, Form, Field, ErrorMessage } from "formik";
import PropTypes from "prop-types";
import { familyMemberValidationSchema } from "@src/components/AddFamilyMember/AddFamilyValidation.jsx";
import "@src/components/AddFamilyMember/AddFamilyMemberModal.scss";
import {
  ADD_FAMILY_MEMBER_MODEL_CONSTANT,
  COLOR_CONSTANTS,
  ERROR_MESSAGE,
  AUTH_CONSTANT
} from "@src/constants/ui-constants";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import Buttons from "@src/components/common/Button/Button";
import { previewFileFromS3 } from "@src/services/CommonServices";

const AddFamilyMemberModal = ({ isOpen, onClose, onSubmit, editingMember }) => {
  const isEditing = !!editingMember;
  const [filePreviews, setFilePreviews] = useState({
    profile: null,
    aadhaarcard: null,
    pancard: null,
    noIncomeCertificate: null,
  });
  const [fileErrors, setFileErrors] = useState({
    profile: "",
    aadhaarcard: "",
    pancard: "",
    noIncomeCertificate: "",
  });
  const mapFormToApiFields = (formData) => {
    return {
      ...formData,
      photo: formData.profile,
      aadharCard: formData.aadhaarcard,
      panCard: formData.pancard,
      noIncomeCertificate: formData.noIncomeCertificate,
    };
  };
  const getChangedFields = (currentValues, initialValues) => {
    const changedFields = {};

    Object.keys(currentValues).forEach((key) => {
      if (key === "id") {
        changedFields[key] = currentValues[key];
        return;
      }

      if (key === "dateOfBirth") {
        const currentDate = currentValues[key]
          ? dayjs.isDayjs(currentValues[key])
            ? currentValues[key].format("YYYY-MM-DD")
            : dayjs(currentValues[key]).format("YYYY-MM-DD")
          : null;

        const initialDate = initialValues[key]
          ? dayjs.isDayjs(initialValues[key])
            ? initialValues[key].format("YYYY-MM-DD")
            : dayjs(initialValues[key]).format("YYYY-MM-DD")
          : null;

        if (currentDate !== initialDate) {
          changedFields[key] = currentValues[key];
        }
      }
      else if (["profile", "aadhaarcard", "pancard", "noIncomeCertificate"].includes(key)) {
        if (currentValues[key] instanceof File) {
          changedFields[key] = currentValues[key];
        } else if (currentValues[key] !== initialValues[key]) {
          changedFields[key] = currentValues[key];
        }
      }
      else if (currentValues[key] !== initialValues[key]) {
        changedFields[key] = currentValues[key];
      }
    });

    return changedFields;
  };
  const validateFile = (file, fieldName) => {
    if (!file) {
      if (fieldName === "pancard" && isEditing) {
        setFileErrors((prev) => ({
          ...prev,
          [fieldName]: "",
        }));
        return true;
      }

      if (isEditing) {
        setFileErrors((prev) => ({
          ...prev,
          [fieldName]: "",
        }));
        return true;
      }

      if (fieldName !== "pancard") {
        setFileErrors((prev) => ({
          ...prev,
          [fieldName]: "Please upload the required file.",
        }));
        return false;
      }
      return true;
    }
    if (file.size > 1024 * 1024 && fieldName !== "pancard") {
      setFileErrors((prev) => ({
        ...prev,
        [fieldName]: "File size must not exceed 1MB.",
      }));
      return false;
    }

    if (
      fieldName === "profile" &&
      !["image/jpeg", "image/jpg"].includes(file.type)
    ) {
      setFileErrors((prev) => ({
        ...prev,
        [fieldName]: "Only JPEG format is allowed for profile pictures.",
      }));
      return false;
    }

    if (
      ["aadhaarcard", "pancard", "noIncomeCertificate"].includes(fieldName) &&
      !["application/pdf", "image/jpeg", "image/jpg"].includes(file.type)
    ) {
      setFileErrors((prev) => ({
        ...prev,
        [fieldName]: "Only PDF or JPEG format is allowed.",
      }));
      return false;
    }

    setFileErrors((prev) => ({ ...prev, [fieldName]: "" }));
    return true;
  };
  const handlePreviewFile = async (fileName) => {
    const apiFieldName =
      fileName === "profile"
        ? "photo"
        : fileName === "aadhaarcard"
          ? "aadharCard"
          : fileName === "pancard"
            ? "panCard"
            : "noIncomeCertificate";
    const existingFileUrl = editingMember?.[apiFieldName];
    try {
      await previewFileFromS3(existingFileUrl);
    } catch (error) {
      console.error(error);
    }
  };
  const handleFileChange = (event, fieldName, form) => {
    const file = event.currentTarget.files[0];

    if (!file) {
      setFilePreviews((prev) => ({
        ...prev,
        [fieldName]: null,
      }));
      form.setFieldValue(fieldName, null);
      if (!isEditing && fieldName !== "pancard") {
        setFileErrors((prev) => ({
          ...prev,
          [fieldName]: "Please upload the required file.",
        }));
      } else {
        setFileErrors((prev) => ({
          ...prev,
          [fieldName]: "",
        }));
      }
      return;
    }
    if (validateFile(file, fieldName)) {
      form.setFieldValue(fieldName, file);
      form.setFieldTouched(fieldName, true, false);

      if (fieldName === "profile") {
        const reader = new FileReader();
        reader.onload = () => {
          setFilePreviews((prev) => ({
            ...prev,
            [fieldName]: reader.result,
          }));
        };
        reader.readAsDataURL(file);
      }
    } else {
      form.setFieldValue(fieldName, null);
      setFilePreviews((prev) => ({
        ...prev,
        [fieldName]: null,
      }));
    }
  };
  return (
    <Dialog
      open={isOpen}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      PaperProps={{
        sx: {
          '@media (max-width: 768px)': {
            maxHeight: '70%',
            width: '100%',
            margin: 0,
            alignSelf: 'flex-end'
          },
        },
      }}
    >      <DialogTitle
      sx={{
        color: COLOR_CONSTANTS.BRIGHT_ORANGE_V1,
        fontSize: "24px",
        fontWeight: "bold",

      }}
    >
        {isEditing
          ? ADD_FAMILY_MEMBER_MODEL_CONSTANT.UPDATE_POPUP_HEADING
          : ADD_FAMILY_MEMBER_MODEL_CONSTANT.HEADING}
      </DialogTitle>
      {!isEditing && <p className="note">
        <span className="asterik">*</span>Note:{" "}<span>{ADD_FAMILY_MEMBER_MODEL_CONSTANT.NOTE}</span>
      </p>
      }
      <DialogContent>
        <LocalizationProvider dateAdapter={AdapterDayjs}>
          <Formik
            initialValues={{
              id: editingMember?.id || "",
              fullName: editingMember?.fullName || "",
              aadharNumber: editingMember?.aadharNumber || "",
              panNumber: editingMember?.panNumber || "",
              relationship: editingMember?.relationship || "",
              dateOfBirth: editingMember?.dateOfBirth
                ? dayjs(editingMember.dateOfBirth, AUTH_CONSTANT.DATE_YYYY_MM_DD).isValid()
                  ? dayjs(editingMember.dateOfBirth, AUTH_CONSTANT.DATE_YYYY_MM_DD)
                  : null
                : null,
              profile: editingMember?.photo || null,
              aadhaarcard: editingMember?.aadharCard || null,
              pancard: editingMember?.panCard || null,
              noIncomeCertificate: editingMember?.noIncomeCertificate || null,
              remarks: "",
            }}
            validationSchema={familyMemberValidationSchema(isEditing)}
            onSubmit={(values, { resetForm }) => {
              let allValid = true;
              ["profile", "aadhaarcard", "noIncomeCertificate"].forEach((fieldName) => {
                if (!values[fieldName] && !isEditing) {
                  setFileErrors((prev) => ({
                    ...prev,
                    [fieldName]: "Please upload the required file.",
                  }));
                  allValid = false;
                }
              });
              if (!allValid) return
              const fieldsToSubmit = isEditing
                ? getChangedFields(values, {
                  ...editingMember,
                  profile: editingMember?.photo || null,
                  aadhaarcard: editingMember?.aadharCard || null,
                  pancard: editingMember?.panCard || null,
                  noIncomeCertificate: editingMember?.noIncomeCertificate || null,
                  dateOfBirth: editingMember?.dateOfBirth
                    ? dayjs(editingMember.dateOfBirth, AUTH_CONSTANT.DATE_YYYY_MM_DD).isValid()
                      ? dayjs(editingMember.dateOfBirth, AUTH_CONSTANT.DATE_YYYY_MM_DD)
                      : null
                    : null,
                })
                : values;
              if (fieldsToSubmit.dateOfBirth && dayjs.isDayjs(fieldsToSubmit.dateOfBirth)) {
                fieldsToSubmit.dateOfBirth = fieldsToSubmit.dateOfBirth.format("YYYY-MM-DD");
              }
              const apiFormattedData = mapFormToApiFields(fieldsToSubmit);
              const cleanedValues = Object.fromEntries(
                Object.entries(apiFormattedData).filter(
                  ([_, value]) =>
                    value !== null && value !== undefined && value !== ""
                )
              );

              onSubmit(cleanedValues, values.id);
              resetForm();
              onClose();
            }}
          >
            {({ values, setFieldValue, errors, touched }) => (
              <Form>
                <Field
                  as={TextField}
                  name="fullName"
                  label={
                    <>
                      <span className="asterik">*</span>{" "}
                      {ADD_FAMILY_MEMBER_MODEL_CONSTANT.LABELS.fullName}
                    </>
                  }
                  fullWidth
                  sx={{
                    "& label.Mui-focused": { color: "black" },
                    "& .MuiOutlinedInput-root": {
                      "&:hover fieldset": { borderColor: "black" },
                      "&.Mui-focused fieldset": { borderColor: "black" },
                    },
                  }}
                />
                <ErrorMessage
                  name="fullName"
                  component="div"
                  className="error"
                />
                <Field
                  as={TextField}
                  name="aadharNumber"
                  label={
                    <>
                      <span className="asterik">*</span>{" "}
                      {ADD_FAMILY_MEMBER_MODEL_CONSTANT.LABELS.aadharNumber}
                    </>
                  }
                  fullWidth
                  margin="dense"
                  disabled={isEditing}
                  sx={{
                    "& label.Mui-focused": { color: "black" },
                    "& .MuiOutlinedInput-root": {
                      "&:hover fieldset": { borderColor: "black" },
                      "&.Mui-focused fieldset": { borderColor: "black" },
                    },
                  }}
                />
                {!isEditing && (
                  <ErrorMessage
                    name="aadharNumber"
                    component="div"
                    className="error"
                  />
                )}
                <Field
                  as={TextField}
                  name="panNumber"
                  label={
                    <>
                      <span className="asterik">*</span>{" "}
                      {ADD_FAMILY_MEMBER_MODEL_CONSTANT.LABELS.panNumber}
                    </>
                  }
                  fullWidth
                  margin="dense"
                  disabled={isEditing}
                  sx={{
                    "& label.Mui-focused": { color: "black" },
                    "& .MuiOutlinedInput-root": {
                      "&:hover fieldset": { borderColor: "black" },
                      "&.Mui-focused fieldset": { borderColor: "black" },
                    },
                  }}
                />
                {!isEditing && (
                  <ErrorMessage
                    name="panNumber"
                    component="div"
                    className="error"
                  />
                )}
                <Field
                  as={TextField}
                  name="relationship"
                  fullWidth
                  margin="dense"
                  label={
                    <>
                      <span className="asterik">*</span>{" "}
                      {ADD_FAMILY_MEMBER_MODEL_CONSTANT.LABELS.relationship}
                    </>
                  }
                  sx={{
                    "& label.Mui-focused": { color: "black" },
                    "& .MuiOutlinedInput-root": {
                      "&:hover fieldset": { borderColor: "black" },
                      "&.Mui-focused fieldset": { borderColor: "black" },
                    },
                  }}
                />
                <ErrorMessage
                  name="relationship"
                  component="div"
                  className="error"
                />

                <DatePicker
                  label={
                    <>
                      <span className="asterik">*</span> Date of Birth
                    </>
                  }
                  value={
                    values.dateOfBirth && dayjs(values.dateOfBirth, AUTH_CONSTANT.DATE_YYYY_MM_DD).isValid()
                      ? dayjs(values.dateOfBirth, AUTH_CONSTANT.DATE_YYYY_MM_DD)
                      : null
                  }
                  maxDate={dayjs().subtract(18, "year")}
                  onChange={(value) => {
                    setFieldValue(
                      "dateOfBirth",
                      value && value.isValid() ? value.format(AUTH_CONSTANT.DATE_YYYY_MM_DD) : ""
                    );
                  }}
                  format={AUTH_CONSTANT.DATE_DD_MM_YYYY}
                  slotProps={{
                    textField: {
                      name: "dateOfBirth",
                      fullWidth: true,
                      margin: "dense",
                      error: touched.dateOfBirth && Boolean(errors.dateOfBirth),
                      helperText: touched.dateOfBirth && errors.dateOfBirth,
                      sx: {
                        "& label.Mui-focused": { color: "black" },
                        "& .MuiOutlinedInput-root": {
                          "&:hover fieldset": { borderColor: "black" },
                          "&.Mui-focused fieldset": { borderColor: "black" },
                        },
                      },
                    },
                  }}
                />

                {isEditing && (
                  <>
                    <Field
                      as={TextField}
                      name="remarks"
                      label={<>
                        <span className="asterik">*</span>Remark</>}
                      fullWidth
                      margin="dense"
                      multiline
                      rows={3}
                      sx={{
                        "& label.Mui-focused": { color: "black" },
                        "& .MuiOutlinedInput-root": {
                          "&:hover fieldset": { borderColor: "black" },
                          "&.Mui-focused fieldset": { borderColor: "black" },
                        },
                      }}
                    />
                    <ErrorMessage
                      name="remarks"
                      component="div"
                      className="error"
                    />
                  </>
                )}

                <div className="upload-files">
                  {["profile", "aadhaarcard", "pancard", "noIncomeCertificate"].map((fieldName) => {
                    const shouldShowError =
                      fieldName !== "pancard" ||
                      !isEditing ||
                      (fieldName === "pancard" && values[fieldName] instanceof File);
                    const apiFieldName =
                      fieldName === "profile"
                        ? "photo"
                        : fieldName === "aadhaarcard"
                          ? "aadharCard"
                          : fieldName === "pancard"
                            ? "panCard"
                            : "noIncomeCertificate";

                    const existingFileUrl = editingMember?.[apiFieldName];
                    const fileValue = values[fieldName];
                    const isExistingFileUrl =
                      existingFileUrl && existingFileUrl.trim() !== "";
                    const hasNewFile = fileValue instanceof File;
                    const shouldShowPreview =
                      (isExistingFileUrl || filePreviews[fieldName]) &&
                      !hasNewFile;
                    const previewUrl =
                      filePreviews[fieldName] || existingFileUrl;
                    const uploadLabel =
                      fileValue?.name?.length > 5
                        ? fileValue.name
                        : `Upload ${fieldName === "profile"
                          ? "Profile Picture (JPEG)"
                          : fieldName === "aadhaarcard"
                            ? "Aadhaar Card (PDF/JPEG)"
                            : fieldName === "pancard"
                              ? "PAN Card (PDF/JPEG)"
                              : "No Income Certificate (PDF/JPEG)"
                        }`;

                    return (
                      <div className="photo-upload-actions" key={fieldName}>
                        <Field name={fieldName}>
                          {({ form }) => (
                            <div>
                              <input
                                type="file"
                                accept={
                                  fieldName === "profile"
                                    ? "image/jpeg"
                                    : "application/pdf, image/jpeg"
                                }
                                hidden
                                id={fieldName}
                                onChange={(event) =>
                                  handleFileChange(event, fieldName, form)
                                }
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

                              {isExistingFileUrl && (
                                <div className="file-links">
                                  {fieldName === "profile" ? (
                                    <div
                                      className="link-item"
                                      onClick={() =>
                                        handlePreviewFile(fieldName)
                                      }
                                    >
                                      View Profile Picture
                                    </div>
                                  ) : (
                                    <div
                                      className="link-item"
                                      onClick={() =>
                                        handlePreviewFile(fieldName)
                                      }
                                    >
                                      {fieldName === "aadhaarcard"
                                        ? "View Aadhaar Card" :
                                        fieldName === "pancard"
                                          ? "View PAN Card" :
                                          "View No Income Certificate"}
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
                        {shouldShowError && fileErrors[fieldName] && (
                          <div className="error">{fileErrors[fieldName]}</div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="buttons">
                  <Buttons onClick={onClose} variant="secondary">
                    {ADD_FAMILY_MEMBER_MODEL_CONSTANT.BUTTONS.cancel}
                  </Buttons>
                  <Buttons type="submit" variant="primary">
                    {isEditing
                      ? ADD_FAMILY_MEMBER_MODEL_CONSTANT.BUTTONS.update
                      : ADD_FAMILY_MEMBER_MODEL_CONSTANT.BUTTONS.submit}
                  </Buttons>
                </div>
              </Form>
            )}
          </Formik>
        </LocalizationProvider>
      </DialogContent>
    </Dialog>
  );
};
AddFamilyMemberModal.propTypes = {
  isOpen: PropTypes.bool,
  onClose: PropTypes.func,
  onSubmit: PropTypes.func,
  editingMember: PropTypes.object,
};

export default AddFamilyMemberModal;