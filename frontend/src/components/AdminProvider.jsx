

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
            const storedAdmin = sessionStorage.getItem("user");
            const parsedAdmin = storedAdmin
                ? JSON.parse(storedAdmin)
                : null;

            return parsedAdmin?.role === "ADMIN"
                ? parsedAdmin
                : null;

        } catch (error) {
            console.error("Admin session storage error:", error);
            return null;
        }
    });

    const [notifications, setNotifications] = useState([]);

    const token = sessionStorage.getItem("token");


    // Update unread admin notifications count
    const updateUnReadNotifications = useCallback((count) => {

        setAdmin(prevAdmin => {

            if (!prevAdmin) return prevAdmin;

            return {
                ...prevAdmin,
                unreadNotifications: count
            };
        });

    }, []);


    // Update unread contact messages count
    const updateUnReadContactMessages = useCallback((count) => {

        setAdmin(prevAdmin => {

            if (!prevAdmin) return prevAdmin;

            return {
                ...prevAdmin,
                unReadContactMessageCount: count
            };
        });

    }, []);


    // Update admin details
    const updateAdmin = useCallback((updatedData) => {

        setAdmin(prevAdmin => {

            const updatedAdmin = prevAdmin
                ? {
                    ...prevAdmin,
                    ...updatedData,

                    ...(updatedData.profile && {
                        profile: {
                            ...(prevAdmin.profile || {}),
                            ...updatedData.profile
                        }
                    })
                }
                : updatedData;

            return updatedAdmin;
        });

    }, []);


    // Update admin education
    const updateEducations = useCallback((educations) => {

        setAdmin(prevAdmin => {

            if (!prevAdmin) return prevAdmin;

            return {
                ...prevAdmin,
                educations: educations
            };
        });

    }, []);


    // Fetch admin education
    const fetchEducation = useCallback(async () => {

        const profileId = admin?.profile?.profileId;

        if (!profileId) return;

        try {

            const response = await axiosInstance.get(
                `/fetch-educations/${profileId}`
            );

            if (response.data.status === "success") {
                updateEducations(response.data.educations || []);
            }

        } catch (error) {

            console.error("Admin education fetch error:", error);
        }

    }, [admin?.profile?.profileId, updateEducations]);


    // Fetch admin notifications
    const fetchNotifications = useCallback(async () => {

        const adminId = admin?.id ?? admin?.adminId ?? admin?.userId;

        if (!adminId || admin?.role !== "ADMIN") {
            setNotifications([]);
            return null;
        }

        try {

            const response = await axiosInstance.get(
                `/get-all-notifications/${adminId}`
            );

            const latestNotifications =
                response.data.notifications || [];

            const unreadCount =
                response.data.unReadNotifications ??
                response.data.unreadNotifications ??
                0;

            setNotifications(latestNotifications);
            updateUnReadNotifications(unreadCount);

            return latestNotifications;

        } catch (error) {

            console.error("Admin notification fetch error:", error);
            return null;
        }

    }, [
        admin?.id,
        admin?.adminId,
        admin?.userId,
        admin?.role,
        updateUnReadNotifications
    ]);


    const refreshNotifications = fetchNotifications;


    // Fetch unread contact messages count
    const fetchUnreadContactMessages = useCallback(async () => {

        if (admin?.role !== "ADMIN") return null;

        try {

            const response = await axiosInstance.get(
                "/fetch-unread-contact-messages"
            );

            const unreadMessages = response.data.unReadMessages;

            const count = Array.isArray(unreadMessages)
                ? unreadMessages.length
                : Number(unreadMessages) || 0;

            updateUnReadContactMessages(count);

            return count;

        } catch (error) {

            console.error("Unread contact messages fetch error:", error);
            return null;
        }

    }, [admin?.role, updateUnReadContactMessages]);


    // Refresh admin details
    const refreshAdmin = useCallback(async () => {

        if (!admin?.id || !admin?.logId) return null;

        try {

            const response = await axiosInstance.get(
                `/get-user/${admin.id}/${admin.logId}`
            );

            const latestAdmin = response.data;

            if (latestAdmin.status !== "success") {
                throw new Error(
                    latestAdmin.responseMsg || "Unable to fetch latest admin."
                );
            }

            const latestProfile =
                latestAdmin.userProfile || latestAdmin.profile || {};

            const updatedAdmin = {

                ...admin,

                id: latestAdmin.adminId ??
                    latestAdmin.userId ??
                    latestAdmin.id ??
                    admin.id,

                name: latestAdmin.username ??
                    latestAdmin.name ??
                    admin.name,

                role: latestAdmin.role ?? admin.role,

                email: latestAdmin.email ?? admin.email,

                phone: latestAdmin.phone ?? admin.phone,

                status: latestAdmin.accountStatus ??
                    latestAdmin.status ??
                    admin.status,

                emailVerificationStatus:
                    latestAdmin.emailVerificationStatus ??
                    admin.emailVerificationStatus,

                phoneVerificationStatus:
                    latestAdmin.phoneVerificationStatus ??
                    admin.phoneVerificationStatus,

                passwordChangeRequired:
                    latestAdmin.passwordChangeRequired ??
                    admin.passwordChangeRequired ??
                    false,

                lastLogin: latestAdmin.lastLogin ?? admin.lastLogin,

                loginTime: latestAdmin.loginTime ?? admin.loginTime,

                logId: latestAdmin.logId ?? admin.logId,

                unreadNotifications:
                    latestAdmin.unreadNotifications ??
                    latestAdmin.unReadNotifications ??
                    admin.unreadNotifications ??
                    0,

                unReadContactMessageCount:
                    latestAdmin.unReadContactMessageCount ??
                    admin.unReadContactMessageCount ??
                    0,

                educations:
                    latestAdmin.userEducations ??
                    latestAdmin.educations ??
                    admin.educations ??
                    [],

                profile: {
                    ...(admin.profile || {}),
                    ...latestProfile
                },

                totalUsers: latestAdmin.totalUsers ?? admin.totalUsers,

                loggedInUsers: latestAdmin.loggedInUsers ?? admin.loggedInUsers,

                activeUsers: latestAdmin.activeUsers ?? admin.activeUsers,

                inActiveUsers: latestAdmin.inActiveUsers ?? admin.inActiveUsers,

                blockedUsers: latestAdmin.blockedUsers ?? admin.blockedUsers,

                deletedUsers: latestAdmin.deletedUsers ?? admin.deletedUsers,

                profilePercentage:
                    latestAdmin.profilePercentage ??
                    admin.profilePercentage
            };

            setAdmin(updatedAdmin);

            return updatedAdmin;

        } catch (error) {

            console.error("Refresh admin error:", error);
            throw error;
        }

    }, [admin]);


    // Refresh dashboard statistics
    const refreshStatistics = useCallback(async () => {

        if (admin?.role !== "ADMIN") return null;

        try {

            const response = await axiosInstance.get(
                "/admin-dashboard-statistics"
            );

            const statistics = response.data;

            setAdmin(prevAdmin => {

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

            console.error("Dashboard statistics refresh error:", error);
            return null;
        }

    }, [admin?.role]);


    // Save admin changes in current tab sessionStorage
    useEffect(() => {

        if (admin?.role === "ADMIN") {
            sessionStorage.setItem("user", JSON.stringify(admin));
        }

    }, [admin]);


    // Fetch notifications after admin login
    useEffect(() => {

        if (admin?.role === "ADMIN" && admin?.id) {
            fetchNotifications();
        } else {
            setNotifications([]);
        }

    }, [admin?.role, admin?.id, fetchNotifications]);


    // Fetch unread contact messages after admin login
    useEffect(() => {

        if (admin?.role !== "ADMIN") return;

        fetchUnreadContactMessages();

        const interval = setInterval(() => {
            fetchUnreadContactMessages();
        }, 15000);

        return () => clearInterval(interval);

    }, [admin?.role, fetchUnreadContactMessages]);


    // Clear admin session
    const clearAdmin = useCallback(() => {

        setAdmin(null);
        setNotifications([]);

        sessionStorage.removeItem("user");
        sessionStorage.removeItem("token");

    }, []);


    return (
        <adminContext.Provider value={{

            admin,
            setAdmin,

            updateAdmin,
            clearAdmin,

            token,

            notifications,
            setNotifications,

            fetchNotifications,
            refreshNotifications,

            updateUnReadNotifications,
            updateUnReadContactMessages,
            fetchUnreadContactMessages,

            fetchEducation,
            updateEducations,

            refreshStatistics,
            refreshAdmin

        }}>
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
