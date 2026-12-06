
import { useCallback,createContext, useContext, useState,useEffect } from "react";
import axiosInstance from "../api/axiosInstance";

export const userContext = createContext();

export default function UserProvider({ children }) {
 console.log("UserProvider is rendering");
    const [user, setUser] = useState(() => {
        const storedUser = localStorage.getItem("user");
        return storedUser ? JSON.parse(storedUser) : null;
    });
    const [aiResponse, setAiResponse] = useState(() => {
    const storedAI = localStorage.getItem("aiResponse");
    return storedAI ? JSON.parse(storedAI) : null;
});
 const [notifications, setNotifications] = useState([]);
    const token = localStorage.getItem("token");

    const updateAIResponse = (data) => {
    setAiResponse(data);

    if (data) {
        localStorage.setItem("aiResponse", JSON.stringify(data));
    } else {
        localStorage.removeItem("aiResponse");
    }
};
    // Update unread notification count
    const updateUnReadNotifications = (count) => {

        setUser((prevUser) => {
            if (!prevUser) return prevUser;

            const updatedUser = {
                ...prevUser,
                unReadNotifications: count
            };

            localStorage.setItem("user", JSON.stringify(updatedUser));

            return updatedUser;
        });
    };

    // Update user data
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

            localStorage.setItem("user", JSON.stringify(updatedUser));

            return updatedUser;
        });
    };

const refreshAIResponse = async () => {
 console.log("Refreshing AI Insights for user:", user.id);
         console.log("Refreshing AI Insights for user:", user.profile.profileId);
        
    if (!user?.profile?.profileId) {
        return null;
    }

    try {
       
        const response = await axiosInstance.get(
            `/get-ai-insights/${user.id}`
        );

        const latestAIResponse = response.data.aiResponse;

        setAiResponse(latestAIResponse);

        localStorage.setItem(
            "aiResponse",
            JSON.stringify(latestAIResponse)
        );

        return latestAIResponse;

    } catch (error) {
        console.error("Refresh AI Insights error:", error);
        throw error;
    }
};

// Fetch latest user object from backend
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
                latestUser.responseMsg || "Unable to fetch latest user"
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

        localStorage.setItem(
            "user",
            JSON.stringify(updatedUser)
        );

        return updatedUser;

    } catch (error) {
        console.error("Refresh user error:", error);
        throw error;
    }
};

const updateEducations = (educations) => {
    setUser((prevUser) => {
        if (!prevUser) return prevUser;

        const updatedUser = {
            ...prevUser,
            educations: educations
        };

        localStorage.setItem(
            "user",
            JSON.stringify(updatedUser)
        );

        return updatedUser;
    });
};
// Fetch latest education records
const fetchEducation = async () => {
    if (!user?.profile?.profileId) return;

    try {
        const response = await axiosInstance.get(
            `/fetch-educations/${user.profile.profileId}`
        );

        if (response.data.status === "success") {
            updateEducations(response.data.educations || []);
          
        }

    } catch (error) {
        console.error("Fetch education error:", error);
    }
};

// Update education list in user state

    // Fetch notifications whenever user changes
    const fetchNotifications = async () => {

        if (!user?.id) {
            setNotifications([]);
            return;
        }

        try {

            const response = await axiosInstance.get(
                `/get-all-notifications/${user.id}`
            );
 
            // Assuming backend returns an array
            setNotifications(response.data.notifications || []);
           updateUnReadNotifications(response.data.unReadNotifications || 0);
        } catch (error) {
            console.error("Notifications fetch error:", error);
        }
    };
    
useEffect(() => {
    if (user?.id) {
        fetchNotifications();
        refreshAIResponse();
    } else {
        setNotifications([]);
    }
}, [user?.id]);
    // Clear user data
    const clearUser = () => {
       setAiResponse(null);
localStorage.removeItem("aiResponse");
        setUser(null);
        localStorage.removeItem("user");
        localStorage.removeItem("token");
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
                 aiResponse,refreshAIResponse,
        setAiResponse,
        updateAIResponse
            }}
        >
            {children}
        </userContext.Provider>
    );
}

export function useUser() {
 console.log("useUser context  ");
    const context = useContext(userContext);

    if (!context) {
        throw new Error("useUser must be used within a UserProvider");
    }

    return context;
}
