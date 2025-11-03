import "@src/components/common/Navbar/Navbar.scss";
import LogoImg from "@src/assets/svgs/LogoImg.svg";
import Button from "@src/components/common/Button/Button";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import {
  NAVBAR_CONSTANT,
  ROUTE_CONSTANTS,
  NAVBAR_DROPDOWN_CONSTANTS,
  COMMON_PLACEHOLDER_CONSTANTS,
  AUTH_CONSTANT,
  DELETE_POPUP_CONSTANT,
  ALLOWED_SEARCH_PATHS,
} from "@src/constants/ui-constants";
import JoinsAsAdminOrUser from "@src/components/NavBar/JoinsAsAdminOrUser";
import UserIcon from "@src/assets/svgs/UserIcon.svg";
import serviceProviderIcon from "@src/assets/svgs/serviceProviderIcon.svg";
import SearchIcon from "@mui/icons-material/Search";
import { fetchProfilePhoto } from "@src/utils/CommonUtils";
import ProfilePicture from "@src/assets/svgs/ProfilePicture.svg";
import ProfileDropdown from "@src/components/common/ProfileDropdown/ProfileDropdown";
import DeleteConfirmationModal from "@src/components/common/DeleteConfirmationModal/DeleteConfirmationModal";
import { updateUser } from "@src/services/UserServices";
import ChangePassword from "@src/pages/ChangePassword/ChangePassword";
import PropTypes from "prop-types";
import { toast, ToastContainer } from "react-toastify";
import HelpOutlineIcon from "@mui/icons-material/HelpOutline";
import { Tooltip } from "@mui/material";

