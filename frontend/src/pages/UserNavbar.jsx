



import { Link, useNavigate } from "react-router-dom";
import { useContext, useState } from "react";

import darkLogo from "../assets/dark-logo.svg";
import lightLogo from "../assets/CareerPiolet.png";

import { themeContext } from "../components/ThemeProvider";
import { ProfilePhoto } from "../components/ProfilePhoto";
import { useUser } from "../components/UserProvider";

import axiosInstance from "../api/axiosInstance";
import Modal from "../components/Modal";

export default function UserNavbar() {

    const { darkmode } = useContext(themeContext);
    const[modaldata,setModalData]=useState({
         type:"success",msg:"",title:"" });
    const [showModal, setShowModal] = useState(false);

    const navigate = useNavigate();

    // User Context
    const { user, clearUser } = useUser();
   const[accountDeleted,setAccountDeleted]=useState(false);
    // Get unread notification count from UserContext
    const unreadCount = Number(user?.unReadNotifications ?? 0);

    const hasUnreadNotifications = unreadCount > 0;

    console.log("User from context:", user);
    console.log("Unread notification count:", unreadCount);
    console.log("Has unread notifications:", hasUnreadNotifications);

  const handleAccountDeletion = () => {
     setAccountDeleted(true);
       setModalData({
            type:"confirm",
            msg:"Are you sure you want to delete your account? This action will deactivate your account and restrict access to all associated services.",
            title:"Confirm Account Deletion"
        });
        setShowModal(true);
       
    }
const handleDeleteConfirm = async () => {
            // Handle account deletion logic here
            navigate("/user/delete-verify-oldpassword", { replace: true });
            setAccountDeleted(false);
            setShowModal(false);
}
        
    // Logout confirmation - Only after confirmation
    const handleOk = async () => {
       
        console.log("Logout confirmed");

        try {

            const resp = await axiosInstance.get(
                `/logout/${user?.logId}`
            );

            if (resp.data.status === "successfull") {

                clearUser();

                sessionStorage.removeItem("notifications");
                sessionStorage.removeItem("aiResponse");
                setModalData({
                    type:"success",
                    msg:"You have been logged out successfully.",
                    title:"Logout successful"
                });

                setShowModal(false);

                navigate("/", { replace: true });

            } else {

                setModalData({
                    type:"error",
                    msg:"Something went wrong. Please try again later.",
                    title:"Logout failed"
                });

                setShowModal(true);
            }

        } catch (error) {

            console.log("Logout error:", error);

            setModalData({
                type:"error",
                msg:error.response?.data?.Message || "Something went wrong. Please try again later.",
                title:"Logout failed"
            });

            setShowModal(true);
        }
    };


    // Logout API is NOT called here
    const handleLogout = () => {

        setModalData({
            type:"confirm",
            msg:"Are you sure you want to log out? You will be securely signed out of your account. Any unsaved changes may be lost.",
            title:"Confirm Logout"
        });

        setShowModal(true);

        console.log("Waiting for logout confirmation...");
    };


    return (
        <>

            {/* Logout Modal */}
            <Modal
                show={showModal}
                onClose={() => setShowModal(false)}
                title={modaldata.title}
                message={modaldata.msg}
                type={modaldata.type}
                darkmode={darkmode}
                onConfirm={modaldata.title === "Confirm Account Deletion" ? handleDeleteConfirm : modaldata.title === "Confirm Logout" ? handleOk : null}
            />


            <nav
                className={`navbar navbar-expand-lg ${
                    darkmode
                        ? "navbar-dark bg-dark"
                        : "navbar-light bg-light"
                } shadow-sm`}
            >

                <div className="container-fluid">

                    {/* LOGO */}
                    <Link to="/user" className="navbar-brand">

                        <img
                            className={
                                darkmode
                                    ? "border border-secondary border-2 rounded-5"
                                    : ""
                            }
                            style={{
                                height: darkmode ? "30px" : "45px"
                            }}
                            src={darkmode ? darkLogo : lightLogo}
                            alt="Logo"
                        />

                    </Link>


                    {/* MOBILE TOGGLER */}
                    <button
                        className="navbar-toggler me-2"
                        type="button"
                        data-bs-toggle="collapse"
                        data-bs-target="#userNavbar"
                        aria-controls="userNavbar"
                        aria-expanded="false"
                        aria-label="Toggle navigation"
                    >

                        <span className="navbar-toggler-icon"></span>

                    </button>


                    {/* MOBILE PROFILE PHOTO */}
                    <div className="d-lg-none">

                        <div className="dropdown">

                            <button
                                className="btn p-0 border-0"
                                type="button"
                                data-bs-toggle="dropdown"
                                aria-expanded="false"
                            >

                                <ProfilePhoto
                                    profileUrl={user?.profile?.profileUrl}
                                    username={user?.name}
                                    size="42px"
                                />

                            </button>


                            <ul
                                className={`dropdown-menu dropdown-menu-end shadow ${
                                    darkmode ? "dropdown-menu-dark" : ""
                                }`}
                            >

                                <li>
                                    <Link
                                        className="dropdown-item"
                                        to="/user/profile"
                                    >
                                        <i className="bi bi-person me-2"></i>
                                        My Profile
                                    </Link>
                                </li>


                                <li>
                                    <Link
                                        className="dropdown-item"
                                        to="/user/verify-old-password"
                                    >
                                        <i className="bi bi-key me-2"></i>
                                        Change Password
                                    </Link>
                                </li>


                                <li>
                                    <hr className="dropdown-divider" />
                                </li>


                                <li>
                                    <button
                                        className="dropdown-item text-danger"
                                        onClick={handleLogout}
                                    >
                                        <i className="bi bi-box-arrow-right me-2"></i>
                                        Logout
                                    </button>
                                </li>


                                <li>
                                    <hr className="dropdown-divider" />
                                </li>


                                <li>
                                    <Link
                                        className="dropdown-item text-danger"
                                        to="/delete-account"
                                    >
                                        <i className="bi bi-trash3 me-2"></i>
                                        Delete Account
                                    </Link>
                                </li>

                            </ul>

                        </div>

                    </div>


                    {/* NAVIGATION */}
                    <div
                        id="userNavbar"
                        className="collapse navbar-collapse"
                    >

                        <ul className="navbar-nav ms-lg-3">

                            {/* Dashboard */}
                            <li className="nav-item">

                                <Link
                                    className={`${
                                        darkmode ? "link-light" : "link-dark"
                                    } mx-2 link-offset-2 link-offset-3-hover link-underline link-underline-opacity-0 link-underline-opacity-75-hover`}
                                    to="/user"
                                >

                                    <i className="bi bi-house-door-fill text-primary me-2"></i>
                                    Dashboard

                                </Link>

                            </li>


                            {/* Notifications */}
                            <li className="nav-item">

                                <Link
                                    className={`${
                                        darkmode ? "link-light" : "link-dark"
                                    } mx-2 link-offset-2 link-offset-3-hover link-underline link-underline-opacity-0 link-underline-opacity-75-hover`}
                                    to="/user/notifications"
                                >

                                    <span
                                        className="position-relative d-inline-block"
                                        style={{ lineHeight: 1 }}
                                    >

                                        <i className="bi bi-bell-fill text-primary fs-5"></i>

                                        {/* Unread notification badge */}
                                        {hasUnreadNotifications && (

                                            <span
                                                className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger"
                                                style={{
                                                    fontSize: "10px",
                                                    minWidth: "18px"
                                                }}
                                            >
                                                {unreadCount > 99
                                                    ? "99+"
                                                    : unreadCount}
                                            </span>

                                        )}

                                    </span>


                                    <span className="ms-2">
                                        Notifications
                                    </span>

                                </Link>

                            </li>


                            {/* Activity */}
                            <li className="nav-item">

                                <Link
                                    className={`${
                                        darkmode ? "link-light" : "link-dark"
                                    } mx-2 link-offset-2 link-offset-3-hover link-underline link-underline-opacity-0 link-underline-opacity-75-hover`}
                                    to="/user/activity"
                                >

                                    <i className="bi bi-clock-history text-primary me-2"></i>
                                    My Activity

                                </Link>

                            </li>

                        </ul>

                    </div>


                    {/* DESKTOP PROFILE */}
                    <div className="d-none d-lg-block ms-3">

                        <div className="dropdown">

                            <button
                                className="btn p-0 border-0 d-flex align-items-center gap-2"
                                type="button"
                                data-bs-toggle="dropdown"
                                aria-expanded="false"
                            >

                                <ProfilePhoto
                                    profileUrl={user?.profile?.profileUrl}
                                    username={user?.name}
                                    size="45px"
                                />


                                <span
                                    className={
                                        darkmode
                                            ? "text-light"
                                            : "text-dark"
                                    }
                                >
                                    {user?.name}
                                </span>


                                <i
                                    className={`bi bi-chevron-down ${
                                        darkmode
                                            ? "text-light"
                                            : "text-dark"
                                    }`}
                                ></i>

                            </button>


                            <ul
                                className={`dropdown-menu dropdown-menu-end shadow ${
                                    darkmode ? "dropdown-menu-dark" : ""
                                }`}
                            >

                                <li>
                                    <Link
                                        className="dropdown-item"
                                        to="/user/profile"
                                    >
                                        <i className="bi bi-person-circle me-2"></i>
                                        My Profile
                                    </Link>
                                </li>


                                <li>
                                    <Link
                                        className="dropdown-item"
                                        to="/user/verify-old-password"
                                    >
                                        <i className="bi bi-key-fill me-2"></i>
                                        Change Password
                                    </Link>
                                </li>


                                <li>
                                    <hr className="dropdown-divider" />
                                </li>


                                <li>
                                    <button
                                        className="dropdown-item text-danger"
                                        onClick={handleLogout}
                                    >
                                        <i className="bi bi-box-arrow-right me-2"></i>
                                        Logout
                                    </button>
                                </li>


                                <li>
                                    <button
                                        className="dropdown-item text-danger"
                                        onClick={handleAccountDeletion}
                                    >
                                        <i className="bi bi-trash3-fill me-2"></i>
                                        Delete Account
                                    </button>
                                </li>

                            </ul>

                        </div>

                    </div>

                </div>

            </nav>

        </>
    );
}
