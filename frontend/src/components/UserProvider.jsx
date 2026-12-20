

import {
    useCallback,
    createContext,
    useContext,
    useState,
    useEffect
} from "react";

import axiosInstance from "../api/axiosInstance";

export const userContext = createContext();

export default function UserProvider({ children }) {

    console.log("UserProvider is rendering");

    // Load only USER account from current tab
    const [user, setUser] = useState(() => {
        try {
            const storedUser = sessionStorage.getItem("user");
            const parsedUser = storedUser
                ? JSON.parse(storedUser)
                : null;

            return parsedUser?.role === "USER"
                ? parsedUser
                : null;

        } catch (error) {
            console.error("User session storage error:", error);
            return null;
        }
    });

    const [aiResponse, setAiResponse] = useState(() => {
        try {
            const storedAI = sessionStorage.getItem("aiResponse");

            return storedAI
                ? JSON.parse(storedAI)
                : null;

        } catch (error) {
            console.error("AI response storage error:", error);
            return null;
        }
    });

    const [notifications, setNotifications] = useState([]);

    const token = sessionStorage.getItem("token");


    // ===============================
    // UPDATE AI RESPONSE
    // ===============================
    const updateAIResponse = (data) => {

        setAiResponse(data);

        if (data) {
            sessionStorage.setItem(
                "aiResponse",
                JSON.stringify(data)
            );
        } else {
            sessionStorage.removeItem("aiResponse");
        }
    };


    // ===============================
    // UPDATE UNREAD NOTIFICATION COUNT
    // ===============================
    const updateUnReadNotifications = useCallback((count) => {

        setUser((prevUser) => {

            if (!prevUser) return prevUser;

            const updatedUser = {
                ...prevUser,
                unreadNotifications: count,
                unReadNotifications: count
            };

            sessionStorage.setItem(
                "user",
                JSON.stringify(updatedUser)
            );

            return updatedUser;
        });

    }, []);


    // ===============================
    // UPDATE USER DATA
    // ===============================
    const updateUser = (updatedData) => {

        setUser((prevUser) => {

            const updatedUser = prevUser
                ? {
                    ...prevUser,
                    ...updatedData,

                    ...(updatedData.profile && {
                        profile: {
                            ...prevUser.profile,
                            ...updatedData.profile
                        }
                    })
                }
                : updatedData;

            sessionStorage.setItem(
                "user",
                JSON.stringify(updatedUser)
            );

            return updatedUser;
        });
    };


    // ===============================
    // REFRESH AI RESPONSE
    // ===============================
    const refreshAIResponse = async () => {

        if (!user?.profile?.profileId) {
            return null;
        }

        try {

            const response = await axiosInstance.get(
                `/get-ai-insights/${user.id}`
            );

            const latestAIResponse = response.data.aiResponse;
console.log("Latest AI Response:", latestAIResponse);
            setAiResponse(latestAIResponse);

            sessionStorage.setItem(
                "aiResponse",
                JSON.stringify(latestAIResponse)
            );

            return latestAIResponse;

        } catch (error) {

            console.error("Refresh AI Insights error:", error);
            throw error;
        }
    };


    // ===============================
    // REFRESH USER DETAILS
    // ===============================
    const refreshUser = async () => {

        if (!user?.id || !user?.logId) {
            return null;
        }

        try {

            const response = await axiosInstance.get(
                `/get-user/${user.id}/${user.logId}`
            );

            const latestUser = response.data;

            if (latestUser.status !== "success") {
                throw new Error(
                    latestUser.responseMsg ||
                    "Unable to fetch latest user"
                );
            }

            const updatedUser = {

                ...user,

                id: latestUser.userId,
                name: latestUser.username,
                role: latestUser.role,
                email: latestUser.email,
                phone: latestUser.phone,
                status: latestUser.accountStatus,

                emailVerificationStatus:
                    latestUser.emailVerificationStatus,

                passwordChangeRequired:
                    latestUser.passwordChangeRequired ??
                    user.passwordChangeRequired ??
                    false,

                phoneVerificationStatus:
                    latestUser.phoneVerificationStatus,

                unReadNotifications:
                    latestUser.unreadNotifications ?? 0,

                educations:
                    latestUser.userEducations ?? [],

                profile: {
                    ...user.profile,
                    ...(latestUser.userProfile || {})
                }
            };

            setUser(updatedUser);

            sessionStorage.setItem(
                "user",
                JSON.stringify(updatedUser)
            );

            return updatedUser;

        } catch (error) {

            console.error("Refresh user error:", error);
            throw error;
        }
    };


    // ===============================
    // UPDATE EDUCATIONS
    // ===============================
    const updateEducations = (educations) => {

        setUser((prevUser) => {

            if (!prevUser) return prevUser;

            const updatedUser = {
                ...prevUser,
                educations: educations
            };

            sessionStorage.setItem(
                "user",
                JSON.stringify(updatedUser)
            );

            return updatedUser;
        });
    };


    // ===============================
    // FETCH EDUCATION
    // ===============================
    const fetchEducation = async () => {

        if (!user?.profile?.profileId) return;

        try {

            const response = await axiosInstance.get(
                `/fetch-educations/${user.profile.profileId}`
            );

            if (response.data.status === "success") {

                updateEducations(
                    response.data.educations || []
                );
            }

        } catch (error) {

            console.error("Fetch education error:", error);
        }
    };


    // ===============================
    // FETCH USER NOTIFICATIONS
    // ===============================
    const fetchNotifications = async () => {

        if (!user?.id) {
            setNotifications([]);
            return;
        }

        try {

            const response = await axiosInstance.get(
                `/get-all-notifications/${user.id}`
            );
     console.log("Notifications fetch response:", response.data);
            setNotifications(
                response.data.notifications || []
            );

            updateUnReadNotifications(
                response.data.unReadNotifications || 0
            );

        } catch (error) {

            console.error("Notifications fetch error:", error);
        }
    };


    // ===============================
    // FETCH DATA WHEN USER CHANGES
    // ===============================
    useEffect(() => {

        if (user?.id && user?.role === "USER") {

            fetchNotifications();
            refreshAIResponse();

        } else {

            setNotifications([]);
        }

    }, [user?.id]);


    // ===============================
    // CLEAR USER SESSION
    // ===============================
    const clearUser = () => {

        setAiResponse(null);
        setUser(null);
        setNotifications([]);

        sessionStorage.removeItem("aiResponse");
        sessionStorage.removeItem("user");
        sessionStorage.removeItem("token");
    };


    return (

        <userContext.Provider
            value={{

                user,
                setUser,
                clearUser,
                updateUser,

                updateUnReadNotifications,

                token,

                fetchEducation,
                fetchNotifications,
                notifications,

                refreshUser,

                aiResponse,
                refreshAIResponse,
                setAiResponse,
                updateAIResponse

            }}
        >
            {children}
        </userContext.Provider>
    );
}


export function useUser() {

    console.log("useUser context");

    const context = useContext(userContext);

    if (!context) {
        throw new Error(
            "useUser must be used within a UserProvider"
        );
    }

    return context;
}
