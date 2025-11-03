import "@src/pages/AdminManagment/AdminManagement.scss";
import { useState, useCallback, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Tooltip } from "@mui/material";
import ApprovePopUp from "@src/components/common/ApprovePopUp/ApprovePopup";
import DenyPopUp from "@src/components/common/DenyPopUp/DenyPopUp";
import ViewUserDetails from "@src/components/ViewUserDetails/ViewUserDetails";
import {
  GET_ALL_APPROVED_SERVICE_PROVIDER_CONSTANT,
  TABLE_CONSTANTS,
  AUTH_CONSTANT,
  PROMOTER_MANAGEMENT,
} from "@src/constants/ui-constants";
import { getAllUsers } from "@src/services/UserServices";
import useDebounce from "@src/components/common/Debounce/useDebounce";
import CommonTable from "@src/components/common/Table/CommonTable";
import { getTruncatedText } from "@src/utils/CommonUtils";
import { ToastContainer } from "react-toastify";

const tabFilters = [
  {
    key: "USER",
    status: "PENDING",
    label: "New User Requests",
    role: "ADMIN",
  },
  {
    key: "APPROVED",
    status: "APPROVED",
    label: "Active Users",
    role: "ADMIN",
  },
  {
    key: "PENDING_USER",
    label: "Update User Requests",
    status: "REVIEW",

    role: "ADMIN",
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
];

const approver = JSON.parse(localStorage.getItem("baseUserDetails"));
const AdminManagement = () => {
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
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const getMobileNumber = () => {
    const storedData = localStorage.getItem("decodedToken");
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
  }, [activeTab, debouncedSearch, currentPage]);

  useEffect(() => {
    setCurrentPage(0);
    setUsers([]);
  }, [searchQuery, activeTab]);

  const handleApproveClick = useCallback((item) => {
    setSelectedItem(item);
    setApprovePopupOpen(true);
  }, []);

  const handleDenyClick = useCallback((item) => {
    setSelectedItem(item);
    setDenyPopupOpen(true);
  }, []);

  const handleClosePopup = (shouldRefresh = false) => {
    setApprovePopupOpen(false);
    setDenyPopupOpen(false);
    setSelectedItem(null);
    if (shouldRefresh) fetchUsers();
  };

  const handleViewUser = (user) => {
    setSelectedData(user);
  };

  const isUpdateUserTab = activeTab.key === AUTH_CONSTANT.PENDING_USER;
  const isFamilyReviewTab = activeTab.key === AUTH_CONSTANT.REVIEW;
  const isNewFamilyReviewTab = activeTab.key === AUTH_CONSTANT.PENDING;

  const showBelongsToColumn =
    [PROMOTER_MANAGEMENT.PENDING, PROMOTER_MANAGEMENT.REVIEW].includes(
      activeTab.key
    ) && activeTab.role === AUTH_CONSTANT.FAMILY_MEMBER;

  const columns =
    isUpdateUserTab || isFamilyReviewTab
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
          ...(showBelongsToColumn
            ? [
                {
                  key: "belongsTo",
                  label: "Belongs To",
                  render: (row) => {
                    const user = row.oldObject?.user || row.user;
                    const userName = user?.fullName || "-";
                    return (
                      <Tooltip title={`View parent details: ${userName}`}>
                        <span
                          className="user-name"
                          onClick={() => handleViewUser(user)}
                        >
                          {getTruncatedText(userName, 12)}
                        </span>
                      </Tooltip>
                    );
                  },
                },
              ]
            : []),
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
          ...(activeTab.key !== AUTH_CONSTANT.APPROVED
            ? [
                {
                  key: "actions",
                  label: "Actions",
                  render: (row) => (
                    <div className="button-action">
                      <button
                        className="approved-button"
                        onClick={() =>
                          handleApproveClick(
                            row.oldObject ? row.oldObject : row
                          )
                        }
                      >
                        {TABLE_CONSTANTS.APPROVE_LABEL}
                      </button>
                      <button
                        className="deny-button"
                        onClick={() =>
                          handleDenyClick(row.oldObject ? row.oldObject : row)
                        }
                      >
                        {TABLE_CONSTANTS.REJECT_LABEL}
                      </button>
                    </div>
                  ),
                },
              ]
            : []),
        ]
      : isNewFamilyReviewTab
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
            render: (row) => {
              const user = row.user;
              const userName = user?.fullName || "-";
              return (
                <Tooltip title={`View parent details: ${userName}`}>
                  <span
                    className="user-name"
                    onClick={() => handleViewUser(user)}
                  >
                    {getTruncatedText(userName, 12)}
                  </span>
                </Tooltip>
              );
            },
          },
          {
            key: "relationship",
            label: "Relationship",
            render: (row) => (
              <Tooltip title={row.relationship || "-"}>
                <span>{row.relationship || "-"}</span>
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
      : [
          ...(showBelongsToColumn
            ? [
                {
                  key: "belongsTo",
                  label: "Belongs To",
                  render: (row) => {
                    const user = row.user;
                    const userName = user?.fullName || "-";
                    return (
                      <Tooltip title={`View parent details: ${userName}`}>
                        <span
                          className="user-name"
                          onClick={() => handleViewUser(user)}
                        >
                          {getTruncatedText(userName, 12)}
                        </span>
                      </Tooltip>
                    );
                  },
                },
              ]
            : []),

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
          ...(activeTab.key === AUTH_CONSTANT.PENDING
            ? [
                {
                  key: "dateOfBirth",
                  label: "Date of Birth",
                  render: (row) => (
                    <Tooltip title={row.dateOfBirth || "-"}>
                      <span>{row.dateOfBirth || "-"}</span>
                    </Tooltip>
                  ),
                },
              ]
            : [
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
              ]),
          ...(activeTab.key !== AUTH_CONSTANT.APPROVED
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

  const isMobile = window.innerWidth < 480;
  return (
    <>
      <div className="main-admin-container">
        <div className="tabs">
          {tabFilters.map((tab) => (
            <p
              key={tab.key}
              className={`tab ${activeTab.key === tab.key ? "active-tab" : ""}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab.label}
            </p>
          ))}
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

      {selectedData && (
        <ViewUserDetails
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
      <ToastContainer
        autoClose={AUTH_CONSTANT.TOAST_TIMER}
        position={isMobile ? "top-center" : "bottom-right"}
        style={{ zIndex: 999 }}
      />
    </>
  );
};

export default AdminManagement;
