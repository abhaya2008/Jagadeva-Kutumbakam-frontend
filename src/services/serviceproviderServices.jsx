import api from "@src/services/Api";

const VITE_SERVICE_PROVIDER_BASE_URL = import.meta.env
  .VITE_SERVICE_PROVIDER_BASE_URL;

export const addServiceProvider = async (adminMobileNumber, formData) => {
  const url = `${VITE_SERVICE_PROVIDER_BASE_URL}/add?adminMobileNumber=${adminMobileNumber}`;
  try {
    const response = await api.post(url, formData);
    return response.data;
  } catch (error) {
    console.error("error while registering service provider", error);
    throw error;
  }
};

export const updateServiceProvider = async (
  providerId,
  adminMobileNumber,
  values
) => {
  const url = `${VITE_SERVICE_PROVIDER_BASE_URL}/update?serviceProviderId=${providerId}&adminMobileNumber=${adminMobileNumber}`;
  const payload = values;

  try {
    const response = await api.put(url, payload);
    return response.data;
  } catch (error) {
    console.error("Error while updating service provider:", error);
    throw error;
  }
};

export const updateServiceProviderStatus = async (
  serviceProviderId,
  status,
  remarks
) => {
  const baseUrl = `${VITE_SERVICE_PROVIDER_BASE_URL}/update-service-provider-status`;

  const queryParams = new URLSearchParams({
    serviceProviderId,
    status,
  });

  if (typeof remarks === "string" && remarks.trim()) {
    queryParams.append("remarks", remarks.trim());
  }

  const url = `${baseUrl}?${queryParams.toString()}`;

  try {
    const response = await api.patch(url);
    return response.data;
  } catch (error) {
    console.error("error while updating service provider status", error);
    throw error;
  }
};

export const deleteServiceProvider = async (id, status, remark) => {
  let url = `${VITE_SERVICE_PROVIDER_BASE_URL}/delete?serviceProviderId=${id}`;
  if (status) {
    url += `&status=${encodeURIComponent(status)}`;
  }
  if (remark) {
    url += `&remarks=${encodeURIComponent(remark)}`;
  }
  try {
    const response = await api.delete(url);
    return response.data;
  } catch (error) {
    console.error("Error while deleting service provider", error);
    throw error;
  }
};

export const addService = async (mobileNumber, formData) => {
  const url = `${VITE_SERVICE_PROVIDER_BASE_URL}/add-service?mobileNumber=${mobileNumber}`;
  try {
    const response = await api.put(url, formData, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error("error while adding service to a service provider", error);
    throw error;
  }
};

export const deleteService = async (mobileNumber, remark) => {
  const url = `${VITE_SERVICE_PROVIDER_BASE_URL}/remove-service?mobileNumber=${mobileNumber}&remark=${remark}`;
  try {
    const response = await api.delete(url, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error("error while deleting service of a service provider", error);
    throw error;
  }
};
