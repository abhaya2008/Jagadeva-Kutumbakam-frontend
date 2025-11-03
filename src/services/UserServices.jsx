import api from "@src/services/Api";
import { toast } from "react-toastify";

const VITE_USER_BASE_URL = import.meta.env.VITE_USER_BASE_URL;

export const updateUser = async (mobileNumber, formData) => {
  const url = `${VITE_USER_BASE_URL}/update?mobileNumber=${mobileNumber}`;
  try {
    const response = await api.put(url, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
        Accept: "application/json",
      },
    });

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(`Unexpected response: ${response.status}`);
    }
  } catch (error) {
    console.error(
      "Error updating user:",
      error.response?.data || error.message
    );
    toast.error(error.response?.data?.response);
    throw error;
  }
};

export const addFamilyMember = async (mobileNumber, formData) => {
  const url = `${VITE_USER_BASE_URL}/add-family-member?mobileNumber=${mobileNumber}`;

  try {
    const response = await api.post(url, formData, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
        "Content-Type": "multipart/form-data",
        Accept: "application/json",
      },
    });

    return response.data;
  } catch (error) {
    console.log("Error while adding family member:", error);
    throw error;
  }
};
export const updateFamilyMember = async (familyMemberId, formData) => {
  const url = `${VITE_USER_BASE_URL}/update-family-member?familyMemberId=${familyMemberId}`;

  try {
    const response = await api.put(url, formData, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
        Accept: "application/json",
        "Content-Type": "multipart/form-data",
      },
    });

    return response.data;
  } catch (error) {
    console.log("Error while updating family member:", error);
    throw error;
  }
};


export const getAllFamilyMembers = async (mobileNumber) => {
  const url = `${VITE_USER_BASE_URL}/get-family-members?mobileNumber=${mobileNumber}`;
  try {
    const response = await api.get(url, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error getting family members", error);
    throw error;
  }
};

export const removeFamilyMembers = async (
  mobileNumber,
  familyMemberId,
  remark
) => {
  const url = `${VITE_USER_BASE_URL}/remove-family-member?mobileNumber=${mobileNumber}&familyMemberId=${familyMemberId}&remark=${remark}`;
  try {
    const response = await api.delete(url, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error("error deleting family member", error);
    throw error;
  }
};

export const getServiceProvider = async (mobileNumber) => {
  const url = `${VITE_USER_BASE_URL}/services/get-provider?mobileNumber=${mobileNumber}`;
  try {
    const response = await api.get(url);
    return response.data;
  } catch (error) {
    console.errors("error getting service provider", error);
    throw error;
  }
};

export const getAllUsers = async (
  pageNo,
  pageSize,
  status,
  role,
  mobileNumber,
  query
) => {
  const params = new URLSearchParams();

  params.append("pageNo", pageNo);
  params.append("pageSize", pageSize);
  params.append("sort", "ASC");

  if (status) params.append("status", status);
  if (role) params.append("role", role);
  if (mobileNumber) params.append("mobileNumber", mobileNumber);
  if (query) params.append("query", query);

  const url = `${VITE_USER_BASE_URL}/get-users?${params.toString()}`;

  try {
    const response = await api.get(url);
    return response.data;
  } catch (error) {
    console.error("Error fetching users:", error);
    throw error;
  }
};

export const getAllServiceProvider = async (
  pageNo = 0,
  pageSize = 10,
  mobileNumber = ""
) => {
  const url = `${VITE_USER_BASE_URL}/get-users?pageNo=${pageNo}&pageSize=${pageSize}&mobileNumber=${mobileNumber}&role=SERVICE_PROVIDER&status=APPROVED&sort=DESC`;

  try {
    const response = await api.get(url, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
        Accept: "*/*",
      },
    });
    return response?.data;
  } catch (error) {
    console.error("❌ Error fetching data:", error?.response?.data || error);
    throw error;
  }
};

export const changePassword = async (
  mobileNumber,
  oldPassword,
  newPassword
) => {
  const encodedOldPassword = encodeURIComponent(oldPassword);
  const url = `${VITE_USER_BASE_URL}/change-password?mobileNumber=${mobileNumber}&oldPassword=${encodedOldPassword}`;
  const payload = {
    newPassword,
  };
  try {
    const response = await api.patch(url, payload);
    return response.data;
  } catch (error) {
    console.error("error updating password", error);
    throw error;
  }
};

export const updateUserStatus = async (
  approverMobileNumber,
  userMobileNumber,
  status,
  finGrad,
  remarks
) => {
  const url = `${VITE_USER_BASE_URL}/approve-status?approverMobileNumber=${approverMobileNumber}&userMobileNumber=${userMobileNumber}`;
  const payload = {
    status,
    remarks,
    ...(finGrad && { finGrad }),
  };
  
  try {
    const response = await api.put(url, payload);
    return response.data;
  } catch (error) {
    console.log("error updating status of user", error);
    throw error;
  }
};
export const deleteUser = async (mobileNumber, remark, isFamilyDeleteRequest, familyMemberId,status) => {
  let url = `${VITE_USER_BASE_URL}/delete-user?mobileNumber=${mobileNumber}`;

  if (remark) {
    url += `&remarks=${encodeURIComponent(remark)}`;
  }
  if (status) {
    url += `&status=${encodeURIComponent(status)}`;
  }
  if (isFamilyDeleteRequest && familyMemberId) {
    url += `&familyMemberId=${familyMemberId}`;
  }

  try {
    const response = await api.delete(url);
    return response.data;
  } catch (error) {
    console.log("error deleting user", error);
    throw error;
  }
};

export const addFeedback = async (
  userMobileNumber,
  providerMobileNumber,
  feedbackData
) => {
  const url = `${VITE_USER_BASE_URL}/services/add-feedback?userMobileNumber=${userMobileNumber}&serviceProviderId=${providerMobileNumber}`;
  try {
    const response = await api.post(url, feedbackData);
    return response.data;
  } catch (error) {
    console.error("Error adding feedback:", error);
    throw error;
  }
};

export const  updateUserStatusOnFamilyMemberDetailsEdit = async (
  familyMemberId,
  status,
  remarks
) => {
  const url = `${VITE_USER_BASE_URL}/update-family-member-status?familyMemberId=${familyMemberId}&status=${status}&remarks=${remarks}`;
  
  try {
    const response = await api.put(url);
    return response.data;
  } catch (error) {
    console.error("Error updating family member status", error);
    throw error;
  }
};

export const DeleteFamilyMember = async (mobileNumber, remark, familyMemberId, status) => {
  let url = `${VITE_USER_BASE_URL}/remove-family-member?mobileNumber=${mobileNumber}&familyMemberId=${familyMemberId}`;

  if (remark) {
    url += `&remarks=${encodeURIComponent(remark)}`;
  }

  if (status) {
    url += `&status=${encodeURIComponent(status)}`;
  }

  try {
    const response = await api.delete(url);
    return response.data;
  } catch (error) {
    console.error("Error removing family member:", error);
    throw error;
  }
};


