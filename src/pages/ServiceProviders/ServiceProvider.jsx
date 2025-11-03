import { useEffect, useState, useCallback, useMemo } from "react";
import "@src/pages/ServiceProviders/ServiceProvider.scss";
import { useLocation, useSearchParams, useNavigate } from "react-router-dom";
import AddIconImg from "@src/assets/svgs/AddIconImg.svg";
import AddServiceProvider from "@src/components/AddServiceProvider/AddServiceProvider";
import CommonTable from "@src/components/common/Table/CommonTable";
import ApprovePopUp from "@src/components/common/ApprovePopUp/ApprovePopup";
import DenyPopUp from "@src/components/common/DenyPopUp/DenyPopUp";
import FeedBackPopUp from "@src/components/Feedback/FeedBackPopUp.jsx";
import DeleteConfirmationModal from "@src/components/common/DeleteConfirmationModal/DeleteConfirmationModal";
import Tooltip from "@mui/material/Tooltip";
import { toast, ToastContainer } from "react-toastify";
import Button from "@src/components/common/Button/Button";

import { getAllUsers } from "@src/services/UserServices";
import {
  updateServiceProvider,
  deleteServiceProvider,
} from "@src/services/serviceproviderServices";
import useDebounce from "@src/components/common/Debounce/useDebounce";
import { getTruncatedText } from "@src/utils/CommonUtils";
import {
  GET_ALL_APPROVED_SERVICE_PROVIDER_CONSTANT,
  TABLE_CONSTANTS,
  AUTH_CONSTANT,
  DELETE_POPUP_CONSTANT,
  APPROVE_POPUP_CONSTANTS,
  EDIT_PROFILE_CONSTANTS,
} from "@src/constants/ui-constants";
import ViewServiceProviderDetails from "@src/components/common/ViewServiceProviderDetails/ViewServiceProviderDetails";

