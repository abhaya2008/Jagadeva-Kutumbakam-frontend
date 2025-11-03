import { getTruncatedText } from "@src/utils/CommonUtils";
import {
  COMMON_NAVBAR_CONSTANTS,
  AUTH_CONSTANT,
  ERROR_MESSAGE,
  ADD_FAMILY_MEMBER_MODEL_CONSTANT,
} from "@src/constants/ui-constants";
import ProfilePicture from "@src/assets/svgs/ProfilePicture.svg";
import { useNavigate } from "react-router-dom";
import EditIcon from "@mui/icons-material/Edit";
import { Tooltip, Typography } from "@mui/material";
import ChangePasswordIcon from "@src/assets/svgs/ChangePasswordIcon.svg";
import DeleteAccount from "@src/assets/svgs/DeleteAccount.svg";
import IconLogout from "@src/assets/svgs/IconLogout.svg";
import "@src/components/common/ProfileDropdown/ProfileDropdown.scss";
import DownloadSmartCard from "@src/assets/svgs/DownloadSmartCard.svg";
import { toast, ToastContainer } from "react-toastify";
import { previewFileFromS3 } from "@src/services/CommonServices";
import PropTypes from "prop-types";
import AddFamilyDropdown from "@src/assets/svgs/AddFamilyDropdown.svg";
import { useEffect, useState } from "react";
const ProfileDropdown = ({
  setIsProfileDropdownOpen,
  profileImage,
  setOpenJoinsAsAdminOrUserPopup,
  setIsDeleteModalOpen,
  openPasswordModal,
}) => {
  const currentUsersDetails =
    JSON.parse(localStorage.getItem(AUTH_CONSTANT?.USER_DETAILS)) || {};
  const navigate = useNavigate();
  const handleDeleteAccountClick = () => {
    if (currentUsersDetails?.activationStatus === AUTH_CONSTANT.REVIEW) {
      toast.warn(ERROR_MESSAGE.DELETION_NOT_ALLOWED);
      setTimeout(() => {
        setIsProfileDropdownOpen(false);
      }, 3000);
      return;
    }
    setIsProfileDropdownOpen((prev) => !prev);
    setIsDeleteModalOpen(true);
  };
  const [imgSrc, setImgSrc] = useState(
    localStorage.getItem(AUTH_CONSTANT.CACHED_PROFILE_IMAGE) ||
      profileImage ||
      ProfilePicture
  );
 
  const handleImgError = () => {
    setImgSrc(ProfilePicture);
  };
 
  const navigateToLogin = () => {
    localStorage.clear();
    navigate("/signin");
  };
 
  const handlePreviewFile = async () => {
    if (currentUsersDetails?.smartCard) {
      const fileName = currentUsersDetails?.smartCard;
      try {
        const isMobile = window.innerWidth <= 768;
        await previewFileFromS3(fileName, null, isMobile);
      } catch (error) {
        toast.error(ERROR_MESSAGE.SOMETHING_WENT_WRONG);
        console.error(error);
      }
    }
  };
 
  const handleEditeClick = () => {
    const path = location.pathname;
    let role = "user";
 
    if (path.includes("admin")) {
      role = "admin";
    } else if (path.includes("promotor")) {
      role = "promotor";
    }
    navigate(`/${role}/edit-profile`);
  };
 
  const navigateToAddFamily = () => {
    navigate("/user/add-family-member");
  };
  const isMobile = window.innerWidth < 480;
 
  useEffect(() => {
    const cached = localStorage.getItem(AUTH_CONSTANT.CACHED_PROFILE_IMAGE);
    const effectiveImage = profileImage || currentUsersDetails?.profile;
 
    if (!cached && effectiveImage) {
      localStorage.setItem(AUTH_CONSTANT.CACHED_PROFILE_IMAGE, effectiveImage);
    }
 
    if (effectiveImage) {
      setImgSrc(effectiveImage);
    }
  }, []);
 
  return (
    <div className="dropdown-main-container">
      <div className="dropdown-container">
        <span className="myProfile">Profile</span>
      </div>
      <div className="all-details">
        <div className="details-section">
          <div className="profile-photo">
            <img src={imgSrc} alt="Profile" onError={handleImgError} />
          </div>
        </div>
        <div className="details">
          <Tooltip
            title={
              <Typography sx={{ maxWidth: "200px", whiteSpace: "normal" }}>
                {currentUsersDetails?.fullName}
              </Typography>
            }
            arrow
          >
            <span className="name">
              {getTruncatedText(currentUsersDetails?.fullName, 8) ||
                "Admin Name"}
              {currentUsersDetails.role !== AUTH_CONSTANT.PROMOTER_ROLE && (
                <EditIcon
                  sx={{
                    cursor: "pointer",
                    fontSize: "15px",
                    color: "black",
                  }}
                  onClick={() => {
                    if (
                      currentUsersDetails?.activationStatus ==
                      AUTH_CONSTANT.REVIEW
                    ) {
                      toast.warn(ERROR_MESSAGE.UNDER_REVIEW);
                      setTimeout(() => {
                        setIsProfileDropdownOpen(false);
                      }, 10000);
                      return;
                    }
                    setOpenJoinsAsAdminOrUserPopup(false);
                    setIsProfileDropdownOpen((prev) => !prev);
                    handleEditeClick();
                  }}
                />
              )}
            </span>
          </Tooltip>
 
          <span className="role">
            {currentUsersDetails?.role
              ? currentUsersDetails.role.charAt(0).toUpperCase() +
                currentUsersDetails.role.slice(1).toLowerCase()
              : "Admin Role"}
          </span>
 
          <Tooltip
            title={
              <Typography sx={{ maxWidth: "250px", whiteSpace: "normal" }}>
                {currentUsersDetails?.email}
              </Typography>
            }
            arrow
          >
            <span className="email">
              {getTruncatedText(currentUsersDetails?.email, 15) ||
                "Admin Email"}
            </span>
          </Tooltip>
        </div>
      </div>
      {currentUsersDetails.role == AUTH_CONSTANT.USER_ROLE && (
        <div
          className="preview-smartcard-option"
          onClick={() => {
            setIsProfileDropdownOpen(false);
            handlePreviewFile();
          }}
        >
          <img src={DownloadSmartCard} alt="Change Password" />
          <span>{COMMON_NAVBAR_CONSTANTS.DOWNLOAD_SMART_CARD}</span>
        </div>
      )}
      {currentUsersDetails.role == AUTH_CONSTANT.USER_ROLE && (
        <div
          className="preview-smartcard-option"
          onClick={() => {
            if (
              currentUsersDetails?.activationStatus === AUTH_CONSTANT.REVIEW
            ) {
              toast.warn(ERROR_MESSAGE.ADD_FAMILY_MEMBER_NOT_ALLOWED);
              return;
            }
            navigateToAddFamily();
            setIsProfileDropdownOpen(false);
          }}
        >
          <img
            src={AddFamilyDropdown}
            alt={ADD_FAMILY_MEMBER_MODEL_CONSTANT.HEADING}
          />
          <Tooltip title={ADD_FAMILY_MEMBER_MODEL_CONSTANT.HEADING} arrow>
            <div className="tooltip-container">
              <span>
                {getTruncatedText(ADD_FAMILY_MEMBER_MODEL_CONSTANT.HEADING, 15)}
              </span>
            </div>
          </Tooltip>
        </div>
      )}
      <div
        className={
          currentUsersDetails.role == AUTH_CONSTANT.USER_ROLE
            ? "change-password"
            : "change-password-as-parent"
        }
        onClick={() => {
          if (currentUsersDetails?.activationStatus === AUTH_CONSTANT.REVIEW) {
            toast.warn(ERROR_MESSAGE.CHANNGE_PASSWORD_NOT_ALLOWED);
            return;
          }
          openPasswordModal();
        }}
      >
        <img src={ChangePasswordIcon} alt="" />
        <span>{COMMON_NAVBAR_CONSTANTS.CHANGE_PASSWORD}</span>
      </div>
      {currentUsersDetails.role !== AUTH_CONSTANT.PROMOTER_ROLE && (
        <div className="delete-account-btn" onClick={handleDeleteAccountClick}>
          <img src={DeleteAccount} alt="" />
          <span>{COMMON_NAVBAR_CONSTANTS.DELETE_ACCOUNT}</span>
        </div>
      )}
 
      <div className="logout-button" onClick={navigateToLogin}>
        <img src={IconLogout} alt="" />
        <span>{COMMON_NAVBAR_CONSTANTS.LOGOUT}</span>
      </div>
    </div>
  );
};
 
ProfileDropdown.propTypes = {
  setIsProfileDropdownOpen: PropTypes.func.isRequired,
  profileImage: PropTypes.string,
  setOpenJoinsAsAdminOrUserPopup: PropTypes.func.isRequired,
  setIsDeleteModalOpen: PropTypes.func.isRequired,
  openPasswordModal: PropTypes.func.isRequired,
};
 
export default ProfileDropdown;
 
 