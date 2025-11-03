import api from "@src/services/Api";
const VITE_LOGIN_BASE_URL = import.meta.env.VITE_LOGIN_BASE_URL;
const VITE_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const VITE_USER_BASE_URL = import.meta.env.VITE_USER_BASE_URL;
const VITE_S3_API_BASE_URL = import.meta.env.VITE_S3_API_BASE_URL;
import { toast } from "react-toastify";

export const userSignUp = async (formData) => {
  const url = `${VITE_BASE_URL}/register-user`;
  try {
    const response = await api.post(url, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
        Accept: "application/json",
      },
    });

    return response.data;
  } catch (error) {
    console.error("Error during user sign-up:", error);
    throw error;
  }
};

export const login = async (mobileNumber, password) => {
  const url = VITE_LOGIN_BASE_URL;
  const payload = {
    mobileNumber,
    password,
  };

  try {
    const response = await api.post(url, payload);
    return response.data;
  } catch (error) {
    console.error("Error during login:", error);
    throw error;
  }
};

export const forgotPassword = async (mobileNumber) => {
  const url = `${VITE_BASE_URL}/forgot-password?mobileNumber=${mobileNumber}`;
  try {
    const response = await api.post(url);
    return response.data;
  } catch (error) {
    console.error("Error during forgot password:", error);
    throw error;
  }
};

export const resetPassword = async (password, accessToken, mobileNumber) => {
  const url = `${VITE_BASE_URL}/reset-password?accessToken=${encodeURIComponent(
    accessToken
  )}&mobileNumber=${mobileNumber}`;
  try {
    const response = await api.patch(url, {
      newPassword: password,
    });

    return response.data;
  } catch (error) {
    console.error("Error during password reset:", error);
    throw error;
  }
};

export const changePassword = async (mobileNumber) => {
  const url = `${VITE_BASE_URL}/change-password?mobileNumber=${mobileNumber}`;
  try {
    const response = await api.patch(url, {
      newPassword: password,
    });

    return response.data;
  } catch (error) {
    console.error("Error during password reset:", error);
    throw error;
  }
};

export const getUserDetailsByMobileNumber = async (mobileNumber) => {
  const url = `${VITE_USER_BASE_URL}/get?mobileNumber=${mobileNumber}`;

  try {
    const response = await api.get(url);
    return response.data;
  } catch (error) {
    console.error("Error fetching user details:", error);
    throw error;
  }
};

export const previewFileFromS3 = async (
  fileName,
  isImage = null,
  isMobile = false
) => {
  const url = `${VITE_S3_API_BASE_URL}/v1/docs/download-file?fileName=${fileName}`;

  try {
    const response = await api.get(url, { responseType: "blob" });

    const fileExtension = fileName.split(".").pop().toLowerCase();
    const isFileImage = ["jpg", "jpeg", "png", "jfif"].includes(fileExtension);

    const blob = new Blob([response.data]);
    const fileUrl = URL.createObjectURL(blob);

    if (isMobile) {
      console.log(fileName, "fileNamefileName");
      const a = document.createElement("a");
      a.href = fileUrl;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);

      if (fileName.includes("smart_cards")) {
        toast.success("Smart card downloaded successfully");
      }
      return;
    }

    if (isImage === true && isFileImage) {
      return fileUrl;
    }

    if (isImage === false || (isImage === null && isFileImage)) {
      const htmlContent = `
        <html>
          <head><title>Document Preview</title></head>
          <body style="margin-top:30px; display:flex; justify-content:center; align-items:center; height:90vh;">
            <img src="${fileUrl}" style="max-width:100%; max-height:100%;" />
          </body>
        </html>
      `;

      const htmlBlob = new Blob([htmlContent], { type: "text/html" });
      const newTabUrl = URL.createObjectURL(htmlBlob);
      window.open(newTabUrl, "_blank");
      return;
    }

    const fileBlob = new Blob([response.data], { type: "application/pdf" });
    const pdfUrl = URL.createObjectURL(fileBlob);
    window.open(pdfUrl, "_blank");

    return pdfUrl;
  } catch (error) {
    console.error("Error fetching file:", error);
    throw error;
  }
};

export const sendOtpToEmail = async (email) => {
  const url = `${VITE_BASE_URL}/verify-email?email=${email}`;
  try {
    const response = await api.post(url, { email });
    return response.data;
  } catch (error) {
    console.error("Error sending OTP:", error);
    throw error;
  }
};

export const verifyOtpWithServer = async (email, otp) => {
  const url = `${VITE_BASE_URL}/validate-otp?email=${encodeURIComponent(
    email
  )}&otp=${encodeURIComponent(otp)}`;

  try {
    const response = await api.get(url);
    return response.data;
  } catch (error) {
    console.error("Error verifying OTP:", error);
    throw error;
  }
};

export const exportFile = async (role, status, isWordFile) => {
  const url = `${VITE_S3_API_BASE_URL}/v1/docs/export?role=${role}&status=${status}`;

  try {
    const response = await api.get(url, { responseType: "blob" });
    const fileType = isWordFile
      ? "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
    const fileExtension = isWordFile ? "docx" : "xlsx";

    const file = window.URL.createObjectURL(
      new Blob([response.data], { type: fileType })
    );
    const link = document.createElement("a");
    link.href = file;
    link.setAttribute("download", `${Date.now()}.${fileExtension}`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } catch (error) {
    console.error("Error fetching file:", error);
    throw error;
  }
};

export const getFileByFileName = async (fileName) => {
  const url = `${VITE_S3_API_BASE_URL}/v1/file/get-by-fileName?fileName=${encodeURIComponent(
    fileName
  )}`;

  try {
    const response = await api.get(url);
    return response.data;
  } catch (error) {
    console.error("Error fetching file by fileName:", error);
    throw error;
  }
};

export const downloadS3File = async (filePath) => {
  const url = `${VITE_S3_API_BASE_URL}/v1/docs/download-file?fileName=${filePath}`;

  try {
    const response = await api.get(url);

    const extension = filePath.split(".").pop().toLowerCase();
    const fileType =
      extension === "pdf"
        ? "application/pdf"
        : "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

    const blob = new Blob([response.data], { type: fileType });
    const fileUrl = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = fileUrl;
    link.setAttribute("download", filePath.split("/").pop());
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } catch (error) {
    console.error("Error downloading file from S3:", error);
    throw error;
  }
};
