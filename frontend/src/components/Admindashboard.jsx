import '../css/admin.css';
import { useEffect, useState } from "react";
import {
    NavLink,
    Outlet,
    useLocation,
    useNavigate
} from "react-router-dom";

import { useAdmin } from "./AdminProvider";
import { themeContext } from "./ThemeProvider";
import {ProfilePhoto} from "./ProfilePhoto";
import Footer from "../pages/Footer";

import { useContext } from "react";
import Modal from './Modal';
import axiosInstance from '../api/axiosInstance';

export default function AdminDashboard() {
     const {
        admin,
        clearAdmin,
        refreshStatistics
    } = useAdmin();
const[modaldata,setModalData]=useState({
         type:"success",msg:"",title:"" });
    const [showModal, setShowModal] = useState(false);
   const[accountDeleted,setAccountDeleted]=useState(false);
    // Get unread notification count from UserContext
    const unreadCount = Number(admin?.unReadNotifications ?? 0);
 const hasUnreadNotifications = unreadCount > 0;
 console.log("Admin from context:", admin);
    console.log("Unread notification count:", unreadCount);
    console.log("Has unread notifications:", hasUnreadNotifications);
    const { darkmode } = useContext(themeContext);
    const location = useLocation();
    const navigate = useNavigate();
    const isDashboardHome =
        location.pathname === "/admin" ||
        location.pathname === "/admin/";

    const cardTheme = darkmode
        ? "bg-dark text-white border-secondary"
        : "bg-white text-dark";

    const mutedText = darkmode
        ? "text-light"
        : "text-secondary";

    // Refresh dashboard statistics
    useEffect(() => {

        refreshStatistics();

        const interval = setInterval(() => {
            refreshStatistics();
        }, 15000);

        return () => clearInterval(interval);

    }, [refreshStatistics]);

   

    const statistics = [
        {
            title: "Total Users",
            value: admin?.totalUsers ?? 0,
            icon: "bi-people",
            color: "primary"
        },
        {
            title: "Logged In Users",
            value: admin?.loggedInUsers ?? 0,
            icon: "bi-person-check",
            color: "success"
        },
        {
            title: "Active Users",
            value: admin?.activeUsers ?? 0,
            icon: "bi-person-fill-check",
            color: "success"
        },
        {
            title: "Inactive Users",
            value: admin?.inActiveUsers ?? 0,
            icon: "bi-person-dash",
            color: "warning"
        },
        {
            title: "Blocked Users",
            value: admin?.blockedUsers ?? 0,
            icon: "bi-person-lock",
            color: "danger"
        },
        {
            title: "Deleted Users",
            value: admin?.deletedUsers ?? 0,
            icon: "bi-person-x",
            color: "secondary"
        }
    ];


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
            navigate("/admin/delete-verify-oldpassword", { replace: true });
            setAccountDeleted(false);
            setShowModal(false);
}
        
    // Logout confirmation - Only after confirmation
    const handleOk = async () => {
       
        console.log("Logout confirmed");

        try {
 console.log("Attempting to log out admin with logId:", admin?.logId);
            const resp = await axiosInstance.get(
                `/logout/${admin?.logId}`
            );

            if (resp.data.status === "successfull") {

                clearAdmin();

                localStorage.removeItem("notifications");

                setModalData({
                    type:"success",
                    msg:"You have been logged out successfully.",
                    title:"Logout successful"
                });

                setShowModal(false);

                navigate("/login", { replace: true });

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
        <div
            className={`container-fluid min-vh-100 d-flex p-0 ${
                darkmode ? "bg-black text-white" : "bg-light text-dark"
            }`}
        >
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
            

            {/* LEFT SIDEBAR */}
            <aside
                className={`admin-sidebar d-flex flex-column ${
                    darkmode
                        ? "bg-dark border-secondary"
                        : "bg-white border-end"
                }`}
            >

                {/* Brand */}
                <div className="px-4 py-4 border-bottom">
                    <div className="d-flex align-items-center gap-2">
                        <div className="admin-brand-icon">
                            <i className="bi bi-stars"></i>
                        </div>

                        <div>
                            <h5 className="mb-0 fw-bold">
                                CareerPilot
                            </h5>
                            <small className={mutedText}>
                                Admin Console
                            </small>
                        </div>
                    </div>
                </div>

                {/* Navigation */}
                <div className="px-3 py-4 flex-grow-1">

                    <small className={`px-3 fw-semibold ${mutedText}`}>
                        MAIN MENU
                    </small>

                    <nav className="nav flex-column gap-2 mt-3">

                        <NavLink
                            to="/admin"
                            end
                            className="admin-nav-link"
                        >
                            <i className="bi bi-grid-1x2"></i>
                            <span>Dashboard</span>
                        </NavLink>

                        <NavLink
                            to="/admin/users"
                            className="admin-nav-link"
                        >
                            <i className="bi bi-people"></i>
                            <span>Manage Users</span>
                        </NavLink>

                        <NavLink
                            to="/admin/roles"
                            className="admin-nav-link"
                        >
                            <i className="bi bi-shield-lock"></i>
                            <span>Manage Roles</span>
                        </NavLink>

                        <NavLink
                            to="/admin/ai-analytics"
                            className="admin-nav-link"
                        >
                            <i className="bi bi-graph-up-arrow"></i>
                            <span>AI Analytics</span>
                        </NavLink>
                         <NavLink
                            to="/admin/payment-analytics"
                            className="admin-nav-link"
                        >
                            <i className="bi bi-credit-card-2-front"></i>
                            <span>Payment Analytics</span>
                        </NavLink>

                        <NavLink
                            to="/admin/notifications"
                            className="admin-nav-link"
                        >
                            <i className="bi bi-bell"></i>
                            <span>Notifications</span>
                        </NavLink>

                        <NavLink
                            to="/admin/activity"
                            className="admin-nav-link"
                        >
                            <i className="bi bi-clock-history"></i>
                            <span>Activity Logs</span>
                        </NavLink>

                    </nav>

  
                    <div className="mt-4">
                        <small className={`px-3 fw-semibold ${mutedText}`}>
                            ACCOUNT
                        </small>
   <hr className={`my-3 ${darkmode ? "border-secondary" : "border-secondary"}`} />
                        <nav className="nav flex-column mt-3">

                            <button
    type="button"
    className="dropdown-item text-danger fw-semibold"
    onClick={handleAccountDeletion}
>
    <i className="bi bi-trash3 me-2"></i>
    Delete Account
</button>

                        </nav>
                    </div>

                </div>

                {/* Sidebar Footer */}
                <div className="p-3 border-top">
                    <div className="d-flex align-items-center gap-2 px-2">
                        <i className="bi bi-shield-check text-success fs-5"></i>

                        <div>
                            <small className="fw-semibold">
                                Secure Admin Panel
                            </small>
                            <div className={mutedText} style={{ fontSize: "11px" }}>
                                CareerPilot AI
                            </div>
                        </div>
                    </div>
                </div>

            </aside>


            {/* RIGHT CONTENT */}
            <div className="admin-main flex-grow-1 d-flex flex-column">

                {/* TOP HEADER */}
                <header
                    className={`admin-header d-flex align-items-center justify-content-between px-4 ${
                        darkmode
                            ? "bg-dark border-secondary"
                            : "bg-white border-bottom"
                    }`}
                >

                    <div>
                        <h6 className="mb-0 fw-semibold">
                            {isDashboardHome
                                ? "Dashboard Overview"
                                : "Admin Management"}
                        </h6>

                        <small className={mutedText}>
                            Welcome back, {admin?.name || "Admin"}
                        </small>
                    </div>


                    {/* Notification + Profile */}

{/* Notification + Admin Profile */}
<div className="d-flex align-items-center gap-3">

    {/* Notifications */}
    <NavLink
        to="/admin/notifications"
        className={`admin-notification-btn position-relative ${
            darkmode ? "notification-dark" : "notification-light"
        }`}
        title="Notifications"
    >
        <i className="bi bi-bell"></i>

        {admin?.unreadNotifications > 0 && (
            <span className="notification-count">
                {admin.unreadNotifications > 99
                    ? "99+"
                    : admin.unreadNotifications}
            </span>
        )}
    </NavLink>

    {/* Admin Profile */}
    <div className="dropdown">

        <button
            className={`admin-profile-btn dropdown-toggle ${
                darkmode ? "profile-dark" : "profile-light"
            }`}
            data-bs-toggle="dropdown"
            aria-expanded="false"
            title="Admin Account"
        >
            <ProfilePhoto
                profileUrl={admin?.profile?.profileUrl}
                username={admin?.name}
                size={46}
            />

            <div className="admin-profile-info text-start">
                <span className="admin-profile-name">
                    {admin?.name || "Admin"}
                </span>

                <small className="admin-profile-role">
                    Administrator
                </small>
            </div>

            <i className="bi bi-chevron-down profile-chevron"></i>
        </button>

        <ul className="dropdown-menu dropdown-menu-end shadow border-0 mt-3">

            <li>
                <NavLink to="/admin/profile" className="dropdown-item py-2">
                    <i className="bi bi-person me-2"></i>
                    My Profile
                </NavLink>
            </li>

            <li>
                <NavLink to="/admin/verify-old-password" className="dropdown-item py-2">
                    <i className="bi bi-shield-lock me-2"></i>
                    Change Password
                </NavLink>
            </li>

            <li><hr className="dropdown-divider" /></li>

            <li>
                <button
                    className="dropdown-item text-danger py-2"
                    onClick={handleLogout}
                >
                    <i className="bi bi-box-arrow-right me-2"></i>
                    Logout
                </button>
            </li>

        </ul>
    </div>

</div>


                </header>


                {/* MAIN PAGE CONTENT */}
                <main className="flex-grow-1 p-4">

                    {isDashboardHome ? (

                        <>

                            <div className="mb-4">
                                <h4 className="fw-bold mb-1">
                                    Dashboard Overview
                                </h4>

                                <p className={mutedText}>
                                    Monitor users and manage your platform.
                                </p>
                            </div>


                            {/* STATISTICS */}
                            <div className="row g-4">

                                {statistics.map((item, index) => (

                                    <div
                                        className="col-12 col-sm-6 col-xl-4"
                                        key={index}
                                    >
                                        <div
                                            className={`card h-100 shadow-sm ${cardTheme}`}
                                        >
                                            <div className="card-body p-4">

                                                <div className="d-flex justify-content-between align-items-center">

                                                    <div>
                                                        <p className={`${mutedText} mb-2`}>
                                                            {item.title}
                                                        </p>

                                                        <h3 className="fw-bold mb-0">
                                                            {item.value}
                                                        </h3>
                                                    </div>

                                                    <div
                                                        className={`rounded-3 bg-${item.color} bg-opacity-10 text-${item.color} d-flex align-items-center justify-content-center`}
                                                        style={{
                                                            width: "52px",
                                                            height: "52px"
                                                        }}
                                                    >
                                                        <i className={`bi ${item.icon} fs-4`}></i>
                                                    </div>

                                                </div>

                                            </div>
                                        </div>
                                    </div>

                                ))}

                            </div>


                            {/* ADDITIONAL INFORMATION */}
                            <div className="row g-4 mt-2">

                                <div className="col-12 col-lg-6">

                                    <div className={`card shadow-sm h-100 ${cardTheme}`}>
                                        <div className="card-body p-4">

                                            <h6 className="fw-bold mb-3">
                                                <i className="bi bi-bell me-2 text-primary"></i>
                                                Notifications
                                            </h6>

                                            <h3 className="fw-bold mb-1">
                                                {admin?.unreadNotifications ?? 0}
                                            </h3>

                                            <p className={`${mutedText} mb-3`}>
                                                Unread notifications
                                            </p>

                                            <NavLink
                                                to="/admin/notifications"
                                                className="text-primary text-decoration-none fw-semibold"
                                            >
                                                View Notifications
                                                <i className="bi bi-arrow-right ms-2"></i>
                                            </NavLink>

                                        </div>
                                    </div>

                                </div>


                                <div className="col-12 col-lg-6">

                                    <div className={`card shadow-sm h-100 ${cardTheme}`}>
                                        <div className="card-body p-4">

                                            <h6 className="fw-bold mb-3">
                                                <i className="bi bi-clock-history me-2 text-success"></i>
                                                Last Login
                                            </h6>

                                            <h6 className="fw-semibold mb-1">
                                                {admin?.lastLogin
                                                    ? new Date(admin.lastLogin).toLocaleString()
                                                    : "Not available"}
                                            </h6>

                                            <p className={mutedText}>
                                                Your recent login activity
                                            </p>

                                        </div>
                                    </div>

                                </div>

                            </div>

                        </>

                    ) : (

                        <Outlet />

                    )}

                </main>


                {/* FOOTER */}
                <div className="mt-auto">
                    <Footer />
                </div>

            </div>

        </div>
    );
}


