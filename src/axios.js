import axios from "axios";
import { ErrorToast } from "./components/global/Toaster"; // Import your toaster functions
import Cookies from "js-cookie";
import FingerprintJS from "@fingerprintjs/fingerprintjs";

export const baseUrl = "https://api.staging.consultantsrus.co";

// export const baseUrl = "https://155e-45-199-187-86.ngrok-free.app";

let fingerprintPromise = null;

async function getDeviceFingerprint() {
  if (!fingerprintPromise) {
    fingerprintPromise = (async () => {
      try {
        const fp = await FingerprintJS.load();
        const result = await fp?.get();
        return result?.visitorId || "";
      } catch (error) {
        console.error("Failed to get device fingerprint:", error);
        return "";
      }
    })();
  }
  return fingerprintPromise;
}

const instance = axios.create({
  baseURL: baseUrl,
  timeout: 10000, // 10 seconds timeout
});

instance.interceptors.request.use(async (request) => {
  const token = Cookies.get("token");
  if (!navigator.onLine) {
    // No internet connection
    ErrorToast(
      "No internet connection. Please check your network and try again."
    );
    return;
    // return Promise.reject(new Error("No internet connection"));
  }

  const fingerprint = await getDeviceFingerprint();

  // Merge existing headers with token
  request.headers = {
    ...request.headers, // Keep existing headers
    ...(fingerprint && {
      devicemodel: fingerprint,
      deviceuniqueid: fingerprint,
    }),
    Accept: "application/json, text/plain, */*",
    ...(token && !request.headers?.Authorization && { Authorization: `Bearer ${token}` }), // Add Authorization only if token exists and not explicitly set
  };

  return request;
});

instance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.code === "ECONNABORTED") {
      // Slow internet or request timeout
      ErrorToast("Your internet connection is slow. Please try again.");
    }

    if (error?.response?.status === 401) {
      // Unauthorized error: clear auth state and redirect to login
      Cookies.remove("token");
      Cookies.remove("user");
      localStorage.clear();
      sessionStorage.clear();
      ErrorToast("Session expired. Please relogin");
      if (window.location.pathname !== "/auth/login") {
        window.location.replace("/auth/login");
      }
    }

    return Promise.reject(error);
  }
);

export default instance;
