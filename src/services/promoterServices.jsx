import api from "@src/services/Api";

const VITE_PROMOTER_BASE_URL = import.meta.env.VITE_PROMOTER_BASE_URL;
const VITE_USER_BASE_URL = import.meta.env.VITE_USER_BASE_URL;

export const updateAdminStatus = async (
  promoterMobileNumber,
  adminMobileNumber,
  activationStatus,
  remarks
) => {
  const url = `${VITE_PROMOTER_BASE_URL}/update-admin-status?promoterMobileNumber=${promoterMobileNumber}&adminMobileNumber=${adminMobileNumber}&activationStatus=${activationStatus}&remarks=${remarks}`;
  try {
    const response = await api.patch(url);
    return response.data;
  } catch (error) {
    console.log("error updating admin status", error);
    throw error;
  }
};

export const getAllAdmins = async (pageNo, pageSize) => {
  const url = `${VITE_USER_BASE_URL}/get-users?pageNo=${pageNo}&pageSize=${pageSize}`;
  try {
    const response = await api.get(url);
    return response.data;
  } catch (error) {
    console.log("error getting all admins", error);
    throw error;
  }
};

export const getAdmin = async (mobileNumber) => {
  const url = `${VITE_USER_BASE_URL}/admin?mobileNumber=${mobileNumber}`;
  try {
    const response = await api.get(url);
    return response.data;
  } catch (error) {
    console.log("error getting a admin", error);
    throw error;
  }
};



export const updateServiceProvider = async (providerMobileNumber, status) => {
  const url = `${VITE_PROMOTER_BASE_URL}/update-service-provider-status?providerMobileNumber=${providerMobileNumber}&status=${status}`;
  try {
    const response = await api.patch(url);
    return response.data;
  } catch (error) {
    console.log("error while updating service provider", error);
    throw error;
  }
};
