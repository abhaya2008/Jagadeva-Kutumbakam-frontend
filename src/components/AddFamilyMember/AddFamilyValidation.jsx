import * as Yup from "yup";
import dayjs from "dayjs";

export const familyMemberValidationSchema = (isEditing) =>
  Yup.object({
    fullName: Yup.string()
      .trim()
      .matches(/^[A-Za-z]+(?:\s[A-Za-z]+)*$/, "Full Name cannot contain numbers or extra spaces")
      .min(2, "Full Name must be at least 2 characters long")
      .max(50, "Full Name cannot exceed 50 characters")
      .required("Full Name is required"),

    dateOfBirth: Yup.mixed()
      .nullable()
      .typeError("Date of Birth must be a valid date")
      .required("Date of Birth is required"),
    relationship: Yup.string()
      .matches(/^(?!\s).*$/, "Relationship cannot start with a space")
      .matches(/^(?!\s)(?!.*\s$).+$/, "Relationship cannot have leading or trailing spaces")
      .required("Relationship is required."),

    aadharNumber: Yup.string()
      .matches(/^\d{12}$/, "Aadhaar Card Number must be exactly 12 digits.")
      .required(isEditing ? undefined : "Aadhaar Card Number is required."),

    panNumber: Yup.string()
    .required(isEditing ? undefined : "Pan Number is required")
      .matches(
        /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/,
        "Invalid PAN Card Number format (AAAAA1234A)."
      ),

    aadhaarcard: Yup.mixed()
    .required("Aadhaar Card is required")
      .test(
        "Please upload an Aadhaar Card (PDF/JPEG).",
        (value) => isEditing || !!value
      )
      .test(
        "fileFormat",
        "Only PDF or JPEG files are allowed.",
        (value) =>
          !value ||
          typeof value === "string" ||
          ["application/pdf", "image/jpeg", "image/jpg"].includes(value.type)
      ),

      pancard: Yup.mixed()
      .required("Pan Card is required")
      .test(
        "fileSize",
        "File size must not exceed 1MB",
        (value) => {
          if (isEditing && !(value instanceof File)) return true;
          return !value || (value && value.size <= 1024 * 1024);
        }
      )
      .test(
        "fileFormat",
        "Only PDF or JPEG format is allowed",
        (value) => {
          if (isEditing && !(value instanceof File)) return true;
          return !value || (value && ["application/pdf", "image/jpeg", "image/jpg"].includes(value.type));
        }
      ),
    profile: Yup.mixed()
    .required("Profile picture is required")
      .test(
        "fileRequired",
        "Please upload a Profile Picture.(JPEG only)",
        (value) => isEditing || !!value
      )
      .test(
        "fileFormat",
        "Only JPEG images are allowed.",
        (value) =>
          !value ||
          typeof value === "string" ||
          ["image/jpeg"].includes(value.type)
      ),
    noIncomeCertificate: Yup.mixed()
    .required("No income certificate is required")
      .test(
        "fileRequired",
        "Please upload an No Income Certificate (PDF/JPEG).",
        (value) => isEditing || !!value
      )
      .test(
        "fileFormat",
        "Only PDF or JPEG files are allowed.",
        (value) =>
          !value ||
          typeof value === "string" ||
          ["application/pdf", "image/jpeg", "image/jpg"].includes(value.type)
      ),

    ...(isEditing && {
      remarks: Yup.string()
        .trim()
        .min(10, "Remarks must be at least 10 characters")
        .max(212, "Remarks cannot exceed 212 characters")
        .required("Remarks are required while updating"),
    }),
  });