const ServiceProvider = () => {
  const [serviceProviders, setServiceProviders] = useState([]);
  const [pageSize, setPageSize] = useState(10);
  const [pageNo, setPageNo] = useState(0);
  const [isApprovePopupOpen, setApprovePopupOpen] = useState(false);
  const [isDenyPopupOpen, setDenyPopupOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [selectedFeedback, setSelectedFeedback] = useState(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [isDeletePopupOpen, setIsDeletePopupOpen] = useState(false);
  const [deleteUserDetails, setDeleteUserDetails] = useState();
  const [avgRating, setAvgRating] = useState();
  const [showModal, setShowModal] = useState(false);
  const [showServicePopup, setShowServicePopup] = useState(false);
  const [selectedServiceProvider, setSelectedServiceProvider] = useState(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const handleServiceNameClick = (row) => {
    setSelectedServiceProvider(row);
    setShowServicePopup(true);
  };

  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState(AUTH_CONSTANT.PENDING);
  const approver = useMemo(
    () => JSON.parse(localStorage.getItem(AUTH_CONSTANT.USER_DETAILS)),
    []
  );
  const isAdmin = approver?.role === AUTH_CONSTANT.ADMIN_ROLE;
  const userDetails = useMemo(
    () => JSON.parse(localStorage.getItem(AUTH_CONSTANT.USER_DETAILS)),
    []
  );
  const mobileNumber = userDetails?.mobileNumber;
  const role = location.state?.role;
  const searchQuery = searchParams.get(
    GET_ALL_APPROVED_SERVICE_PROVIDER_CONSTANT.SEARCH_QUERY
  );
  const debouncedSearch = useDebounce(searchQuery, 300);

  const fetchServiceProviders = async (activeTab) => {
    if (totalPages < currentPage) return;
    try {
      const status = !userDetails?.role.includes(AUTH_CONSTANT.ADMIN_ROLE)
        ? activeTab
        : AUTH_CONSTANT.APPROVED;
      const response = await getAllUsers(
        currentPage,
        pageSize,
        status,
        APPROVE_POPUP_CONSTANTS.SERVICE_PROVIDER,
        mobileNumber,
        debouncedSearch
      );
      if (response?.response?.content) {
        const newData = response.response.content.map((sp) => {
          const isReviewTab = activeTab === AUTH_CONSTANT.REVIEW;
          const newObj = sp.newObject || {};
          const oldObj = sp.oldObject || {};
          const normalObj = sp;
          const row = { oldObj, newObj };
          setTotalPages(response?.response?.page?.totalPages);
          return {
            ...(isReviewTab ? newObj : normalObj),
            id: sp.id,
            serviceName: isReviewTab
              ? oldObj.serviceName || newObj.serviceName || "---"
              : normalObj.serviceName || "---",

            mobileNumber: isReviewTab
              ? newObj.mobileNumber || oldObj.mobileNumber || "---"
              : normalObj.mobileNumber || "---",

            discountRate: isReviewTab
              ? newObj.discountRate || oldObj.discountRate || "---"
              : normalObj.discountRate || "---",

            email: getTruncatedText(
              isReviewTab
                ? newObj.email || oldObj.email || "---"
                : normalObj.email || "---",
              isReviewTab ? 10 : 100
            ),

            address: isReviewTab
              ? newObj.address || oldObj.address || "---"
              : normalObj.address || "---",

            typeOfService: isReviewTab ? (
              oldObj.typeOfService || newObj.typeOfService ? (
                <Tooltip
                  title={`${oldObj.typeOfService || ""} → ${
                    newObj.typeOfService || ""
                  }`}
                  arrow
                >
                  <span>
                    {getTruncatedText(oldObj.typeOfService || "", 4)} →{" "}
                    {getTruncatedText(newObj.typeOfService || "", 4)}
                  </span>
                </Tooltip>
              ) : (
                "---"
              )
            ) : (
              normalObj.typeOfService || "---"
            ),

            truncatedName: getTruncatedText(
              isReviewTab
                ? newObj.typeOfService || oldObj.typeOfService || "---"
                : normalObj.typeOfService || "---",
              10
            ),

            truncatedEmail: getTruncatedText(
              isReviewTab
                ? newObj.email || oldObj.email || "---"
                : normalObj.email || "---",
              10
            ),

            truncatedAddress: getTruncatedText(
              isReviewTab
                ? newObj.address || oldObj.address || "---"
                : normalObj.address || "---",
              10
            ),

            oldObject: sp.oldObject,
            newObject: sp.newObject,
            role: sp.role,
            feedbacks: sp.feedbacks,
            avgRatings: sp.avgRatings,

            remarks: (
              <Tooltip
                title={
                  isReviewTab
                    ? newObj.remarks || "---"
                    : normalObj.remarks || "---"
                }
              >
                <span>
                  {getTruncatedText(
                    isReviewTab
                      ? newObj.remarks || "---"
                      : normalObj.remarks || "---",
                    15
                  )}
                </span>
              </Tooltip>
            ),
          };
        });

        if (currentPage === 0) {
          setServiceProviders(newData);
        } else {
          setServiceProviders((prev) => [...prev, ...newData]);
        }
      }
    } catch (error) {
      console.error("Failed to fetch service providers", error);
    }
  };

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
    if (shouldRefresh){
      setSelectedServiceProvider([]);
      setCurrentPage(0);
      fetchServiceProviders(activeTab)
    };
  };

  const handleEdit = (item) => {
    const cleanItem = JSON.parse(JSON.stringify(item));
    navigate(`/admin/edit-service-provider/${item.mobileNumber}`, {
      replace: true,
      state: { item: cleanItem },
    });
  };

  const handleDeleteItem = async (remark, item) => {
    try {
      if (approver.role === AUTH_CONSTANT.PROMOTER_ROLE) {
        const response = await deleteServiceProvider(remark, item.id);
        if (response.statusCode === 200) {
          toast.success("Service Provider deleted successfully!");
          fetchServiceProviders(activeTab);
        }
      } else {
        const values = {
          remarks: remark,
          activationStatus: AUTH_CONSTANT.DELETE_REQUESTED,
        };

        const response = await updateServiceProvider(
          item.id,
          approver.mobileNumber,
          values
        );
        if (response.statusCode === 200) {
          toast.success("Service Provider delete request sent successfully!");
          fetchServiceProviders(activeTab);
        }
      }
    } catch (error) {
      toast.error("Error deleting service provider. Please try again!");
      console.error("Delete error:", error);
    }
  };

  const handleDelete = useCallback(
    (remark, item) => handleDeleteItem(remark, item),
    [fetchServiceProviders]
  );

  const handleFeedbackClick = useCallback((row) => {
    setAvgRating(row.avgRatings);
    setSelectedFeedback(row.feedbacks);
    setShowFeedback(true);
  }, []);

  useEffect(() => {
    fetchServiceProviders(activeTab);
  }, [
    currentPage,
    role,
    debouncedSearch,
    activeTab,
    isApprovePopupOpen,
    isDenyPopupOpen,
  ]);

  useEffect(() => {
    setCurrentPage(0);
    setServiceProviders([]);
  }, [searchQuery, activeTab]);

  const isUpdateTab = activeTab === AUTH_CONSTANT.REVIEW;

  const getReviewColumns = () => [
    {
      key: "serviceName",
      label: "Name",
      render: (row) => {
        const oldName = row.oldObject?.serviceName;
        const newName = row.newObject?.serviceName;

        if (!oldName && !newName) return <span>-</span>;

        return (
          <Tooltip title={`${oldName || newName}`}>
            <span
              className="service-name"
              onClick={() => handleServiceNameClick(row)}
            >
              {getTruncatedText(oldName || newName, 12)}
            </span>
          </Tooltip>
        );
      },
    },
    {
      key: "typeOfService",
      label: "Service Type",
      render: (row) => {
        const oldServiceType = row.oldObject?.typeOfService;
        const newServiceType = row.newObject?.typeOfService;

        if (!oldServiceType && !newServiceType) return <span>-</span>;
        return (
          <Tooltip title={`${oldServiceType || newServiceType}`}>
            <span>{oldServiceType || newServiceType}</span>
          </Tooltip>
        );
      },
    },
    {
      key: "remarks",
      label: "Remarks",
      render: (row) => {
        return (
          <Tooltip title={row.newObject?.remarks || "No remarks"}>
            <span className="clickable-text">
              {getTruncatedText(row?.newObject?.remarks)}
            </span>
          </Tooltip>
        );
      },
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
          <button className="deny-button" onClick={() => handleDenyClick(row)}>
            {TABLE_CONSTANTS.REJECT_LABEL}
          </button>
        </div>
      ),
    },
  ];

  const defaultColumns = [
    { key: "serviceName", label: "Name" },
    { key: "mobileNumber", label: "Mobile Number" },
    { key: "email", label: "Email" },
    { key: "typeOfService", label: "Type Of Service" },
    { key: "discountRate", label: "Benefit For Users" },
  ];

  if (!isUpdateTab && activeTab !== AUTH_CONSTANT.APPROVED) {
    defaultColumns.push({ key: "actions", label: "Actions" });
  }

  const tableColumns = isUpdateTab ? getReviewColumns() : defaultColumns;

  const customRender = (row, col) => {
    if (col.key === "actions") {
      return (
        <div className="button-action">
          {!isAdmin && activeTab !== AUTH_CONSTANT.APPROVED ? (
            <>
              <button
                className="approved-button"
                onClick={() =>
                  handleApproveClick(row.oldObject ? row.oldObject : row)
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
            </>
          ) : (
            <>
              <button
                className="approved-button"
                onClick={() => handleEdit(row)}
              >
                {TABLE_CONSTANTS.EDIT_LABEL}
              </button>
              <button
                className="deny-button"
                onClick={() => {
                  setIsDeletePopupOpen(true);
                  setDeleteUserDetails(row);
                }}
              >
                {TABLE_CONSTANTS.DELETE_LABEL}
              </button>
            </>
          )}
        </div>
      );
    }

    if (col.key === "serviceName") {
      const serviceName = row.serviceName || "---";
      return isAdmin &&
        row.role ===
          GET_ALL_APPROVED_SERVICE_PROVIDER_CONSTANT.SERVICE_PROVIDER ? (
        <span
          className="user-name"
          onClick={() => handleFeedbackClick(row)}
          role="button"
        >
          {getTruncatedText(serviceName, 10)}
        </span>
      ) : (
        <Tooltip title={serviceName} arrow>
          <span
            className="tooltip-text service-name"
            onClick={() => handleServiceNameClick(row)}
          >
            {getTruncatedText(serviceName, 10)}
          </span>
        </Tooltip>
      );
    }

    if (col.key === "typeOfService") {
      const typeOfService = row.typeOfService || "---";
      return isAdmin &&
        row.role ===
          GET_ALL_APPROVED_SERVICE_PROVIDER_CONSTANT.SERVICE_PROVIDER ? (
        <span role="button">{getTruncatedText(typeOfService, 10)}</span>
      ) : (
        <Tooltip title={typeOfService} arrow>
          <span className="tooltip-text">
            {getTruncatedText(typeOfService, 10)}
          </span>
        </Tooltip>
      );
    }

    if (["email", "address"].includes(col.key)) {
      return (
        <Tooltip title={row[col.key]} arrow>
          <span className="tooltip-text">
            {
              row[
                `truncated${col.key.charAt(0).toUpperCase() + col.key.slice(1)}`
              ]
            }
          </span>
        </Tooltip>
      );
    }

    return row[col.key];
  };

  const tabFilters = isAdmin
    ? { APPROVED: "Active Users" }
    : {
        PENDING: "New Requests",
        APPROVED: "Active Users",
        REVIEW: "Update Request",
        DELETE_REQUESTED: "Delete Request",
      };
  const isMobile = window.innerWidth < 480;
  return (
    <>
      <div className="main-service-container">
        <div className="heading-content">
          <div className="tabs">
            {Object.entries(tabFilters).map(([status, label]) => (
              <p
                key={status}
                className={`tab ${activeTab === status ? "active-tab" : ""}`}
                onClick={() => setActiveTab(status)}
              >
                {label.replace("_", " ")}
              </p>
            ))}
          </div>
          {role !== AUTH_CONSTANT.PROMOTER_ROLE && (
            <div
              className="add-service-provider"
              onClick={() => setShowModal(true)}
            >
              <img src={AddIconImg} alt="Add Icon" />
              <span>Service Provider</span>
            </div>
          )}
        </div>

        <CommonTable
          columns={tableColumns}
          data={serviceProviders}
          nameKey="serviceName"
          fetchData={() => fetchServiceProviders(activeTab)}
          type="serviceProvider"
          customRender={customRender}
          totalPages={totalPages}
          setCurrentPage={setCurrentPage}
          currentPage={currentPage}
        />
      </div>
      {showFeedback && (
        <FeedBackPopUp
          feedbacks={selectedFeedback}
          avgRating={avgRating}
          onClose={() => setShowFeedback(false)}
        />
      )}
      {showModal && (
        <AddServiceProvider
          onClose={() => setShowModal(false)}
          mobileNumber={mobileNumber}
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
          show={isDeletePopupOpen}
          handleClose={() => {
            setIsDeletePopupOpen(false);
            fetchServiceProviders(activeTab);
          }}
          handleDelete={(remark) => handleDelete(remark, deleteUserDetails)}
          popupHeading={DELETE_POPUP_CONSTANT.DELETE_SERVICE_PROVIDERS_HEADING}
          isServiceProviderDelete={true}
        />
      )}
      {showServicePopup && (
        <ViewServiceProviderDetails
          selectedServiceProvider={selectedServiceProvider}
          onClose={() => setShowServicePopup(false)}
          onEdit={() => handleEdit(selectedServiceProvider)}
          activeTab={activeTab}
        />
      )}
      <ToastContainer
        autoClose={AUTH_CONSTANT.TOAST_TIMER}
        position={isMobile ? "top-center" : "bottom-right"}
        style={{ zIndex: 999,position:"fixed" }}
      />
    </>
  );
};

export default ServiceProvider;