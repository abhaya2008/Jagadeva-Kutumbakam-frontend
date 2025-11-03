import { useState, useEffect, useRef, useCallback } from "react";
import {
  getAllFamilyMembers,
  addFamilyMember,
  removeFamilyMembers,
  updateFamilyMember,
  getAllUsers,
  updateUser,
} from "@src/services/UserServices";
import AddIcon from '@mui/icons-material/Add';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import "@src/pages/AddFamily/AddFamilyMember.scss";
import AddFamilyMemberModal from "@src/components/AddFamilyMember/AddFamilyMemberModal.jsx";
import { decryptData } from "@src/utils/CommonUtils";
import { NavLink, useNavigate } from "react-router-dom";
import DeleteConfirmationModal from "@src/components/common/DeleteConfirmationModal/DeleteConfirmationModal";
import { previewFileFromS3 } from "@src/services/CommonServices";
import {
  DELETE_POPUP_CONSTANT,
  AUTH_CONSTANT,
  PROMOTER_MANAGEMENT,
  TABLE_CONSTANTS,
} from "@src/constants/ui-constants";
import { toast } from "react-toastify";
import { useMediaQuery } from "react-responsive";
import ApprovalNotificationModal from "@src/components/common/ApprovalNotificationModal/ApprovalNotificationModal";
const AddFamilyMember = (onClose) => {
  const [familyMembers, setFamilyMembers] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const navigate = useNavigate();
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteUserDetails, setDeleteUserDetails] = useState();
  const [isApprovalModalOpen, setIsApprovalModalOpen] = useState(false);
  const [isFamilyMemberUpdateRequest, setIsFamilyMemberUpdateRequest] =
    useState();
  const [isLoading, setIsLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const observer = useRef();
  const tableContainerRef = useRef(null);
  const isMobile = useMediaQuery({ query: "(max-width: 768px)" });


  const handleDeleteAccountClick = (deleteUserId) => {
    setIsDeleteModalOpen(true);
    setDeleteUserDetails(deleteUserId);
  };

  const lastMemberRef = useCallback(
    (node) => {
      if (isLoading || !hasMore) return;
      if (observer.current) observer.current.disconnect();

      observer.current = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting && hasMore && !isLoading) {
            setCurrentPage((prevPage) => prevPage + 1);
          }
        },
        { root: tableContainerRef.current, threshold: 1.0 }
      );

      if (node) observer.current.observe(node);
    },
    [isLoading, hasMore]
  );

  useEffect(() => {
    fetchFamilyMembers();
  }, [currentPage]);


  const fetchFamilyMembers = async () => {

    if (isLoading) return;

    setIsLoading(true);
    try {
      const userDetails = JSON.parse(
        localStorage.getItem(AUTH_CONSTANT?.USER_DETAILS)
      );
      const mobileNumber = userDetails?.mobileNumber;

      if (!mobileNumber) {
        console.error("Mobile number not found in localStorage");
        return;
      }

      const data = await getAllUsers(
        currentPage,
        10,
        "",
        AUTH_CONSTANT.FAMILY_MEMBER,
        mobileNumber,
        ""
      );

      const fetchedMembers = data?.response?.content || [];
      const totalPages = data?.response?.page?.totalPages || 0;

      const decryptedMembers = fetchedMembers
        .filter(
          (member) => member.activationStatus !== AUTH_CONSTANT.DELETE_REQUESTED
        )
        .map((member) => ({
          ...member,
          aadharNumber: member.aadharNumber
            ? decryptData(member.aadharNumber)
            : "N/A",
          panNumber: member.panNumber ? decryptData(member.panNumber) : "N/A",
        }));

      setFamilyMembers((prevMembers) =>
        currentPage === 0 ? decryptedMembers : [...prevMembers, ...decryptedMembers]
      );

      setTotalPages(totalPages);
      setHasMore(currentPage < totalPages - 1);
    } catch (error) {
      console.error("Error fetching family members:", error);
    } finally {
      setIsLoading(false);
    }
  };
  const handleAddMember = async (newMember, memberId) => {
    try {
      const userDetails = JSON.parse(
        localStorage.getItem(AUTH_CONSTANT?.USER_DETAILS)
      );
      const mobileNumber = userDetails?.mobileNumber;
      if (!mobileNumber) {
        console.error("Mobile number not found in localStorage");
        return;
      }
      const validFields = [
        "fullName",
        "relationship",
        "aadharNumber",
        "panNumber",
        "dateOfBirth",
        "remarks",
      ];
      const requestPayload = Object.fromEntries(
        Object.entries({
          fullName: newMember.fullName?.trim(),
          relationship: newMember.relationship,
          aadharNumber: newMember.aadharNumber?.trim(),
          panNumber: newMember.panNumber?.trim(),
          dateOfBirth: newMember.dateOfBirth,
          remarks: newMember.remarks?.trim(),
        }).filter(
          ([key, value]) =>
            validFields.includes(key) &&
            value !== undefined &&
            value !== null &&
            value !== ""
        )
      );
      if (
        memberId &&
        Object.keys(requestPayload).length === 0 &&
        !newMember.aadhaarcard &&
        !newMember.pancard &&
        !newMember.profile &&
        !newMember.noIncomeCertificate
      ) {
        toast.info("No changes Found");
        return;
      }
      const formData = new FormData();
      const payloadBlob = new Blob([JSON.stringify(requestPayload)], {
        type: "application/json",
      });
      if (memberId) {
        formData.append("familyMemberUpdateRequest", payloadBlob);
      } else {
        formData.append("familyMemberRequest", payloadBlob);
      }
      if (newMember.aadhaarcard)
        formData.append("aadharCard", newMember.aadhaarcard);
      if (newMember.pancard) formData.append("panCard", newMember.pancard);
      if (newMember.profile) formData.append("profile", newMember.profile);
      if (newMember.noIncomeCertificate) formData.append("noIncomeCertificate", newMember.noIncomeCertificate);

      if (memberId) {
        await updateFamilyMember(memberId, formData);
        setIsFamilyMemberUpdateRequest(true);
      } else {
        await addFamilyMember(mobileNumber, formData);
      }
      setIsApprovalModalOpen(true);
      setIsModalOpen(false);
      setEditingMember(null);
      fetchFamilyMembers();
    } catch (error) {
      console.error("❌ Error adding/updating family member:", error);
      const errorMessage = error.response?.data?.response;

      if (Array.isArray(errorMessage)) {
        toast.error(errorMessage.join(", "));
      } else if (typeof errorMessage === "string") {
        toast.error(errorMessage);
      } else {
        toast.error("Something went wrong");
      }
    }
  };
  const handleRemoveMember = async (familyMemberId, remark) => {
    try {
      const userDetails = JSON.parse(
        localStorage.getItem(AUTH_CONSTANT?.USER_DETAILS)
      );
      const familyMemberUpdateRequest = {
        activationStatus: AUTH_CONSTANT.DELETE_REQUESTED,
        remarks: remark,
      };
      const formData = new FormData();
      formData.append(
        "familyMemberUpdateRequest",
        new Blob([JSON.stringify(familyMemberUpdateRequest)], {
          type: "application/json",
        })
      );
      await updateFamilyMember(familyMemberId, formData);
      toast.success("family member removed successfully");
      fetchFamilyMembers();
      onClose();
      setFamilyMembers((prevMembers) =>
        prevMembers.filter((member) => member.id !== familyMemberId)
      );
    } catch (error) {
      console.error("Error removing family member:", error);
    }
  };
  const handleEdit = (member) => {
    setEditingMember(member);
    setIsModalOpen(true);
  };
  const getFamilySmartCard = async (fileName) => {
    await previewFileFromS3(fileName);
  };
  const isMemberUnderReview = (member) => {
    return [AUTH_CONSTANT.PENDING, PROMOTER_MANAGEMENT.REVIEW].includes(member.activationStatus);
  };
  return (
    <>
      {isMobile ? (
        <div className="family-members-container">
          <div className="ModalHead">
            <h2>Family Members</h2>
            <div className="header-btn">
              <button className="add-btn" onClick={() => setIsModalOpen(true)}>
                Add Member
              </button>
              <button
                className="back-btn"
                onClick={() => navigate("/user/service-providers")}
              >
                Back              </button>
            </div>
          </div>
          <div className="mobile-cards-container" ref={tableContainerRef}>
            {familyMembers.length === 0 ? (
              <div className="no-result-container">
                <h2>{AUTH_CONSTANT.NO_USERS_FOUND}</h2>
              </div>
            ) : (
              familyMembers.map((member, index) => {
                const isLastMember = index === familyMembers.length - 1;
                const isUnderReview = isMemberUnderReview(member);

                return (
                  <div
                  key={member.id || index}
                  className="mobile-card"
                  ref={isLastMember ? lastMemberRef : null}
                >
                  <div
                    className={`card-field ${isUnderReview ? 'disabled-name' : 'clickable-name'}`}
                    onClick={!isUnderReview ? () => getFamilySmartCard(member.smartCard) : undefined}
                    style={{ cursor: isUnderReview ? 'not-allowed' : 'pointer' }}
                  >
                    <span className="card-label">Full Name</span>
                    <NavLink className={`card-value ${isUnderReview ? 'review-text' : ''}`}>
                        {member?.fullName}
                      </NavLink>
                    </div>
                    <div className="card-actions">
                      <button
                        className="edit-btn"
                        onClick={() => handleEdit(member)}
                        disabled={[
                          AUTH_CONSTANT.PENDING,
                          PROMOTER_MANAGEMENT.REVIEW,
                        ].includes(member.activationStatus)}
                        title={
                          [
                            AUTH_CONSTANT.PENDING,
                            PROMOTER_MANAGEMENT.REVIEW,
                          ].includes(member.activationStatus)
                            ? "Action not allowed for pending or in-review members"
                            : ""
                        }
                      >
                        {TABLE_CONSTANTS.EDIT_LABEL}
                      </button>

                      <button
                        className="delete-btn"
                        onClick={() => handleDeleteAccountClick(member.id)}
                        disabled={[
                          AUTH_CONSTANT.PENDING,
                          PROMOTER_MANAGEMENT.REVIEW,
                        ].includes(member.activationStatus)}
                        title={
                          [
                            AUTH_CONSTANT.PENDING,
                            PROMOTER_MANAGEMENT.REVIEW,
                          ].includes(member.activationStatus)
                            ? "Action not allowed for pending or in-review members"
                            : ""
                        }
                      >
                        {TABLE_CONSTANTS.DELETE_LABEL}
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      ) : (
        <div className="family-members-container">
        <div className="ModalHead">
          <h2>Family Members</h2>
          <div className="header-btn">
            <button className="add-btn" onClick={() => setIsModalOpen(true)}>
              Add Member
            </button>
            <button
              className="back-btn"
              onClick={() => navigate("/user/service-providers")}
            >
              Back
            </button>
          </div>
        </div>
      
        <div className="table-container" ref={tableContainerRef}>
          <table className={familyMembers.length === 0 ? "no-data-container" : ""}>
            <thead>
              <tr>
                <th>Full Name</th>
                <th>Relation</th>
                <th>Aadhaar Number</th>
                <th>PAN Number</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {familyMembers.length > 0 ? (
                familyMembers.map((member, index) => {
                  const isUnderReview = [AUTH_CONSTANT.PENDING, PROMOTER_MANAGEMENT.REVIEW].includes(member.activationStatus);
                  
                  return (
                    <tr
                      key={member?.id}
                      ref={index === familyMembers.length - 1 ? lastMemberRef : null}
                    >
                      <td
                        onClick={!isUnderReview ? () => getFamilySmartCard(member?.smartCard) : undefined}
                        className={`first-name ${isUnderReview ? 'disabled-name' : ''}`}
                        style={{ cursor: isUnderReview ? 'default' : 'pointer',color: isUnderReview ?  'inherit' : "#0000cd" }}

                      >
                        <NavLink className={`user-full-name ${isUnderReview ? 'review-text' : ''}`}
                                                style={{ cursor: isUnderReview ? 'default' : 'pointer',color: isUnderReview ?  'inherit' : '#0000cd' }}
>
                          {member?.fullName}
                          
                        </NavLink>
                      </td>
                      <td>{member?.relationship}</td>
                      <td className="masked-data">
                        {member?.aadharNumber ? (
                          <span className="masked-text">
                            <span className="last-digits">
                              {member.aadharNumber}
                            </span>
                          </span>
                        ) : "N/A"}
                      </td>
                      <td className="masked-data">
                        {member?.panNumber ? (
                          <span className="masked-text">
                            <span className="last-digits">
                              {member.panNumber}
                            </span>
                          </span>
                        ) : "N/A"}
                      </td>
                      <td>
                        <button
                          className="edit-btn"
                          onClick={() => handleEdit(member)}
                          disabled={isUnderReview}
                          title={
                            isUnderReview
                              ? "Action not allowed for pending or in-review members"
                              : ""
                          }
                        >
                          {TABLE_CONSTANTS.EDIT_LABEL}
                        </button>
      
                        <button
                          className="delete-btn"
                          onClick={() => handleDeleteAccountClick(member.id)}
                          disabled={isUnderReview}
                          title={
                            isUnderReview
                              ? "Action not allowed for pending or in-review members"
                              : ""
                          }
                        >
                          {TABLE_CONSTANTS.DELETE_LABEL}
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="5">No family members found</td>
                </tr>
              )}
              {isLoading && (
                <tr>
                  <td colSpan="5" className="loading-indicator">Loading more members...</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      )}
      <AddFamilyMemberModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingMember(null);
        }}
        onSubmit={handleAddMember}
        editingMember={editingMember}
      />
      <DeleteConfirmationModal
        show={isDeleteModalOpen}
        handleClose={() => setIsDeleteModalOpen(false)}
        handleDelete={(remark) => handleRemoveMember(deleteUserDetails, remark)}
        popupHeading={DELETE_POPUP_CONSTANT.DELETE_FAMILY_MEMBER_HEADING}
      />
      <div className="approve-popup">
        <ApprovalNotificationModal
          isOpen={isApprovalModalOpen}
          onClose={() => setIsApprovalModalOpen(false)}
          isFamilyMemberUpdateRequest={isFamilyMemberUpdateRequest}
          setIsFamilyMemberUpdateRequest={setIsFamilyMemberUpdateRequest}
        />
      </div>

    </>
  );

};

export default AddFamilyMember;
