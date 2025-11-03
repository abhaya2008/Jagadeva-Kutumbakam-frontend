import api from "@src/services/Api";

const VITE_ADMIN_BASE_URL = import.meta.env.VITE_ADMIN_BASE_URL;
const VITE_API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export const adminSignUp = async (formData) => {
  const url = `${VITE_API_BASE_URL}/register-admin`;
  try {
    const response = await api.post(url, formData);
    return response.data;
  } catch (error) {
    console.error("Error during admin sign-up:", error);
    throw error;
  }
};

export const updateUserApplication = async (
  mobileNumber,
  userMobileNumber,
  status,
  finGrad,
  remarks
) => {
  const url = `${VITE_ADMIN_BASE_URL}/update-user-application?admOrPromMobileNumber=${mobileNumber}&userMobileNumber=${userMobileNumber}&status=${status}&finGrad=${finGrad}&remarks=${remarks}`;
  try {
    const response = await api.patch(url);
    return response.data;
  } catch (error) {
    console.error("error during user application update", error);
    throw error;
  }
};




