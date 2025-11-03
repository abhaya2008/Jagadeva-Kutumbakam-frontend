import "@src/components/ViewAdminDetails/ViewAdminDetails.scss";
import ProfilePicture from "@src/assets/svgs/ProfilePicture.svg";
import PropTypes from "prop-types";
import { previewFileFromS3 } from "@src/services/CommonServices";
import {
  AUTH_CONSTANT,
  COMMON_ICONS,
  VIEW_DETAILS,
  ERROR_MESSAGE,
} from "@src/constants/ui-constants";
import { useEffect, useState } from "react";
import {
  fetchProfilePhoto,
  decryptData,
  getTruncatedText,
} from "@src/utils/CommonUtils";
import ViewDetails from "@src/components/common/ViewDetails/ViewDetails";
import { Tooltip } from "@mui/material";
import Button from "@src/components/common/Button/Button";
import { toast, ToastContainer } from "react-toastify";
import dayjs from "dayjs";

const ViewAdminDetails = ({ data, onClose }) => {
  const [profileImage, setProfileImage] = useState(null);
  const additionalFields = [{ label: "Full Name", value: data?.fullName }];
  const fields = [
    { label: "Email", value: data?.email },

    { label: "Mobile Number", value: data?.mobileNumber },
    {
      label: "Date of Birth",
      value: data?.dateOfBirth
        ? dayjs(data.dateOfBirth, [
            "YYYY-MM-DD",
            "MM-DD-YYYY",
            "DD-MM-YYYY",
          ]).format("DD-MM-YYYY")
        : "",
    },
    { label: "Address", value: data?.address },
    { label: "Remarks", value: data?.remarks || "N/A" },

    {
      label: "AadhaarCard Number",
      value: data?.aadharNumber ? decryptData(data?.aadharNumber) : "-",
    },
    {
      label: "PanCard Number",
      value: data?.panNumber ? decryptData(data?.panNumber) : "-",
    },
    {
      label: "AadhaarCard",
      value: data?.aadharCard,
      isPreviewable: true,
    },
    {
      label: "PanCard",
      value: data?.panCard,
      isPreviewable: true,
    },
  ];
  const handlePreviewFile = async (fileName) => {
    const isMobile = window.innerWidth <= 768;
    try {
      await previewFileFromS3(fileName, null, isMobile);
    } catch (error) {
      toast.error(ERROR_MESSAGE.SOMETHING_WENT_WRONG);
      console.error(error);
    }
  };

  useEffect(() => {
    if (!data.oldObject && !data.newObject) {
      fetchProfilePhoto(data?.photo, AUTH_CONSTANT.TRUE, setProfileImage);
    }
  }, []);
  const documentPreviewFields = {
    aadharCard: "AadharCard",
    panCard: "PanCard",
  };
  const fieldLabels = {
    fullName: "Full Name",
    dateOfBirth: "Date of Birth",
    email: "Email",
    mobileNumber: "Mobile Number",
    address: "Address",
    aadharNumber: "Aadhaar Number",
    panNumber: "Pan Number",
    remarks: "Remarks",
    ...documentPreviewFields,
  };
  const renderComparedFields = () => {
    return Object.keys(data.newObject).map((key) => {
      const label = fieldLabels[key];
      const oldVal = data.oldObject?.[key];
      const newVal = data.newObject?.[key];
      const isDoc = key in documentPreviewFields;
      if (!label) return null;
      const renderValue = (val) => {
        if (key === "photo" && val) {
          return (
            <Button
              className="preview-button"
              onClick={() => handlePreviewFile(val)}
            >
              {VIEW_DETAILS.VIEW_PROFILE_PHOTO}
            </Button>
          );
        } else if (isDoc && val) {
          return (
            <Button
              className="preview-button"
              onClick={() => handlePreviewFile(val)}
            >
              {VIEW_DETAILS.VIEW_DOCUMENT}
            </Button>
          );
        } else if (key === "aadharNumber" && val) {
          return "********" + decryptData(val)?.slice(-4);
        } else if (key === "panNumber" && val) {
          return "******" + decryptData(val)?.slice(-4);
        } else if (key === "email" && val?.length > 4) {
          return (
            <Tooltip title={val} arrow>
              <span>{getTruncatedText(val, 10)}</span>
            </Tooltip>
          );
        }
        return val || "N/A";
      };
      return (
        <div className="compared-field-row" key={key}>
          <div className="field-block changed">
            <strong>
              {VIEW_DETAILS.OLD} {label}:
            </strong>
            <div>{renderValue(oldVal)}</div>
          </div>
          <div className="field-block changed">
            <strong>
              {VIEW_DETAILS.NEW} {label}:
            </strong>
            <div>{renderValue(newVal)}</div>
          </div>
        </div>
      );
    });
  };
  const isMobile = window.innerWidth < 480;
  return (
    <div className="modal-overlay">
      <div className="admin-main-view-container">
        <div className="header">
          <div>View Details</div>
          <div className="admin-cancel-button" onClick={onClose}>
            {COMMON_ICONS.ICONS.cancel}
          </div>
        </div>
        <div className="admin-profile-details">
          <div className="admin-profile-container">
            {!data.oldObject && !data.newObject ? (
              <>
                <img
                  height="100%"
                  width="100%"
                  src={profileImage || ProfilePicture}
                  alt="Profile"
                />
                <div className="admin-additional-fields-container">
                  {additionalFields
                    .filter((field) => field.value)
                    .map(({ label, value, isPreviewable }) => (
                      <div key={label} className="admin-details-item">
                        <ViewDetails
                          label={label}
                          value={value}
                          isPreviewable={isPreviewable}
                          handlePreviewFile={handlePreviewFile}
                        />
                      </div>
                    ))}
                </div>
              </>
            ) : (
              <div className="admin-details-item-abc">
                {data?.oldObject && data?.newObject ? (
                  <div
                    className="admin-details-item"
                    style={{
                      display: "flex",
                      gap: "10px",
                      flexDirection: "column",
                    }}
                  >
                    {data?.oldObject?.photo ? (
                      <Button
                        className="preview-button"
                        onClick={() => handlePreviewFile(data.oldObject.photo)}
                        height="40px"
                      >
                        {VIEW_DETAILS.VIEW_OLD_PHOTO}
                      </Button>
                    ) : (
                      <button className="preview-button" disabled>
                        {VIEW_DETAILS.VIEW_OLD_PHOTO_NA}
                      </button>
                    )}
                    {data?.newObject?.photo ? (
                      <Button
                        className="preview-button"
                        onClick={() => handlePreviewFile(data.newObject.photo)}
                        height="40px"
                      >
                        {VIEW_DETAILS.VIEW_NEW_PROFILE_PHOTO}
                      </Button>
                    ) : (
                      <button
                        className="preview-button"
                        disabled
                        style={{ height: "40px", borderRadius: "10px" }}
                      >
                        {VIEW_DETAILS.VIEW_NEW_PROFILE_PHOTO_NA}
                      </button>
                    )}
                  </div>
                ) : (
                  <img
                    height="100%"
                    width="100%"
                    src={profileImage || ProfilePicture}
                    alt="Profile"
                  />
                )}
              </div>
            )}
          </div>
          <div className="admin-details-container">
            {data.oldObject && data.newObject
              ? renderComparedFields()
              : fields
                  .filter((field) => field.value)
                  .map(({ label, value, isPreviewable }) => (
                    <div key={label} className="details-item">
                      <ViewDetails
                        label={label}
                        value={value}
                        isPreviewable={isPreviewable}
                        handlePreviewFile={handlePreviewFile}
                      />
                    </div>
                  ))}
          </div>
        </div>
      </div>
      <ToastContainer
        autoClose={AUTH_CONSTANT.TOAST_TIMER}
        position={isMobile ? "top-center" : "bottom-right"}
        style={{ zIndex: 999 }}
      />
    </div>
  );
};
ViewAdminDetails.propTypes = {
  data: PropTypes.object,
  onClose: PropTypes.func,
};

export default ViewAdminDetails;
