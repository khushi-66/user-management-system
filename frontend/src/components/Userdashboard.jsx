


import { useContext, useEffect, useState } from "react";
import UserNavbar from "../pages/UserNavbar";
import Footer from "../pages/Footer";
import { themeContext } from "./ThemeProvider";
import { Outlet, useLocation } from "react-router-dom";
import { useUser } from "./UserProvider";

export default function Userdashboard() {

    // User Context
    const { user } = useUser();

    // Notifications array (for total notification count)
    const {fetchNotifications,notifications, setNotifications} = useUser() ;

    const [profileCompletion, setProfileCompletion] = useState(0);

    const { darkmode } = useContext(themeContext);
    const location = useLocation();


   
    useEffect(() => {

       fetchNotifications();}
       ,[]);
        

      

    // Calculate profile completion
    const calculateProfileCompletion = (profile) => {

        if (!profile) return 0;

        const fields = [
            profile.dob,
            profile.address,
            profile.profileUrl,
            profile.bio,
            profile.profession,
            profile.age,
            
        ];

        const completedFields = fields.filter(
            field =>
                field !== null &&
                field !== undefined &&
                String(field).trim() !== ""
        ).length;

        return Math.round(
            (completedFields / fields.length) * 100
        );
    };


    // Recalculate profile completion
    useEffect(() => {

        const completion = calculateProfileCompletion(
            user?.profile
        );

        setProfileCompletion(completion);

    }, [user?.profile]);


    // Unread notification count from UserContext
    const unreadNotifications = Number(
        user?.unReadNotifications ?? 0
    );

    // Total notifications from localStorage
    const totalNotifications = notifications.length;


    console.log("Dashboard user:", user);
    console.log("Dashboard unread notifications:", unreadNotifications);
    console.log("Total notifications:", totalNotifications);


    // Format last login
    const getLastLogin = (dateTime) => {

        if (!dateTime) {
            return {
                date: "No login history",
                time: ""
            };
        }

        const date = new Date(dateTime);

        if (Number.isNaN(date.getTime())) {
            return {
                date: "Login date unavailable",
                time: ""
            };
        }

        return {
            date: date.toLocaleDateString("en-IN", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric"
            }),

            time: date.toLocaleTimeString("en-IN", {
                hour: "2-digit",
                minute: "2-digit",
                hour12: true
            })
        };
    };


    const lastLogin = getLastLogin(user?.lastLogin);


    return (
        <>
            <div
                className={`${
                    darkmode ? "bg-dark text-white" : ""
                } container-fluid d-flex flex-column min-vh-100`}
            >

                {/* Navbar */}
                <div className="row">
                    <div className="col-12">
                        <UserNavbar />
                    </div>
                </div>


                {location.pathname === "/user" ? (
                    <>

                        {/* AI Profile Summary */}
                        <div className="row">
                        </div>


                        {/* Dashboard Info Cards */}
                        <div className="container-fluid px-3 px-md-4 mt-4">

                            <div className="row row-cols-1 row-cols-md-3 g-3 g-md-4">


                                {/* Profile Completion */}
                                <div className="col">

                                    <div className="card h-100 text-center shadow-sm bg-light bg-opacity-10">

                                        <div className="card-body p-4">

                                            <h5 className="card-title">
                                                <i className="bi bi-person-fill me-2 text-primary"></i>
                                                Profile
                                            </h5>

                                            <div
                                                className="progress mt-4"
                                                style={{ height: "10px" }}
                                                role="progressbar"
                                                aria-valuenow={profileCompletion}
                                                aria-valuemin="0"
                                                aria-valuemax="100"
                                            >

                                                <div
                                                    className="progress-bar progress-bar-striped progress-bar-animated bg-primary"
                                                    style={{
                                                        width: `${profileCompletion}%`
                                                    }}
                                                ></div>

                                            </div>

                                            <p className="card-text mt-3 mb-0">
                                                Profile Completion: {profileCompletion}%
                                            </p>

                                            <p className="small mt-2 mb-0">
                                                {profileCompletion < 100
                                                    ? "Complete your profile!"
                                                    : "Profile complete!"
                                                }
                                            </p>

                                        </div>
                                    </div>
                                </div>


                                {/* Notifications */}
                                <div className="col">

                                    <div className="card h-100 text-center shadow-sm bg-light bg-opacity-10">

                                        <div className="card-body p-4">

                                            <h5 className="card-title">
                                                <i className="bi bi-bell-fill me-2 text-primary"></i>
                                                Notifications
                                            </h5>

                                            <h2 className="text-primary mt-3">
                                                {unreadNotifications}
                                            </h2>

                                            <p className="card-text mb-0">
                                                Unread Notifications
                                            </p>

                                            <p className="small text-secondary mt-2 mb-0">
                                                Total: {totalNotifications} notifications
                                            </p>

                                        </div>
                                    </div>
                                </div>


                                {/* Last Login */}
                                <div className="col">

                                    <div className="card h-100 text-center shadow-sm bg-light bg-opacity-10">

                                        <div className="card-body p-4">

                                            <h5 className="card-title">
                                                <i className="bi bi-clock-fill me-2 text-warning"></i>
                                                Last Login
                                            </h5>

                                            <h6 className="mt-4">
                                                {lastLogin.date}
                                            </h6>

                                            <p className="card-text mt-2 mb-0">
                                                {lastLogin.time
                                                    ? `At ${lastLogin.time}`
                                                    : "No login time available"
                                                }
                                            </p>

                                        </div>
                                    </div>
                                </div>

                            </div>
                        </div>


                        {/* Skills Advice */}
                        <div className="row">
                        </div>

                    </>
                ) : (
                    <Outlet />
                )}


                {/* Footer */}
                <div className="mt-auto">
                    <Footer />
                </div>

            </div>
        </>
    );
}
