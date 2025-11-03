import * as Yup from "yup";
import {EDIT_PROFILE_CONSTANTS} from "@src/constants/ui-constants";

export const getValidationSchema = (isAdmin)=>{
   return Yup.object().shape({
        [EDIT_PROFILE_CONSTANTS.MOBILE_NUMBER]: Yup.string()
          .matches(/^[6-9]\d{9}$/, "Invalid mobile number")
          .required("Mobile number is required"),
        [EDIT_PROFILE_CONSTANTS.EMAIL]: Yup.string()
          .email("Invalid email format")
          .required("Email is required"),
        [EDIT_PROFILE_CONSTANTS.ADDRESS]: Yup.string().required(
          "Address is required"
        ),
        ...(isAdmin
          ? {}
          : {
              [EDIT_PROFILE_CONSTANTS.WORK_PLACE]: Yup.string().required(
                "Workplace is required"
              ),
              [EDIT_PROFILE_CONSTANTS.OCCUPATION]: Yup.string().required(
                "Occupation is required"
              ),
              [EDIT_PROFILE_CONSTANTS.SEVA_PLACE]: Yup.string().required(
                "Seva place is required"
              ),
            }),
        [EDIT_PROFILE_CONSTANTS.REMARKS]: Yup.string().required(
          "Remarks are required"
        ),
      });
}