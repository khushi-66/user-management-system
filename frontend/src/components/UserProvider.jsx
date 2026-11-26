
import { useCallback,createContext, useContext, useState,useEffect } from "react";
import axiosInstance from "../api/axiosInstance";

export const userContext = createContext();

export default function UserProvider({ children }) {
 console.log("UserProvider is rendering");
    const [user, setUser] = useState(() => {
        const storedUser = localStorage.getItem("user");
        return storedUser ? JSON.parse(storedUser) : null;
    });
 const [notifications, setNotifications] = useState([]);
    const token = localStorage.getItem("token");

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

console.log("UserProvider notifications state:", notifications);

    // Fetch notifications whenever user changes
    const fetchNotifications = async () => {
console.log("Fetching notifications for user called ");
        if (!user?.id) {
            setNotifications([]);
            return;
        }

        try {

            const response = await axiosInstance.get(
                `/get-all-notifications/${user.id}`
            );
 console.log("Fetched notifications:", response.data.notifications);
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
    } else {
        setNotifications([]);
    }
}, [user?.id]);
    // Clear user data
    const clearUser = () => {
       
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
                fetchNotifications,
                notifications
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
