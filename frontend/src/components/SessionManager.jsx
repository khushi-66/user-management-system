


import { useContext, useEffect, useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { themeContext } from "./ThemeProvider";
import Modal from "./Modal";
import axios from "axios";
import axiosInstance from "../api/axiosInstance";

export default function SessionManager() {

    const navigate = useNavigate();
    const location = useLocation();
    const { darkmode } = useContext(themeContext);

    const [showModal, setShowModal] = useState(false);

    const expiryHandled = useRef(false);

    // Public routes
    const publicRoutes = [
        "/",
        "/login",
        "/signup",
        "/contact",
        "/about",
        "/features",
        "/terms",
        "/forgot-password",
        "/resend-verification",
        "/resendupdate-verificationmail",
        "/invalid-email",
        "/updateinvalid-email",
        "/verified-email",
        "/alreadyverified-email",
        "/expired-email",
        "/reset-password",
        "/expired-token",
        "/invalid-token"
    ];

    const isPublicRoute = publicRoutes.includes(location.pathname);

    // Reset expiry guard when no session exists
    useEffect(() => {

        if (!sessionStorage.getItem("token")) {
            expiryHandled.current = false;
        }

    }, [location.pathname]);

    // JWT expiry checking
    useEffect(() => {

        if (isPublicRoute) return;

        const checkTokenExpiry = async () => {

            const token = sessionStorage.getItem("token");
            const user = JSON.parse(sessionStorage.getItem("user"));

            if (!token || !user?.logId) return;

            try {

                const payload = JSON.parse(
                    atob(token.split(".")[1])
                );

                const expiryTime = payload.exp * 1000;

                if (Date.now() >= expiryTime) {

                    if (expiryHandled.current) return;

                    expiryHandled.current = true;

                    try {

                        console.log("JWT TOKEN EXPIRED");

                        const resp = await axios.get(
                            `http://localhost:9090/session-expired/${user.logId}`
                        );

                        console.log("Session response:", resp.data.status);

                        if (resp.data.status === "successfull") {
                            setShowModal(true);
                        } else {
                            expiryHandled.current = false;
                        }

                    } catch (error) {

                        console.error("Session expiry error:", error);

                        expiryHandled.current = false;
                    }
                }

            } catch (error) {

                console.error("Invalid JWT token:", error);
            }
        };

        checkTokenExpiry();

        const interval = setInterval(checkTokenExpiry, 30000);

        return () => clearInterval(interval);

    }, [isPublicRoute]);

    // Heartbeat
    useEffect(() => {

        if (isPublicRoute) return;

        const token = sessionStorage.getItem("token");
        const user = JSON.parse(sessionStorage.getItem("user"));

        if (!token || !user?.logId) return;

        const sendHeartbeat = async () => {

            if (document.visibilityState !== "visible") return;

            try {

                const resp = await axiosInstance.post(
                    `/heartbeat/${user.logId}`
                );

                console.log("Heartbeat response:", resp.data.status);

            } catch (error) {

                console.error("Error sending heartbeat:", error);
            }
        };

        sendHeartbeat();

        const interval = setInterval(sendHeartbeat, 60000);

        return () => clearInterval(interval);

    }, [isPublicRoute]);

    // JWT expired event listener
    useEffect(() => {

        if (isPublicRoute) return;

        console.log("SESSION MANAGER ACTIVE");

        const handleSessionExpired = () => {

            console.log("SESSION EXPIRED EVENT RECEIVED");

            expiryHandled.current = true;
            setShowModal(true);
        };

        window.addEventListener("jwt-expired", handleSessionExpired);

        return () => {
            window.removeEventListener("jwt-expired", handleSessionExpired);
        };

    }, [isPublicRoute]);

    // Logout after session expiry
    const handleOk = () => {

        console.log("SESSION EXPIRED - LOGGING OUT");

        sessionStorage.removeItem("token");
        sessionStorage.removeItem("user");
        sessionStorage.removeItem("notifications");
        sessionStorage.removeItem("aiResponse");

        expiryHandled.current = false;

        setShowModal(false);

        navigate("/login", { replace: true });
    };

    return (
        <Modal
            show={showModal}
            onClose={handleOk}
            title="Session Expired"
            message="Your session has expired due to inactivity. You have been automatically logged out for security reasons. Please log in again to continue."
            type="error"
            darkmode={darkmode}
        />
    );
}
