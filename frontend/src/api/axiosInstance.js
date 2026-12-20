

import axios from "axios";

const axiosInstance = axios.create({
    baseURL: "http://localhost:9090",
    headers: {
        "Content-Type": "application/json"
    }
});

// Prevent multiple session-expired events
let sessionExpiredHandled = false;


// ===============================
// REQUEST INTERCEPTOR
// ===============================
axiosInstance.interceptors.request.use(
    (config) => {

        // Get JWT token from current browser tab
        const token = sessionStorage.getItem("token");
    console.log("Request Interceptor - Token:", token);
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        } else {
            delete config.headers.Authorization;
        }

        // Handle FormData requests (Image/File Upload)
        if (config.data instanceof FormData) {
            config.headers.delete?.("Content-Type");

            if (typeof config.headers.delete !== "function") {
                delete config.headers["Content-Type"];
            }
        }

        return config;
    },

    (error) => {
        return Promise.reject(error);
    }
);


// ===============================
// RESPONSE INTERCEPTOR
// ===============================
axiosInstance.interceptors.response.use(
    (response) => {
        // Successful response
        console.log("API SUCCESS:", {
            url: response.config.url,
            method: response.config.method,
            status: response.status,
            data: response.data
        });

        return response;
    },

    (error) => {

        if (error.response) {

            if (error.response.status === 401) {

                console.log("401 Unauthorized → Session Expired");

                if (!sessionExpiredHandled) {
                    sessionExpiredHandled = true;
                    window.dispatchEvent(new Event("jwt-expired"));
                }
            }

            if (error.response.status === 403) {
                console.error("403 FORBIDDEN: Backend rejected this request.");
            }

        } else {
            console.error("NETWORK ERROR:", error.message);
        }

        return Promise.reject(error);
    }
);


// ===============================
// RESET SESSION EXPIRED STATE
// ===============================
export const resetSessionExpiredState = () => {
    sessionExpiredHandled = false;
};

export default axiosInstance;
