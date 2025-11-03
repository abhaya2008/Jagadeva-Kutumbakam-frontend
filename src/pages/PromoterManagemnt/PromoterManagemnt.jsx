import "@src/pages/PromoterManagemnt/PromoterManagemnt.scss";
import { useState, useCallback, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Menu, MenuItem, Tooltip } from "@mui/material";
import ApprovePopUp from "@src/components/common/ApprovePopUp/ApprovePopup";
import DenyPopUp from "@src/components/common/DenyPopUp/DenyPopUp";
import ViewUserDetails from "@src/components/ViewUserDetails/ViewUserDetails";
import ViewAdminDetails from "@src/components/ViewAdminDetails/ViewAdminDetails";
import {
  GET_ALL_APPROVED_SERVICE_PROVIDER_CONSTANT,
  TABLE_CONSTANTS,
  AUTH_CONSTANT,
  PROMOTER_NAVBAR_CONSTANT,
  DELETE_POPUP_CONSTANT,
  PROMOTER_MANAGEMENT,
} from "@src/constants/ui-constants";
import { getAllUsers, deleteUser } from "@src/services/UserServices";
import useDebounce from "@src/components/common/Debounce/useDebounce";
import CommonTable from "@src/components/common/Table/CommonTable";
import { getTruncatedText } from "@src/utils/CommonUtils";
import { exportFile } from "@src/services/CommonServices";
import Button from "@src/components/common/Button/Button.jsx";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import DeleteConfirmationModal from "@src/components/common/DeleteConfirmationModal/DeleteConfirmationModal";
import { toast, ToastContainer } from "react-toastify";
import { ArrowDropDownIcon } from "@mui/x-date-pickers";
import { DROP_DOWN_COLOR_CONSTANT } from "@src/utils/ColorConstants";

const tabFilters = [
  {
    key: "USER",
    status: "PENDING",
    label: "New User Requests",
    role: "PROMOTER",
  },
  {
    key: "APPROVED",
    status: "APPROVED",
    label: "Active Users",
    role: "PROMOTER",
  },
  {
    key: "DELETED",
    status: "DELETE_REQUESTED",
    label: "User Delete Request",
    role: "PROMOTER",
  },
  {
    key: "PENDING_USER",
    label: "User Update Requests",
    status: "REVIEW",
    role: "PROMOTER",
  },
  {
    key: "PENDING",
    status: "PENDING",
    label: "New Family Member Requests",
    role: "FAMILY_MEMBER",
  },
  {
    key: "REVIEW",
    status: "REVIEW",
    label: "Family Update Requests",
    role: "FAMILY_MEMBER",
  },
  {
    key: "DELETED_FAMILY",
    status: "DELETE_REQUESTED",
    label: "Family Delete Requests",
    role: "FAMILY_MEMBER",
  },
];

const approver = JSON.parse(localStorage.getItem(AUTH_CONSTANT.USER_DETAILS));

