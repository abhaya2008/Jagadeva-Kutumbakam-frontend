import * as Yup from "yup";
import { SIGNUP_CONSTANTS } from "@src/constants/ui-constants";
import dayjs from "dayjs";

export const getValidationSchema = (signUpRole) => {
  const fileValidation = Yup.mixed()
    .required("File is required")
    .test(
      "fileRequired",
      "File is required",
      (value) => value !== null && value !== undefined
    )
    .test("fileFormat", "Only PDF or JPEG files are allowed", (value) => {
      if (!value) return false;
      if (typeof value === "string") return true;
      return ["application/pdf", "image/jpeg", "image/jpg"].includes(
        value.type
      );
    })
    .test("fileSize", "File size must be less than 1MB", (value) => {
      return value && value.size <= 1024 * 1024;
    });

  return Yup.object({
    fullName: Yup.string()
      .trim()
      .matches(
        /^[A-Za-z]+(?:\s[A-Za-z]+)*$/,
        "Full Name cannot have leading spaces or extra spaces"
      )
      .min(2, "Full Name must be at least 2 characters long")
      .max(50, "Full Name cannot exceed 50 characters")
      .required("Full Name is required"),

    email: Yup.string()
      .strict()
      .matches(/^(?!\s).*$/, "Email cannot start with a space")
      .email("Invalid email format")
      .max(100, "Email cannot exceed 100 characters")
      .matches(
        /^(?!\s)(?!.*\s$)[^\s@]+@[^\s@]+\.[^\s@]+$/,
        "Email cannot contain spaces or have leading/trailing spaces"
      )
      .required("Email is required"),

    mobileNumber: Yup.string()
      .matches(
        /^[6-9][0-9]{9}$/,
        "Mobile number must be 10 digits and start with 6-9"
      )
      .required("Mobile number is required"),

      dateOfBirth: Yup.string()
      .required("Date of Birth is required")
      .test(
        "age-check",
        "You must be at least 18 years old",
        function (value) {
          if (!value) return false;
          const dob = dayjs(value, "DD-MM-YYYY");
          return dayjs().diff(dob, "year") >= 18;
        }
      ),
    address: Yup.string()
      .trim()
      .matches(/^(?!\s).*$/, "Address cannot start with a space")
      .matches(
        /^(?!\s)(?!.*\s$).+$/,
        "Address cannot have leading or trailing spaces"
      )
      .min(10, "Address should be at least 10 characters long")
      .max(200, "Address cannot exceed 200 characters")
      .required("Address is required"),

    aadharNumber: Yup.string()
      .matches(/^\d{12}$/, "Aadhar Card Number must be exactly 12 digits")
      .required("Aadhaar Card Number is required"),

    panNumber: Yup.string()
      .matches(
        /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/,
        "PAN must be in the format AAAAA9999A"
      )
      .required("PAN Card Number is required"),

    ...(signUpRole === SIGNUP_CONSTANTS.USER
      ? {
          occupation: Yup.string()
            .trim()
            .matches(/^(?!\s).*$/, "Occupation cannot start with a space")
            .matches(
              /^(?!\s)(?!.*\s$).+$/,
              "Occupation cannot have leading or trailing spaces"
            )
            .min(3, "Occupation must be at least 3 characters long")
            .max(50, "Occupation cannot exceed 50 characters")
            .required("Occupation is required"),

          workPlace: Yup.string()
            .trim()
            .matches(/^(?!\s).*$/, "Workplace cannot start with a space")
            .matches(
              /^(?!\s)(?!.*\s$).+$/,
              "Workplace cannot have leading or trailing spaces"
            )
            .min(3, "Workplace must be at least 3 characters long")
            .max(100, "Workplace cannot exceed 100 characters")
            .required("Workplace is required"),

          sevaType: Yup.string()
            .trim()
            .matches(/^(?!\s).*$/, "Seva Type cannot start with a space")
            .matches(
              /^(?!\s)(?!.*\s$).+$/,
              "Seva Type cannot have leading or trailing spaces"
            )
            .required("Seva Type is required"),
          sevaPlace: Yup.string()
            .trim()
            .matches(/^(?!\s).*$/, "Seva Place cannot start with a space")
            .matches(
              /^(?!\s)(?!.*\s$).+$/,
              "Seva Place cannot have leading or trailing spaces"
            )
            .min(3, "Seva Place should be 3 to 15 characters long")
            .max(15, "Seva Place should be 3 to 15 characters long")
            .required("Seva Place is required"),

          annualIncome: Yup.number()
            .nullable()
            .typeError("Annual Income must be a number")
            .positive("Annual Income must be greater than zero")
            .max(100000000, "Annual Income cannot exceed 100 million")
            .required("Annual Income is required"),
        }
      : {}),
  }).shape({
    aadharCard: fileValidation,
    panCard: fileValidation,
    finCert:
      signUpRole === SIGNUP_CONSTANTS.USER
        ? fileValidation
        : Yup.mixed().nullable(),
        sevaCertificate: Yup.mixed()
      .nullable()
      .test("fileFormat", "Only PDF or JPEG files are allowed", (value) => {
        if (!value) return true;
        if (typeof value === "string") return true;
        return ["application/pdf", "image/jpeg", "image/jpg"].includes(
          value.type
        );
      })
      .test("fileSize", "File size must be less than 1MB", (value) => {
        if (!value) return true;
        return value.size <= 1024 * 1024;
      }),
    profile: fileValidation,
  });
};
