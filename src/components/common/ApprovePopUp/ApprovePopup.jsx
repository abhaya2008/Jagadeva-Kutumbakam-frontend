import "@src/components/common/ApprovePopUp/ApprovePopup.scss";
import { toast, ToastContainer } from "react-toastify";
import PropTypes from "prop-types";
import { useFormik } from "formik";
import * as Yup from "yup";
import {
  APPROVE_POPUP_CONSTANTS,
  AUTH_CONSTANT,
  COLOR_CONSTANTS,
  ERROR_MESSAGE,
  PROMOTER_MANAGEMENT,
} from "@src/constants/ui-constants";
import {
  updateUserStatus,
  DeleteFamilyMember,
  updateUserStatusOnFamilyMemberDetailsEdit,
  deleteUser,
} from "@src/services/UserServices";
import {
  updateServiceProviderStatus,
  deleteServiceProvider,
} from "@src/services/serviceproviderServices";

import {
  FormControl,
  FormHelperText,
  InputLabel,
  MenuItem,
  Select,
} from "@mui/material";
import Button from "@src/components/common/Button/Button";
import {} from "@src/services/UserServices";
import { useState } from "react";

const ApprovePopup = ({ user, onClose, approver }) => {
  const role = user?.oldObject?.role || user?.role || "";
  const fullName = user?.oldObject?.fullName || user?.fullName || "";
  const mobileNumber = user?.oldObject?.mobileNumber || user?.mobileNumber;
  const financialGrades = ["A", "B", "C", "D", "E"];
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
    finGrade:
      user?.role === APPROVE_POPUP_CONSTANTS.USER && user?.finGrad === null
        ? Yup.string().required("Financial Grade is required")
        : Yup.string(),
  });

  const formik = useFormik({
    initialValues: {
      finGrade: "",
    },
    validationSchema,
    onSubmit: async (values) => {
      setIsSubmitting(true);
      try {
        let response;

        if (
          [APPROVE_POPUP_CONSTANTS.USER, AUTH_CONSTANT.ADMIN_ROLE].includes(
            role
          ) &&
          ![PROMOTER_MANAGEMENT.DELETE_REQUESTED].includes(
            user?.activationStatus
          )
        ) {
          response = await updateUserStatus(
            userData?.mobileNumber,
            mobileNumber,
            AUTH_CONSTANT.APPROVED,
            role === AUTH_CONSTANT.USER_ROLE
              ? user?.oldObject?.finGrade || values?.finGrade
              : undefined,

            values.remarks
          );
        } else if (
          [APPROVE_POPUP_CONSTANTS.USER, AUTH_CONSTANT.ADMIN_ROLE].includes(
            role
          ) &&
          [PROMOTER_MANAGEMENT.DELETE_REQUESTED].includes(
            user?.activationStatus
          )
        ) {
          response = await deleteUser(
            mobileNumber,
            values.remarks,
            false,
            null,
            AUTH_CONSTANT.APPROVED
          );
        } else if (
          role == APPROVE_POPUP_CONSTANTS.SERVICE_PROVIDER &&
          ![PROMOTER_MANAGEMENT.DELETE_REQUESTED].includes(
            user?.activationStatus
          )
        ) {
          response = await updateServiceProviderStatus(
            user.id ? user.id : user.oldObject.id,
            APPROVE_POPUP_CONSTANTS.APPROVED
          );
        } else if (
          !role &&
          [AUTH_CONSTANT.REVIEW, AUTH_CONSTANT.PENDING].includes(
            user?.activationStatus
          )
        ) {
          response = await updateUserStatusOnFamilyMemberDetailsEdit(
            user.id,
            APPROVE_POPUP_CONSTANTS.APPROVED,
            formik.values.remarks || ""
          );
        } else if (
          !role &&
          [PROMOTER_MANAGEMENT.DELETE_REQUESTED].includes(
            user?.activationStatus
          )
        ) {
          response = await DeleteFamilyMember(
            user.user.mobileNumber,
            formik.values.remarks || "",
            user.id,
            APPROVE_POPUP_CONSTANTS.APPROVED
          );
        } else if (
          role == APPROVE_POPUP_CONSTANTS.SERVICE_PROVIDER &&
          [PROMOTER_MANAGEMENT.DELETE_REQUESTED].includes(
            user?.activationStatus
          )
        ) {
          response = await deleteServiceProvider(
            user.id,
            APPROVE_POPUP_CONSTANTS.APPROVED
          );
        }

        if (response?.statusCode == 200) {
          setTimeout(() => {
            onClose();
          }, 3000);
          toast.success("Approved Successfully");
        }
      } catch (error) {
        toast.error(
          error?.response?.data?.response || ERROR_MESSAGE.SOMETHING_WENT_WRONG
        );
        console.error("Error approving user:", error);
      } finally {
        setIsSubmitting(false);
      }
    },
  });
  const isMobile = window.innerWidth < 480;
  return (
    <div className="modal-overlay">
      <div className="modal-container">
        <div className="header">
          <div>
            {APPROVE_POPUP_CONSTANTS.SUB_HEADING}{" "}
            <span className="user-name">{displayName}</span>
          </div>
        </div>

        <form onSubmit={formik.handleSubmit}>
          {user?.finGrad === null &&
            user?.role === APPROVE_POPUP_CONSTANTS.USER && (
              <>
                <div className="select-container">
                  <div className="label">
                    <span style={{ color: COLOR_CONSTANTS.ERROR }}>
                      {" "}
                      {APPROVE_POPUP_CONSTANTS.asterisk}
                    </span>
                    <p>{APPROVE_POPUP_CONSTANTS.FINANCIAL_GRADE}</p>
                  </div>

                  <FormControl
                    sx={{
                      m: 1,
                      minWidth: 130,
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
                    size="small"
                    error={
                      formik.touched.finGrade && Boolean(formik.errors.finGrade)
                    }
                  >
                    <InputLabel
                      id="demo-select-small-label"
                      sx={{
                        fontSize: 11,
                        color: COLOR_CONSTANTS.BLACK,
                      }}
                    >
                      {APPROVE_POPUP_CONSTANTS.FINANCIAL_GRADE}
                    </InputLabel>
                    <Select
                      name="finGrade"
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      labelId="demo-select-small-label"
                      id="demo-select-small"
                      value={formik.values.finGrade}
                      label={APPROVE_POPUP_CONSTANTS.FINANCIAL_GRADE}
                    >
                      {financialGrades.map((grade) => {
                        return (
                          <MenuItem key={grade} value={grade}>
                            {grade}
                          </MenuItem>
                        );
                      })}
                    </Select>
                    {formik.touched.finGrade && formik.errors.finGrade && (
                      <FormHelperText error>
                        {formik.errors.finGrade}
                      </FormHelperText>
                    )}
                  </FormControl>
                </div>
              </>
            )}
          <div className="modal-buttons">
            <Button
              type="button"
              variant="secondary"
              size="large"
              onClick={onClose}
            >
              {APPROVE_POPUP_CONSTANTS.CANCEL_LABEL}
            </Button>

            <Button
              type="submit"
              variant="primary"
              size="large"
              disabled={isSubmitting}
            >
              {APPROVE_POPUP_CONSTANTS.APPROVE_LABEL}
            </Button>
          </div>
        </form>
      </div>
      <ToastContainer
        autoClose={3000}
        position={isMobile ? "top-center" : "bottom-right"}
        style={{ zIndex: 999 }}
      />
    </div>
  );
};

ApprovePopup.propTypes = {
  user: PropTypes.object.isRequired,
  onClose: PropTypes.func.isRequired,
};

export default ApprovePopup;