const PromoterManagement = () => {
  const [users, setUsers] = useState([]);
  const [activeTab, setActiveTab] = useState(tabFilters[0]);
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get(
    GET_ALL_APPROVED_SERVICE_PROVIDER_CONSTANT.SEARCH_QUERY
  );
  const debouncedSearch = useDebounce(searchQuery, 300);
  const [isApprovePopupOpen, setApprovePopupOpen] = useState(false);
  const [isDenyPopupOpen, setDenyPopupOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [selectedData, setSelectedData] = useState(null);
  const [isDeletePopupOpen, setIsDeletePopupOpen] = useState();
  const [deleteUserDetails, setDeleteUserDetails] = useState();
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const getMobileNumber = () => {
    const storedData = localStorage.getItem(AUTH_CONSTANT.DECODED_TOKEN);
    if (storedData) {
      try {
        const parsedData = JSON.parse(storedData);
        return parsedData?.mobileNumber || "";
      } catch (error) {
        console.error("Error parsing localStorage data:", error);
        return "";
      }
    }
    return "";
  };

  const fetchUsers = async () => {
    if (totalPages < currentPage) return;
    try {
      const mobileNumber = getMobileNumber();
      const response = await getAllUsers(
        currentPage,
        10,
        activeTab.status,
        activeTab.role,
        mobileNumber,
        debouncedSearch
      );
      const fetchedUsers = response.response?.content || [];
      const total = response.response?.page?.totalPages || 0;

      setUsers((prevUsers) =>
        currentPage === 0 ? fetchedUsers : [...prevUsers, ...fetchedUsers]
      );
      setTotalPages(total);
    } catch (error) {
      console.error("Error fetching users:", error);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [activeTab, debouncedSearch, isDeletePopupOpen, currentPage]);

  useEffect(() => {
    setCurrentPage(0);
    setUsers([]);
  }, [searchQuery, activeTab]);

  const handleApproveClick = useCallback(
    (item) => {
      const newData = item?.oldObject || item;
      setSelectedItem(newData);
      setApprovePopupOpen(true);
    },
    [setSelectedItem, setApprovePopupOpen]
  );

  const handleDenyClick = useCallback(
    (item) => {
      const newData = item?.oldObject || item;
      setSelectedItem(newData);
      setDenyPopupOpen(true);
    },
    [setSelectedItem, setDenyPopupOpen]
  );

  const handleClosePopup = (shouldRefresh = false) => {
    setApprovePopupOpen(false);
    setDenyPopupOpen(false);
    setSelectedItem(null);
    if (shouldRefresh) fetchUsers();
  };
  const handleDeleteItem = async (remark) => {
    const isFamilyDeleteRequest =
      activeTab.key === PROMOTER_MANAGEMENT.DELETED_FAMILY;
    const mobileNumber = isFamilyDeleteRequest
      ? deleteUserDetails.user?.mobileNumber
      : deleteUserDetails.mobileNumber;
    const familyMemberId = isFamilyDeleteRequest ? deleteUserDetails.id : null;

    try {
      const response = await deleteUser(
        mobileNumber,
        remark,
        isFamilyDeleteRequest,
        familyMemberId
      );

      toast.success("User deleted successfully!");
      setCurrentPage(0);
      fetchUsers();
    } catch (error) {
      toast.error(error.response.data.response || "Error deleting user.");
    }
  };

  const handleDeleteClick = (item) => {
    setIsDeletePopupOpen(true);
    setDeleteUserDetails(item);
  };

  const handleViewUser = (user) => {
    setSelectedData(user);
  };
  const [
    selectedFamilyMemberDropdownOption,
    setSelectedFamilyMemberDropdownOption,
  ] = useState(null);
  const open = Boolean(selectedFamilyMemberDropdownOption);

  const isFamilyTab = activeTab.role === AUTH_CONSTANT.FAMILY_MEMBER;
  const isFamilyReviewTab = activeTab.key === AUTH_CONSTANT.REVIEW;
  const isUpdateUserTab =
    activeTab.key === AUTH_CONSTANT.PENDING_USER && !isFamilyReviewTab;

  const columns = isUpdateUserTab
    ? [
        {
          key: "fullName",
          label: "Name",
          render: (row) => (
            <Tooltip title={`${row.oldObject?.fullName || "-"}`}>
              <span className="user-name" onClick={() => handleViewUser(row)}>
                {getTruncatedText(row.oldObject?.fullName, 12)}
              </span>
            </Tooltip>
          ),
        },
        {
          key: "role",
          label: "Role",
          render: (row) => (
            <Tooltip title={`${row.oldObject?.role || "-"}}`}>
              <span>{getTruncatedText(row.oldObject?.role, 12)}</span>
            </Tooltip>
          ),
        },
        {
          key: "remarks",
          label: "Remarks",
          render: (row) => (
            <Tooltip title={row.newObject?.remarks || "No remarks"}>
              <span>
                {getTruncatedText(row.newObject?.remarks, 25) || "---"}
              </span>
            </Tooltip>
          ),
        },
        {
          key: "actions",
          label: "Actions",
          render: (row) => (
            <div className="button-action">
              <button
                className="approved-button"
                onClick={() => handleApproveClick(row)}
              >
                {TABLE_CONSTANTS.APPROVE_LABEL}
              </button>
              <button
                className="deny-button"
                onClick={() => handleDenyClick(row)}
              >
                {TABLE_CONSTANTS.REJECT_LABEL}
              </button>
            </div>
          ),
        },
      ]
    : isFamilyReviewTab
    ? [
        {
          key: "fullName",
          label: "Name",
          render: (row) => (
            <Tooltip title={`${row.oldObject?.fullName || "-"} }`}>
              <span className="user-name" onClick={() => handleViewUser(row)}>
                {getTruncatedText(row.oldObject?.fullName, 12)}
              </span>
            </Tooltip>
          ),
        },
        {
          key: "fullName",
          label: "Belongs To",
          render: (row) => (
            <Tooltip title="View Parent Details">
              <span
                className="user-name"
                onClick={() => handleViewUser(row?.oldObject?.user)}
              >
                {getTruncatedText(row?.oldObject?.user?.fullName, 15)}
              </span>
            </Tooltip>
          ),
        },
        {
          key: "remarks",
          label: "Remarks",
          render: (row) => (
            <Tooltip title={row.newObject?.remarks || "No remarks"}>
              <span>
                {getTruncatedText(row.newObject?.remarks, 25) || "---"}
              </span>
            </Tooltip>
          ),
        },
        {
          key: "actions",
          label: "Actions",
          render: (row) => (
            <div className="button-action">
              <button
                className="approved-button"
                onClick={() => handleApproveClick(row)}
              >
                {TABLE_CONSTANTS.APPROVE_LABEL}
              </button>
              <button
                className="deny-button"
                onClick={() => handleDenyClick(row)}
              >
                {TABLE_CONSTANTS.REJECT_LABEL}
              </button>
            </div>
          ),
        },
      ]
    : isFamilyTab
    ? [
        {
          key: "fullName",
          label: "Name",
          render: (row) => (
            <Tooltip title={row.fullName}>
              <span className="user-name" onClick={() => handleViewUser(row)}>
                {getTruncatedText(row.fullName, 15)}
              </span>
            </Tooltip>
          ),
        },
        {
          key: "belongsTo",
          label: "Belongs To",
          render: (row) => (
            <Tooltip title="View Parent Details">
              <span
                className="user-name"
                onClick={() => handleViewUser(row.user)}
              >
                {getTruncatedText(row.user?.fullName, 15)}
              </span>
            </Tooltip>
          ),
        },
        { key: "relationship", label: "Relationship" },
        {
          key: "actions",
          label: "Actions",
          render: (row) => (
            <div className="button-action">
              <button
                className="approved-button"
                onClick={() => handleApproveClick(row)}
              >
                {TABLE_CONSTANTS.APPROVE_LABEL}
              </button>
              <button
                className="deny-button"
                onClick={() => handleDenyClick(row)}
              >
                {TABLE_CONSTANTS.REJECT_LABEL}
              </button>
            </div>
          ),
        },
      ]
    : [
        {
          key: "fullName",
          label: "Name",
          render: (row) => (
            <Tooltip title={row.fullName}>
              <span className="user-name" onClick={() => handleViewUser(row)}>
                {getTruncatedText(row.fullName, 15)}
              </span>
            </Tooltip>
          ),
        },
        { key: "role", label: "Role" },
        {
          key: "email",
          label: "Email",
          render: (row) => (
            <Tooltip title={row.email}>
              <span>{getTruncatedText(row.email, 20)}</span>
            </Tooltip>
          ),
        },
        { key: "mobileNumber", label: "Mobile Number" },
        ...(["USER", "REVIEW", "PENDING", "DELETED"].includes(activeTab.key)
          ? [
              {
                key: "actions",
                label: "Actions",
                render: (row) => (
                  <div className="button-action">
                    <button
                      className="approved-button"
                      onClick={() => handleApproveClick(row)}
                    >
                      {TABLE_CONSTANTS.APPROVE_LABEL}
                    </button>
                    <button
                      className="deny-button"
                      onClick={() => handleDenyClick(row)}
                    >
                      {TABLE_CONSTANTS.REJECT_LABEL}
                    </button>
                  </div>
                ),
              },
            ]
          : []),
      ];

  const handleClickDropdown = (event) => {
    setSelectedFamilyMemberDropdownOption(event.currentTarget);
  };

  const handleCloseDropdown = (tab) => {
    setActiveTab(tab);
    setSelectedFamilyMemberDropdownOption(null);
  };

  const isMobile = window.innerWidth < 480;
  return (
    <>
      <div className="main-promoter-container">
        <div className="tabs-container">
          <div className="tabs">
            {tabFilters
              .filter((tab) => tab.role !== "FAMILY_MEMBER")
              .map((tab) => (
                <p
                  key={tab.key}
                  className={`tab ${
                    activeTab.key === tab.key ? "active-tab" : ""
                  }`}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab.label}
                </p>
              ))}
            <div
              className={`tab family-dropdown ${
                [
                  PROMOTER_MANAGEMENT.REVIEW,
                  PROMOTER_MANAGEMENT.DELETED_FAMILY,
                  PROMOTER_MANAGEMENT.PENDING,
                ].includes(activeTab.key)
                  ? "active-tab"
                  : ""
              }`}
              onClick={handleClickDropdown}
            >
              {activeTab.role === "FAMILY_MEMBER"
                ? activeTab.label
                : "Family Actions"}{" "}
              <ArrowDropDownIcon sx={{ fontSize: "22px" }} />
            </div>
            <Menu
              anchorEl={selectedFamilyMemberDropdownOption}
              open={open}
              onClose={() => setSelectedFamilyMemberDropdownOption(null)}
              anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
              transformOrigin={{ vertical: "top", horizontal: "left" }}
            >
              {tabFilters
                .filter((tab) => tab.role === "FAMILY_MEMBER")
                .map((tab) => (
                  <MenuItem
                    key={tab.key}
                    onClick={() => handleCloseDropdown(tab)}
                    selected={tab.key === activeTab.key}
                    sx={{
                      color: "black",
                      backgroundColor:
                        tab.key === activeTab.key
                          ? DROP_DOWN_COLOR_CONSTANT.OPSTEL_ORANGE
                          : "transparent",
                      fontSize: "14px",
                      "&:hover": {
                        backgroundColor: DROP_DOWN_COLOR_CONSTANT.OPSTEL_ORANGE,
                        color: "white",
                      },
                    }}
                  >
                    {tab.label}
                  </MenuItem>
                ))}
            </Menu>
            <div className="export-option">
              {[AUTH_CONSTANT.APPROVED].includes(activeTab.status) && (
                <Button
                  onClick={() => {
                    exportFile(AUTH_CONSTANT.USER_ROLE, activeTab?.status);
                  }}
                  className="export-option"
                >
                  <CloudUploadIcon fontSize="small" />{" "}
                  {PROMOTER_NAVBAR_CONSTANT.EXPORT_FILE}
                </Button>
              )}
            </div>
          </div>
        </div>
        <CommonTable
          data={users}
          columns={columns}
          customRender={(row, col) =>
            col.render ? col.render(row) : row[col.key]
          }
          totalPages={totalPages}
          setCurrentPage={setCurrentPage}
          currentPage={currentPage}
        />
      </div>
      {(selectedData?.oldObject?.role === AUTH_CONSTANT.USER_ROLE ||
        selectedData?.role === AUTH_CONSTANT.USER_ROLE ||
        (activeTab?.label == PROMOTER_MANAGEMENT.FAMILY_UPDATE_REQUEST &&
          selectedData) ||
        selectedData?.user) && (
        <ViewUserDetails
          data={selectedData}
          onClose={() => setSelectedData(null)}
        />
      )}

      {(selectedData?.oldObject?.role === AUTH_CONSTANT.ADMIN_ROLE ||
        selectedData?.role === AUTH_CONSTANT.ADMIN_ROLE) && (
        <ViewAdminDetails
          data={selectedData}
          onClose={() => setSelectedData(null)}
        />
      )}

      {isApprovePopupOpen && (
        <ApprovePopUp
          user={selectedItem}
          onClose={() => handleClosePopup(true)}
          approver={approver}
        />
      )}

      {isDenyPopupOpen && (
        <DenyPopUp
          user={selectedItem}
          onClose={() => handleClosePopup(true)}
          approver={approver}
        />
      )}

      {isDeletePopupOpen && (
        <DeleteConfirmationModal
          show={true}
          handleClose={() => setIsDeletePopupOpen(false)}
          handleDelete={(remark) => handleDeleteItem(remark)}
          popupHeading={DELETE_POPUP_CONSTANT.DELETE_USER_HEADING}
        />
      )}
      <ToastContainer
        autoClose={AUTH_CONSTANT.TOAST_TIMER}
        position={isMobile ? "top-center" : "bottom-right"}
        style={{ zIndex: 999 }}
      />
    </>
  );
};

export default PromoterManagement;
