import "@src/components/ViewUserDetails/ViewUserDetails.scss";
import ProfilePicture from "@src/assets/svgs/ProfilePicture.svg";
import PropTypes from "prop-types";
import { previewFileFromS3 } from "@src/services/CommonServices";
import dayjs from "dayjs";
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
import { Box, Tooltip } from "@mui/material";
import Button from "@src/components/common/Button/Button";
import { toast, ToastContainer } from "react-toastify";

const ViewUserDetails = ({ data, onClose }) => {
  const [profileImage, setProfileImage] = useState(null);
  const additionalFields = [
    { label: "Full Name", value: data?.fullName },
    { label: "Occupation", value: data?.occupation },
  ];
  const fields = [
    { label: "Email", value: data?.email },
    { label: "Mobile Number", value: data?.mobileNumber },
    {
      label: "Date of Birth",
      value: data?.dateOfBirth
        ? dayjs(data.dateOfBirth).format(AUTH_CONSTANT.DATE_DD_MM_YYYY)
        : "N/A",
    },
    { label: "Address", value: data?.address },
    { label: "WorkPlace", value: data?.workPlace },
    { label: "Seva Place", value: data?.sevaPlace },
    { label: "Annual Income", value: data?.annualIncome },
    { label: "Seva Type", value: data?.sevaType },
    { label: "Remarks", value: data?.remarks || "N/A" },
    {
      label: "AadhaarCard Number",
      value: data?.aadharNumber ? decryptData(data?.aadharNumber) : "N/A",
    },
    {
      label: "PanCard Number",
      value: data?.panNumber ? decryptData(data?.panNumber) : "N/A",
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
    {
      label: "No Income Certificate",
      value: data?.noIncomeCertificate,
      isPreviewable: true,
    },
    {
      label: "Financial Certificate",
      value: data?.finCert,
      isPreviewable: true,
    },
    {
      label: "Seva Certificate",
      value: data?.sevaCertificate,
      isPreviewable: true,
    },
  ];

  if (
    data.activationStatus === AUTH_CONSTANT.APPROVED ||
    (data.activationStatus === AUTH_CONSTANT.PENDING && data.finGrad !== null)
  ) {
    fields.push({ label: "Financial Grade", value: data?.finGrad });
  }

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
    noIncomeCertificate: "No Income Certificate",
    finCert: "Financial Certificate",
    sevaCertificate: "Seva Certificate",
  };

  const fieldLabels = {
    fullName: "Full Name",
    dateOfBirth: "Date of Birth",
    relationship: "Relationship",
    email: "Email",
    mobileNumber: "Mobile Number",
    address: "Address",
    workPlace: "Work Place",
    occupation: "Occupation",
    annualIncome: "Annual Income",
    sevaPlace: "Seva Place",
    sevaType: "Seva Type",
    finGrad: "Financial Grade",
    aadharNumber: "Aadhar Number",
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
        } else if (["aadharNumber", "panNumber"].includes(key) && val) {
          return decryptData(val);
        } else if (key === "email" && val?.length > 4) {
          return (
            <Tooltip title={val} arrow>
              <span>{getTruncatedText(val, 10)}</span>
            </Tooltip>
          );
        } else if (key === "dateOfBirth" && val) {
          return dayjs(val).format(AUTH_CONSTANT.DATE_DD_MM_YYYY);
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

  return (
    <div className="modal-overlay">
      <div className="user-main-view-container">
        <div className="header">
          <div>{VIEW_DETAILS.VIEW_DETAILS}</div>
          <div className="user-cancel-button" onClick={onClose}>
            {COMMON_ICONS.ICONS.cancel}
          </div>
        </div>

        <div className="user-profile-details">
          <div className="user-profile-container">
            {!data.oldObject && !data.newObject ? (
              <>
                <img
                  height="100%"
                  width="100%"
                  src={profileImage || ProfilePicture}
                  alt="Profile"
                />
                <div className="user-additional-fields-container">
                  {data?.user?.fullName && (
                    <Box
                      className="view-details-parent"
                      sx={{
                        display: "flex",
                        alignItems: "flex-start",
                        fontSize: "14px",
                        marginBottom: "10px",
                      }}
                    >
                      <Box
                        sx={{
                          width: "90px",
                          fontWeight: "bold",
                          flexShrink: 0,
                        }}
                      >
                        {VIEW_DETAILS.BELONG_TO}:
                      </Box>
                      <Box
                        sx={{
                          wordBreak: "break-word",
                          whiteSpace: "pre-wrap",
                          flex: 1,
                        }}
                      >
                        {data?.user?.fullName}
                      </Box>
                    </Box>
                  )}

                  {additionalFields
                    .filter((field) => field.value)
                    .map(({ label, value, isPreviewable }) => (
                      <div key={label} className="user-details-item">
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
              <div className="user-details-item-abc">
                {data.oldObject && data.newObject ? (
                  <div
                    className="user-details-item"
                    style={{
                      display: "flex",
                      gap: "10px",
                      flexDirection: "column",
                    }}
                  >
                    {data.oldObject.photo ? (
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
                    {data.newObject.photo ? (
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
                    {data?.oldObject?.user?.fullName && (
                      <Box
                        className="view-details-parent"
                        sx={{
                          display: "flex",
                          justifyContent: "center",
                          alignItems: "center",
                          gap: "45px",
                          fontSize: "14px",
                        }}
                      >
                        <strong>{VIEW_DETAILS.BELONG_TO}:</strong>{" "}
                        <p>{data?.oldObject?.user?.fullName}</p>
                      </Box>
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

          <div
            className={`user-details-container-main ${
              data.activationStatus !== AUTH_CONSTANT.PENDING
                ? "with-margin"
                : ""
            }`}
          >
            {data.oldObject && data.newObject
              ? renderComparedFields()
              : fields
                  .filter((field) => field.value)
                  .map(({ label, value, isPreviewable }) => (
                    <div key={label} className="user-details-item">
                      <ViewDetails
                        label={label}
                        value={value}
                        isPreviewable={isPreviewable}
                        handlePreviewFile={handlePreviewFile}
                        parentUserDetails={data}
                      />
                    </div>
                  ))}
          </div>
        </div>
      </div>
      <ToastContainer position="bottom-right" />
    </div>
  );
};

ViewUserDetails.propTypes = {
  data: PropTypes.object,
  onClose: PropTypes.func,
};

export default ViewUserDetails;
