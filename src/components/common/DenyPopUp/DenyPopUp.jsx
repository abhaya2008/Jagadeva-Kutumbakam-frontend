import "@src/components/common/DenyPopUp/DenyPopUp.scss";
import { toast, ToastContainer } from "react-toastify";
import PropTypes from "prop-types";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import {
  DENY_POPUP_CONSTANTS,
  AUTH_CONSTANT,
  COLOR_CONSTANTS,
  ERROR_MESSAGE,
  APPROVE_POPUP_CONSTANTS,
  PROMOTER_MANAGEMENT,
} from "@src/constants/ui-constants";
import {
  updateUserStatus,
  updateUserStatusOnFamilyMemberDetailsEdit,
  DeleteFamilyMember,
  deleteUser,
} from "@src/services/UserServices";
import {
  updateServiceProviderStatus,
  deleteServiceProvider,
} from "@src/services/serviceproviderServices";
import Button from "@src/components/common/Button/Button";
import { TextField } from "@mui/material";
import { useState } from "react";

const DenyPopUp = ({ user, onClose, approver }) => {
  const role = user?.oldObject?.role || user?.role || "";
  const fullName = user?.oldObject?.fullName || user?.fullName || "";
  const mobileNumber = user?.oldObject?.mobileNumber || user?.mobileNumber;
  const displayName = fullName || user?.serviceName || "";
  const userData = JSON.parse(
    localStorage.getItem(AUTH_CONSTANT?.USER_DETAILS)
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const formatRole = (role) =>
    role
      .toLowerCase()
      .replace(/[_\s]+/g, " ")
      .split(" ")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");

  const updatedRole = formatRole(role);
  const validationSchema = Yup.object().shape({
    remarks: Yup.string()
      .trim()
      .max(200, "Remarks must be 200 characters or fewer.")
      .required("Remarks is required.")
      .matches(
        /^[A-Za-z.,]+(?:\s[A-Za-z.,]+)*$/,
        "Remarks can only contain letters, commas, and fullstops. No numbers, special characters, or extra spaces."
      ),
  });
  const handleSubmit = async (values, { setSubmitting }) => {
    setIsSubmitting(true);
    try {
      let response;
      if (
        [AUTH_CONSTANT.USER_ROLE, AUTH_CONSTANT.ADMIN_ROLE].includes(role) &&
        ![PROMOTER_MANAGEMENT.DELETE_REQUESTED].includes(user?.activationStatus)
      ) {
        response = await updateUserStatus(
          userData?.mobileNumber,
          mobileNumber,
          DENY_POPUP_CONSTANTS.REJECTED,
          null,
          values.remarks
        );
      } else if (
        [AUTH_CONSTANT.USER_ROLE, AUTH_CONSTANT.ADMIN_ROLE].includes(role) &&
        [PROMOTER_MANAGEMENT.DELETE_REQUESTED].includes(user?.activationStatus)
      ) {
        response = await deleteUser(
          mobileNumber,
          values.remarks,
          false,
          null,
          DENY_POPUP_CONSTANTS.REJECTED
        );
      } else if (
        [user?.oldObject?.role, user?.role].includes(
          APPROVE_POPUP_CONSTANTS.SERVICE_PROVIDER
        ) &&
        ![PROMOTER_MANAGEMENT.DELETE_REQUESTED].includes(user?.activationStatus)
      ) {
        response = await updateServiceProviderStatus(
          user.id ? user.id : user.oldObject.id,
          DENY_POPUP_CONSTANTS.REJECTED,
          values.remarks
        );
      } else if (
        !role &&
        [AUTH_CONSTANT.PENDING, AUTH_CONSTANT.REVIEW].includes(
          user.activationStatus
        )
      ) {
        response = await updateUserStatusOnFamilyMemberDetailsEdit(
          user.id,
          DENY_POPUP_CONSTANTS.REJECTED,
          values.remarks || ""
        );
      } else if (
        !role &&
        [PROMOTER_MANAGEMENT.DELETE_REQUESTED].includes(user?.activationStatus)
      ) {
        response = await DeleteFamilyMember(
          user.user.mobileNumber,
          values.remarks || "",
          user.id,
          DENY_POPUP_CONSTANTS.REJECTED
        );
      } else if (
        user?.role == APPROVE_POPUP_CONSTANTS.SERVICE_PROVIDER &&
        [PROMOTER_MANAGEMENT.DELETE_REQUESTED].includes(user?.activationStatus)
      ) {
        response = await deleteServiceProvider(
          user.id,
          DENY_POPUP_CONSTANTS.REJECTED,
          values.remarks
        );
      }
      if (response?.statusCode === 200) {
        setTimeout(() => {
          onClose();
        }, 3000);
        toast.success("Rejected Successfully");
      }
    } catch (error) {
      toast.error(
        error?.response?.data?.response || ERROR_MESSAGE.SOMETHING_WENT_WRONG
      );
      console.error("Error denying user:", error);
    } finally {
      setIsSubmitting(false);
    }
    setSubmitting(false);
  };
  const isMobile = window.innerWidth < 480;
  return (
    <>
      <div className="modal-overlay-reject-popup">
        <div className="modal-container-reject-popup">
          <div className="header-reject-popup">
            <p>
              {DENY_POPUP_CONSTANTS.SUB_HEADING} {displayName}
            </p>
          </div>
          <Formik
            initialValues={{ remarks: "" }}
            validationSchema={validationSchema}
            onSubmit={handleSubmit}
          >
            {({
              values,
              handleChange,
              handleBlur,
              touched,
              errors,
              isSubmitting,
            }) => (
              <Form>
                <div className="remarks-container-reject-popup">
                  <label className="remark-label-reject-popup">
                    <span className="asterisk">
                      {" "}
                      {DENY_POPUP_CONSTANTS.asterisk}{" "}
                    </span>
                    {DENY_POPUP_CONSTANTS.REMARKS}
                  </label>

                  <TextField
                    sx={{
                      m: 1,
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
                      maxWidth: {
                        xs: 300,
                        sm: 330,
                      },
                      minWidth:{
                          sm: 320,
                      },
                      left:{
                        xs:"20px",
                        sm:0
                      }
                    }}
                    name="remarks"
                    value={values.remarks}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    id="outlined-multiline-static"
                    multiline
                    rows={3}
                    error={touched.remarks && Boolean(errors.remarks)}
                    helperText={touched.remarks && errors.remarks}
                  />
                </div>
                <div className="modal-buttons-reject-popup">
                  <Button
                    type="button"
                    variant="secondary"
                    size="large"
                    onClick={onClose}
                    disabled={isSubmitting}
                  >
                    {DENY_POPUP_CONSTANTS.CANCEL_LABEL}
                  </Button>

                  <Button
                    type="submit"
                    variant="primary"
                    disabled={isSubmitting}
                    size="large"
                  >
                    {DENY_POPUP_CONSTANTS.REJECT_LABEL}
                  </Button>
                </div>
              </Form>
            )}
          </Formik>
        </div>
      </div>
       <ToastContainer
        autoClose={3000}
        position={isMobile ? "top-center" : "bottom-right"}
        style={{ zIndex: 999 }}
      />      
    </>
  );
};

DenyPopUp.propTypes = {
  user: PropTypes.object.isRequired,
  onClose: PropTypes.func.isRequired,
  approver: PropTypes.object.isRequired,
};

export default DenyPopUp;
