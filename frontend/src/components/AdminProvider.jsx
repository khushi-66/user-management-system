

import {
    createContext,
    useContext,
    useState,
    useEffect,
    useCallback
} from "react";

import axiosInstance from "../api/axiosInstance";

export const adminContext = createContext();

export default function AdminProvider({ children }) {

    const [admin, setAdmin] = useState(() => {
        try {
            const storedAdmin = localStorage.getItem("user");
            const parsedAdmin = storedAdmin
                ? JSON.parse(storedAdmin)
                : null;

            return parsedAdmin?.role === "ADMIN"
                ? parsedAdmin
                : null;

        } catch (error) {
            console.error("Admin localStorage error:", error);
            return null;
        }
    });

    const [notifications, setNotifications] = useState([]);

    const token = localStorage.getItem("token");

const updateUnReadNotifications = useCallback((count) => {

        setAdmin((prevAdmin) => {

            if (!prevAdmin) return prevAdmin;

            return {
                ...prevAdmin,
                unreadNotifications: count
            };

        });

    }, []);
const refreshNotifications = useCallback(async () => {

    if (!admin?.adminId || admin?.role !== "ADMIN") {
        setNotifications([]);
        return null;
    }

    try {

        const response = await axiosInstance.get(
            `/get-all-notifications/${admin.adminId}`
        );

        const latestNotifications =
            response.data.notifications || [];

        const unreadCount =
            response.data.unreadNotifications ??
            response.data.unReadNotifications ??
            0;

        setNotifications(latestNotifications);

        updateUnReadNotifications(unreadCount);

        return latestNotifications;

    } catch (error) {

        console.error(
            "Admin notification refresh error:",
            error
        );

        return null;

    }

}, [admin?.adminId, admin?.role, updateUnReadNotifications]);

    // Keep admin state and localStorage synchronized
    useEffect(() => {

        if (admin?.role === "ADMIN") {
            localStorage.setItem("user", JSON.stringify(admin));
        }

    }, [admin]);

    // Update admin details
    const updateAdmin = useCallback((updatedData) => {

        setAdmin((prevAdmin) => {

            const updatedAdmin = prevAdmin
                ? {
                    ...prevAdmin,
                    ...updatedData,

                    userProfile: {
                        ...(prevAdmin.userProfile || {}),
                        ...(updatedData.userProfile || {})
                    }
                }
                : updatedData;

            return updatedAdmin;

        });

    }, []);

    // Update unread notification count
    

    // Update education list
    const updateEducations = useCallback((educations) => {

        setAdmin((prevAdmin) => {

            if (!prevAdmin) return prevAdmin;

            return {
                ...prevAdmin,
                userEducations: educations
            };

        });

    }, []);

    // Fetch admin education
    const fetchEducation = useCallback(async () => {

        const profileId = admin?.userProfile?.profileId;

        if (!profileId) return;

        try {

            const response = await axiosInstance.get(
                `/fetch-educations/${profileId}`
            );

            if (response.data.status === "success") {

                updateEducations(
                    response.data.educations || []
                );

            }

        } catch (error) {

            console.error(
                "Admin education fetch error:",
                error
            );

        }

    }, [admin?.userProfile?.profileId, updateEducations]);

    // Fetch admin notifications
    const fetchNotifications = useCallback(async () => {

        const adminId = admin?.adminId;

        if (!adminId) {
            setNotifications([]);
            return;
        }

        try {

            const response = await axiosInstance.get(
                `/get-all-notifications/${adminId}`
            );

            setNotifications(
                response.data.notifications || []
            );

            updateUnReadNotifications(
                response.data.unreadNotifications ??
                response.data.unReadNotifications ??
                0
            );

        } catch (error) {

            console.error(
                "Admin notifications fetch error:",
                error
            );

        }

    }, [admin?.adminId, updateUnReadNotifications]);

    // Refresh admin details from backend
    const refreshAdmin = useCallback(async () => {

        if (!admin?.adminId || !admin?.logId) {
            return null;
        }

        try {

            const response = await axiosInstance.get(
                `/get-user/${admin.adminId}/${admin.logId}`
            );

            const latestAdmin = response.data;

            if (latestAdmin.status !== "success") {

                throw new Error(
                    latestAdmin.responseMsg ||
                    "Unable to fetch latest admin"
                );

            }

            const updatedAdmin = {

                ...admin,

                adminId:
                    latestAdmin.adminId ??
                    latestAdmin.userId ??
                    admin.adminId,

                username:
                    latestAdmin.username ?? admin.username,

                role:
                    latestAdmin.role ?? admin.role,

                email:
                    latestAdmin.email ?? admin.email,

                phone:
                    latestAdmin.phone ?? admin.phone,

                accountStatus:
                    latestAdmin.accountStatus ?? admin.accountStatus,

                emailVerificationStatus:
                    latestAdmin.emailVerificationStatus ??
                    admin.emailVerificationStatus,

                phoneVerificationStatus:
                    latestAdmin.phoneVerificationStatus ??
                    admin.phoneVerificationStatus,

                lastLogin:
                    latestAdmin.lastLogin ?? admin.lastLogin,

                loginTime:
                    latestAdmin.loginTime ?? admin.loginTime,

                unreadNotifications:
                    latestAdmin.unreadNotifications ??
                    admin.unreadNotifications,

                profilePercentage:
                    latestAdmin.profilePercentage ??
                    admin.profilePercentage,

                userEducations:
                    latestAdmin.userEducations ??
                    admin.userEducations,

                userProfile: {
                    ...(admin.userProfile || {}),
                    ...(latestAdmin.userProfile || {})
                }

            };

            setAdmin(updatedAdmin);

            return updatedAdmin;

        } catch (error) {

            console.error(
                "Refresh admin error:",
                error
            );

            throw error;

        }

    }, [admin]);

    // Fetch notifications whenever admin logs in
    useEffect(() => {

        if (admin?.role === "ADMIN" && admin?.adminId) {

            fetchNotifications();

        } else {

            setNotifications([]);

        }

    }, [admin?.role, admin?.adminId, fetchNotifications]);
 

// Refresh only dashboard statistics
const refreshStatistics = useCallback(async () => {

    if (admin?.role !== "ADMIN") {
        return null;
    }

    try {

        const response = await axiosInstance.get(
            "/admin-dashboard-statistics"
        );

        const statistics = response.data;

        setAdmin((prevAdmin) => {

            if (!prevAdmin || prevAdmin.role !== "ADMIN") {
                return prevAdmin;
            }

            return {
                ...prevAdmin,

                totalUsers: statistics.totalUsers ?? 0,
                loggedInUsers: statistics.loggedInUsers ?? 0,
                activeUsers: statistics.activeUsers ?? 0,
                inActiveUsers: statistics.inActiveUsers ?? 0,
                blockedUsers: statistics.blockedUsers ?? 0,
                deletedUsers: statistics.deletedUsers ?? 0

            };

        });

        return statistics;

    } catch (error) {

        console.error(
            "Dashboard statistics refresh error:",
            error
        );

        return null;

    }

}, [admin?.role, setAdmin]);



    // Clear admin data
    const clearAdmin = useCallback(() => {

        setAdmin(null);
        setNotifications([]);

        localStorage.removeItem("user");
        localStorage.removeItem("token");

    }, []);

    return (

        <adminContext.Provider
            value={{

                admin,
                setAdmin,
                updateAdmin,
                clearAdmin,

                token,
                notifications,
                setNotifications,
                fetchNotifications,
                updateUnReadNotifications,
               refreshNotifications,
                fetchEducation,
                updateEducations,
                 refreshStatistics,
                refreshAdmin

            }}
        >

            {children}

        </adminContext.Provider>

    );

}

export function useAdmin() {

    const context = useContext(adminContext);

    if (!context) {

        throw new Error(
            "useAdmin must be used within an AdminProvider"
        );

    }

    return context;

}