const Navbar = ({ isAuthenticated, role }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [openJoinsAsAdminOrUserPopup, setOpenJoinsAsAdminOrUserPopup] =
    useState();
  const [searchQuery, setSearchQuery] = useState();
  const profileDropdownRef = useRef(null);
  const [profileImage, setProfileImage] = useState(null);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [showNavbarOption, setShowNavbarOption] = useState();
  const [isSearchExpanded, setIsSearchExpanded] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const openPopup = useSelector((state) => state.joinsAsAdminOrUser.openPopup);
  const currentUsersDetails =
    JSON.parse(localStorage.getItem(AUTH_CONSTANT?.USER_DETAILS)) || {};
  const navigateToLogin = () => {
    localStorage.clear();
    navigate(ROUTE_CONSTANTS.LOGINPAGE);
  };

  const handleRegisterClick = () => {
    setOpenJoinsAsAdminOrUserPopup((prev) => !prev);
  };

  const handleHelpClick = () => {
    navigate(ROUTE_CONSTANTS.HELP);
  };

  const LABEL_ICONS = {
    "Promoter Management": UserIcon,
    "User Management": UserIcon,
    "Service Providers": serviceProviderIcon,
  };

  const getRoleOptions = () => {
    if (!role || !NAVBAR_DROPDOWN_CONSTANTS[role]) return [];

    return NAVBAR_DROPDOWN_CONSTANTS[role].map((option, index) => {
      const isActive = location.pathname === option.navigateTo;
      const Icon = LABEL_ICONS[option.label];

      return (
        <NavLink
          className={`nav-bar-option ${isActive ? "active" : ""}`}
          key={index}
          to={option.navigateTo}
          state={{ role: role }}
        >
          {Icon && <img src={Icon} alt={option.label} className="nav-icon" />}{" "}
          {option.label}
        </NavLink>
      );
    });
  };
  const handleSearchChange = (event) => {
    const value = event.target.value;
    setSearchQuery(value);
  };

  useEffect(() => {
    const currentPath = location.pathname;
    const isSearchVisible = ALLOWED_SEARCH_PATHS.includes(location.pathname);
    setShowNavbarOption(isSearchVisible);
    if (searchQuery) {
      navigate(
        `${currentPath}?search-query=${encodeURIComponent(searchQuery)}`,
        {
          state: { role },
          replace: true,
        }
      );
    } else {
      navigate(currentPath, {
        state: { role: role },
      });
    }
  }, [searchQuery, navigate, location.pathname]);

  useEffect(() => {
    if (currentUsersDetails?.photo) {
      fetchProfilePhoto(
        currentUsersDetails?.photo,
        AUTH_CONSTANT.TRUE,
        setProfileImage
      );
    }
    const handleClickOutside = (event) => {
      if (
        profileDropdownRef.current &&
        !profileDropdownRef.current.contains(event.target) &&
        !event.target.closest(".image-container")
      ) {
        setIsProfileDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const toggleDropdown = () => {
    event.stopPropagation();
    setIsProfileDropdownOpen((prev) => !prev);
  };

  const confirmDeleteAccount = async (remark) => {
    try {
      const formData = new FormData();
      const payload = {
        remarks: remark,
        status: "DELETE_REQUESTED",
      };
      const blob = new Blob([JSON.stringify(payload)], {
        type: "application/json",
      });
      formData.append("updateUserRequest", blob);
      await updateUser(currentUsersDetails.mobileNumber, formData);
      toast.success(DELETE_POPUP_CONSTANT.ACCOUNT_DELETED_TOAST);

      setTimeout(() => navigate("/signin"), 5000);
    } catch (error) {
      toast.error("Failed to delete account. Please try again.");
    }
  };
  const openPasswordModal = () => {
    setIsProfileDropdownOpen((prev) => !prev);
    setIsPasswordModalOpen(true);
  };

  const closePasswordModal = () => {
    setIsPasswordModalOpen(false);
  };
  const getPlaceholder = () => {
    const pathname = location.pathname;

    if (pathname === ROUTE_CONSTANTS.USER_HOME) {
      return COMMON_PLACEHOLDER_CONSTANTS.USER_SEARCH_BY_NAME_OR_MOBILE_NUMBER;
    } else if (pathname === ROUTE_CONSTANTS.PROMOTER_HOME) {
      return COMMON_PLACEHOLDER_CONSTANTS.SEARCH_BY_NAME_OR_PHONE;
    } else if (pathname === ROUTE_CONSTANTS.PROMOTER_SERVICE_PROVIDER) {
      return COMMON_PLACEHOLDER_CONSTANTS.SERVICE_PROVIDER_SEARCH_PLACEHOLDER;
    } else if (pathname == ROUTE_CONSTANTS.ADMIN_HOME) {
      return COMMON_PLACEHOLDER_CONSTANTS.SEARCH_BY_NAME_OR_PHONE;
    } else if (pathname == ROUTE_CONSTANTS.ADMIN_SERVICE_PROVIDER) {
      return COMMON_PLACEHOLDER_CONSTANTS.SERVICE_PROVIDER_SEARCH_PLACEHOLDER;
    } else {
      return COMMON_PLACEHOLDER_CONSTANTS.SEARCH_BY_NAME;
    }
  };

  return (
    <>
      <div className="navbar-main-conponent">
        {!isMobile ? (
          <>
            <div className="navbar-logo">
              <img src={LogoImg} alt="" />
            </div>
            <div className="navbar-second-container">
              <div className="navbar-role-container">
                {isAuthenticated ? (
                  showNavbarOption && (
                    <div className="navbar-options">{getRoleOptions()}</div>
                  )
                ) : (
                  <p className="nav-heading">
                    {NAVBAR_CONSTANT.HEADING_WITHOUT_LOGIN}
                  </p>
                )}
              </div>

              {isAuthenticated ? (
                <div className="navbar-profile-and-search-container">
                  {isAuthenticated && showNavbarOption && (
                    <div className="search-container">
                      <SearchIcon className="search-icon" />
                      <input
                        type="text"
                        placeholder={getPlaceholder()}
                        value={searchQuery}
                        onChange={handleSearchChange}
                        className="search-input"
                      />
                    </div>
                  )}
                  <div className="image-container" onClick={toggleDropdown}>
                    <img src={profileImage || ProfilePicture} alt="" />
                  </div>
                </div>
              ) : (
                <div className="navbar-btn-container">
                  <Button variant="secondary" onClick={navigateToLogin}>
                    {NAVBAR_CONSTANT.LOGIN_TEXT}
                  </Button>
                  <Button onClick={handleRegisterClick}>
                    {NAVBAR_CONSTANT.REGISTER_TEXT}
                  </Button>
                  {!location.pathname.includes(ROUTE_CONSTANTS.HELP) && (
                    <Tooltip title="Need Help?" arrow placement="bottom">
                      <span className="help-icon" onClick={handleHelpClick}>
                        {NAVBAR_CONSTANT.NEED_HELP}
                      </span>
                    </Tooltip>
                  )}
                </div>
              )}
            </div>
          </>
        ) : (
          <>
            <div className="mobile-header">
              <div className="navbar-logo">
                <img src={LogoImg} alt="" />
              </div>
              {isAuthenticated ? (
                <div className="first-container">
                  {ALLOWED_SEARCH_PATHS.includes(location.pathname) && (
                    <div
                      className={`search-container ${
                        isSearchExpanded ? "expanded" : ""
                      }`}
                    >
                      <div
                        className="search-icon"
                        onClick={() => setIsSearchExpanded(!isSearchExpanded)}
                      >
                        <SearchIcon />
                      </div>
                      <input
                        type="text"
                        placeholder={getPlaceholder()}
                        value={searchQuery}
                        onChange={handleSearchChange}
                        className="search-input"
                      />
                    </div>
                  )}
                  <div className="image-container" onClick={toggleDropdown}>
                    <img src={profileImage || ProfilePicture} alt="" />
                  </div>
                </div>
              ) : (
                <div className="mobile-buttons">
                  <Button
                    variant="secondary"
                    onClick={navigateToLogin}
                    size="small"
                  >
                    {NAVBAR_CONSTANT.LOGIN_TEXT}
                  </Button>
                  <Button onClick={handleRegisterClick} size="small">
                    {NAVBAR_CONSTANT.REGISTER_TEXT}
                  </Button>
                </div>
              )}
            </div>

            {isAuthenticated && showNavbarOption && (
              <>
                <div className="navbar-options mobile-options">
                  {getRoleOptions()}
                </div>
              </>
            )}
          </>
        )}

        {(openJoinsAsAdminOrUserPopup || openPopup) && (
          <div className="joins-as-admin-or-user">
            <JoinsAsAdminOrUser
              setOpenJoinsAsAdminOrUserPopUp={setOpenJoinsAsAdminOrUserPopup}
            />
          </div>
        )}

        {isProfileDropdownOpen && (
          <div className="profile-dropdown" ref={profileDropdownRef}>
            <ProfileDropdown
              setIsProfileDropdownOpen={setIsProfileDropdownOpen}
              profileImage={profileImage}
              setOpenJoinsAsAdminOrUserPopup={setOpenJoinsAsAdminOrUserPopup}
              setIsDeleteModalOpen={setIsDeleteModalOpen}
              openPasswordModal={openPasswordModal}
              isProfileDropdownOpen={isProfileDropdownOpen}
            />
          </div>
        )}

        {isDeleteModalOpen && (
          <DeleteConfirmationModal
            show={isDeleteModalOpen}
            handleClose={() => setIsDeleteModalOpen(false)}
            handleDelete={(remark) => {
              confirmDeleteAccount(remark);
            }}
          />
        )}

        {isPasswordModalOpen && (
          <ChangePassword
            onClose={closePasswordModal}
            mobileNumber={currentUsersDetails.mobileNumber}
          />
        )}
      </div>
    </>
  );
};

Navbar.propTypes = {
  isAuthenticated: PropTypes.bool,
  role: PropTypes.string,
};

export default Navbar;
