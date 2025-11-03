import { AUTH_CONSTANT } from "@src/constants/ui-constants";
import { previewFileFromS3 } from "@src/services/CommonServices";
import CryptoJS from "crypto-js";
const encodedKey = "FGpUBwYaYc0QiuivsFXut9ZaxbaKVpE43yZRnGlfhAg=";
const SECRET_KEY = CryptoJS.enc.Base64.parse(encodedKey);

export const isUserIsAuthenticated = () => {
  let accessToken = localStorage.getItem(AUTH_CONSTANT.ACCESS_TOKEN);
  return !!accessToken;
};

export const decodeBase64Image = (base64String) => {
  return `data:image/jpeg;base64,${base64String}`;
};

export const truncateText = (text, truncateLength) => {
  return text?.length > 15 ? `${text.slice(0, truncateLength)}...` : text;
};

export const getCurrentUserRole = () => {
  return JSON.parse(localStorage.getItem(AUTH_CONSTANT.DECODED_TOKEN))?.role;
};

export const getTimeAgo = (timestamp) => {
  const now = new Date();
  const validTimestamp = timestamp.replace(" IST", "+05:30").replace(" ", "T");
  const updatedDate = new Date(validTimestamp);

  if (isNaN(updatedDate.getTime())) {
    console.error("Invalid date format:", timestamp);
    return "Invalid date";
  }

  const diffInMs = now - updatedDate;
  const diffInSeconds = Math.floor(diffInMs / 1000);
  const diffInMinutes = Math.floor(diffInSeconds / 60);
  const diffInHours = Math.floor(diffInMinutes / 60);
  const diffInDays = Math.floor(diffInHours / 24);

  if (diffInDays > 0) {
    return `${diffInDays} day${diffInDays > 1 ? "s" : ""} ago`;
  } else if (diffInHours > 0) {
    return `${diffInHours} hour${diffInHours > 1 ? "s" : ""} ago`;
  } else if (diffInMinutes > 0) {
    return `${diffInMinutes} minute${diffInMinutes > 1 ? "s" : ""} ago`;
  } else {
    return "Just now";
  }
};

export const getRequiredLabel = (label) => {
  return (
    <>
      <span className="label-required">*</span> {label}
    </>
  );
};

export const toTitleCase = (str) => {
  return str
    .toLowerCase()
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

export const getTruncatedText = (text = "", maxLength = 10) => {
  if (text?.length > maxLength) {
    return text.substring(0, maxLength) + "...";
  }
  return text;
};

export const fetchProfilePhoto = async (photoUrl, isImage, setProfileImage) => {
  try {
    const fileUrl = await previewFileFromS3(photoUrl, isImage);
    setProfileImage(fileUrl);
    localStorage.setItem(AUTH_CONSTANT.CACHED_PROFILE_IMAGE, fileUrl);
    return fileUrl;
  } catch (error) {
    console.error("Error fetching profile photo:", error);
    return error
  }
};

export const decryptData = (encryptedData) => {
  if (!encryptedData) return "";
  try {
    const decrypted = CryptoJS.AES.decrypt(encryptedData, SECRET_KEY, {
      mode: CryptoJS.mode.ECB,
      padding: CryptoJS.pad.Pkcs7,
    });

    return decrypted.toString(CryptoJS.enc.Utf8);
  } catch (error) {
    console.error("Decryption failed:", error);
    return null;
  }
};
