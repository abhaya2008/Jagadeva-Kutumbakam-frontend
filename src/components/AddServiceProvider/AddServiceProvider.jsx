import "@src/components/AddServiceProvider/AddServiceProvider.scss";
import { Formik, Form } from "formik";
import PropTypes from "prop-types";
import * as Yup from "yup";
import { TextField } from "@mui/material";
import { getRequiredLabel } from "@src/utils/CommonUtils";
import { addServiceProvider } from "@src/services/serviceproviderServices";
import {
  SERVICE_PROVIDER_FORM_CONSTANTS,
  AUTH_CONSTANT,
} from "@src/constants/ui-constants";
import { toast } from "react-toastify";

const AddServiceProvider = ({ onClose, mobileNumber }) => {
  const initialValues = {
    serviceName: "",
    email: "",
    address: "",
    mobileNumber: "",
    typeOfService: "",
    discountRate: "",
  };

  const handleSubmit = async (values) => {
    try {
      const filteredValues = Object.fromEntries(
        Object.entries(values).filter(
          ([_, value]) => value !== "" && value !== null && value !== undefined
        )
      );

      const response = await addServiceProvider(mobileNumber, filteredValues);
      if (response.statusCode == "201") {
        onClose();
        toast.success(
          "Service Provider Registered Successfully, Wait for the Promoter Approval"
        );
      } else if (response.statusCode === "400") {
        onClose();
        toast.error(
          "Wait for the Promoter Approval For Adding Service Provider"
        );
      }

      return response.data;
    } catch (error) {
      console.error("sign-up-error", error);
      toast.error(
        "Admin is under review or not registered. Service provider cannot be added."
      );
    }
  };

  const validationSchema = Yup.object({
    serviceName: Yup.string()
      .matches(/^[A-Za-z\s]+$/, "service Name must contain only letters")
      .required("Full Name is Required"),

    email: Yup.string().matches(
      /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
      "Invalid email format"
    ),
    address: Yup.string()
      .max(256, "Address cannot exceed 256 characters")
      .required("Address is Required"),

    mobileNumber: Yup.string().matches(
      /^[6789]\d{9}$/,
      "Mobile Number must start with 6, 7, 8, or 9 and be 10 digits long"
    ),
    typeOfService: Yup.string().required("Type Of Service is Required"),

    discountRate: Yup.string().required("Benefits For The Users is Required"),
  });

  return (
    <>
      <div className="modal-overlay">
        <div className="main-service-form-container">
          <div className="modal-header">
            <span className="title">Add Service Provider</span>
          </div>

          <Formik
            initialValues={initialValues}
            validationSchema={validationSchema}
            onSubmit={handleSubmit}
          >
            {({ values, errors, touched, handleChange, handleBlur }) => (
              <Form className="service-provider-form">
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
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={touched.serviceName && Boolean(errors.serviceName)}
                      helperText={touched.serviceName && errors.serviceName}
                    />

                    <TextField
                      label={SERVICE_PROVIDER_FORM_CONSTANTS.EMAIL}
                      size="small"
                      sx={{ mb: 0 }}
                      variant="outlined"
                      fullWidth
                      className="input"
                      type="email"
                      name="email"
                      value={values.email}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={touched.email && Boolean(errors.email)}
                      helperText={touched.email && errors.email}
                    />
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
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={touched.address && Boolean(errors.address)}
                      helperText={touched.address && errors.address}
                    />
                  </div>

                  <div className="form-fields">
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
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={
                        touched.mobileNumber && Boolean(errors.mobileNumber)
                      }
                      helperText={touched.mobileNumber && errors.mobileNumber}
                    />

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
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={
                        touched.typeOfService && Boolean(errors.typeOfService)
                      }
                      helperText={touched.typeOfService && errors.typeOfService}
                    />
                  </div>

                  <div className="form-fields">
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
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={
                        touched.discountRate && Boolean(errors.discountRate)
                      }
                      helperText={touched.discountRate && errors.discountRate}
                    />
                  </div>
                </div>

                <div className="form-actions">
                  <button
                    type="button"
                    className="backbutton"
                    onClick={onClose}
                  >
                    Back
                  </button>
                  <button type="submit" className="add-button">
                    Add
                  </button>
                </div>
              </Form>
            )}
          </Formik>
        </div>
      </div>
    </>
  );
};

AddServiceProvider.propTypes = {
  onClose: PropTypes.func,
  mobileNumber: PropTypes.string,
};

export default AddServiceProvider;
