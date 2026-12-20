
import { useEffect, useState, useContext } from "react";
import { Link } from "react-router-dom";
import {
    NavLink,
    Outlet,
    useLocation,
    useNavigate
} from "react-router-dom";

import { useAdmin } from "./AdminProvider";
import { themeContext } from "./ThemeProvider";
import { ProfilePhoto } from "./ProfilePhoto";
import Footer from "../pages/Footer";
import lightlogo from "../assets/CareerPiolet.png";
import Modal from "./Modal";
import axiosInstance from "../api/axiosInstance";

export default function AdminDashboard() {

    console.log("Rendering AdminDashboard component...");

    const {
        admin,
        clearAdmin,
        refreshStatistics
    } = useAdmin();

    const [modaldata, setModalData] = useState({
        type: "success",
        msg: "",
        title: ""
    });

    const [showModal, setShowModal] = useState(false);
    const [accountDeleted, setAccountDeleted] = useState(false);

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


    // Dashboard statistics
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


    // Sidebar navigation styling
    const sidebarLinkClass = ({ isActive }) =>
        `nav-link d-flex align-items-center gap-3 px-3 py-2 rounded-3 ${
            isActive
                ? "bg-primary-subtle text-primary fw-semibold"
                : darkmode
                    ? "text-light"
                    : "text-secondary"
        }`;


    // Account deletion
    const handleAccountDeletion = () => {

        setAccountDeleted(true);

        setModalData({
            type: "confirm",
            msg: "Are you sure you want to delete your account? This action will deactivate your account and restrict access to all associated services.",
            title: "Confirm Account Deletion"
        });

        setShowModal(true);
    };


    const handleDeleteConfirm = async () => {

        navigate("/admin/delete-verify-oldpassword", {
            replace: true
        });

        setAccountDeleted(false);
        setShowModal(false);
    };


    // Logout API
    const handleOk = async () => {

        console.log("Logout confirmed");

        try {

            console.log(
                "Attempting to log out admin with logId:",
                admin?.logId
            );

            const resp = await axiosInstance.get(
                `/logout/${admin?.logId}`
            );

            if (resp.data.status === "successfull") {

                clearAdmin();

                sessionStorage.removeItem("notifications");
                sessionStorage.removeItem("aiResponse");
                setModalData({
                    type: "success",
                    msg: "You have been logged out successfully.",
                    title: "Logout successful"
                });

                setShowModal(false);

                navigate("/", {
                    replace: true
                });

            } else {

                setModalData({
                    type: "error",
                    msg: "Something went wrong. Please try again later.",
                    title: "Logout failed"
                });

                setShowModal(true);
            }

        } catch (error) {

            console.log("Logout error:", error);

            setModalData({
                type: "error",
                msg: error.response?.data?.Message ||
                    "Something went wrong. Please try again later.",
                title: "Logout failed"
            });

            setShowModal(true);
        }
    };


    // Logout confirmation
    const handleLogout = () => {

        setModalData({
            type: "confirm",
            msg: "Are you sure you want to log out? You will be securely signed out of your account. Any unsaved changes may be lost.",
            title: "Confirm Logout"
        });

        setShowModal(true);

        console.log("Waiting for logout confirmation...");
    };


    return (

        <div
            className={`container-fluid vh-100 d-flex p-0 overflow-hidden ${
                darkmode
                    ? "bg-black text-white"
                    : "bg-light text-dark"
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
                onConfirm={
                    modaldata.title === "Confirm Account Deletion"
                        ? handleDeleteConfirm
                        : modaldata.title === "Confirm Logout"
                            ? handleOk
                            : null
                }
            />


            {/* LEFT SIDEBAR */}
            <aside
                className={`d-flex flex-column flex-shrink-0 vh-100 overflow-auto border-end ${
                    darkmode
                        ? "bg-dark border-secondary"
                        : "bg-white"
                }`}
                style={{
                    width: "255px",
                    minWidth: "255px"
                }}
            >

                {/* Brand */}
                <div className="px-4 py-4 border-bottom flex-shrink-0">

                    <div className="d-flex align-items-center gap-2">

                        <Link  className={`${darkmode?"border-secondary border-2 border  rounded-5":""}mb-0 navbar-brand d-flex align-items-center`}>
          <img
            style={{height:darkmode? "30px":"45px",width: "60px"} }
            src={ lightlogo}
            alt="Logo"
          />
        </Link>
                        <div>
                            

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
                            className={sidebarLinkClass}
                        >
                            <i className="bi bi-grid-1x2 fs-5"></i>
                            <span>Dashboard</span>
                        </NavLink>


                        <NavLink
                            to="/admin/users"
                            className={sidebarLinkClass}
                        >
                            <i className="bi bi-people fs-5"></i>
                            <span>Manage Users</span>
                        </NavLink>

<NavLink
    to="/admin/contact-messages"
    className={sidebarLinkClass}
>
    <span className="position-relative d-inline-flex align-items-center">
        <i className="bi bi-chat-left-text fs-5"></i>

        {admin?.unReadContactMessageCount > 0 && (
            <span
                className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger"
                style={{
                    fontSize: "9px",
                    minWidth: "17px",
                    padding: "3px 5px",
                    zIndex: 2
                }}
            >
                {admin.unReadContactMessageCount > 99
                    ? "99+"
                    : admin.unReadContactMessageCount}
            </span>
        )}
    </span>

    <span>Contact Messages</span>
</NavLink>


                        <NavLink
                            to="/admin/roles"
                            className={sidebarLinkClass}
                        >
                            <i className="bi bi-shield-lock fs-5"></i>
                            <span>Manage Roles</span>
                        </NavLink>


                        <NavLink
                            to="/admin/ai-analytics"
                            className={sidebarLinkClass}
                        >
                            <i className="bi bi-graph-up-arrow fs-5"></i>
                            <span>AI Analytics</span>
                        </NavLink>


                        <NavLink
                            to="/admin/payment-analytics"
                            className={sidebarLinkClass}
                        >
                            <i className="bi bi-credit-card-2-front fs-5"></i>
                            <span>Payment Analytics</span>
                        </NavLink>


                        <NavLink
                            to="/admin/notifications"
                            className={sidebarLinkClass}
                        >
                            <i className="bi bi-bell fs-5"></i>
                            <span>Notifications</span>
                        </NavLink>


                        <NavLink
                            to="/admin/activity"
                            className={sidebarLinkClass}
                        >
                            <i className="bi bi-clock-history fs-5"></i>
                            <span>Activity Logs</span>
                        </NavLink>

                    </nav>


                    {/* Account */}
                    <div className="mt-4">

                        <small className={`px-3 fw-semibold ${mutedText}`}>
                            ACCOUNT
                        </small>

                        <hr className="my-3 border-secondary" />

                        <nav className="nav flex-column mt-3">

                            <button
                                type="button"
                                className="nav-link d-flex align-items-center gap-2 px-3 py-2 text-danger fw-semibold"
                                onClick={handleAccountDeletion}
                            >
                                <i className="bi bi-trash3 fs-5"></i>
                                Delete Account
                            </button>

                        </nav>

                    </div>

                </div>


                {/* Sidebar Footer */}
                <div className="p-3 border-top flex-shrink-0">

                    <div className="d-flex align-items-center gap-2 px-2">

                        <i className="bi bi-shield-check text-success fs-5"></i>

                        <div>

                            <small className="fw-semibold">
                                Secure Admin Panel
                            </small>

                            <div
                                className={mutedText}
                                style={{ fontSize: "11px" }}
                            >
                                CareerPilot AI
                            </div>

                        </div>

                    </div>

                </div>

            </aside>


            {/* RIGHT CONTENT */}
            <div className="flex-grow-1 d-flex flex-column vh-100 overflow-auto">

                {/* TOP HEADER */}
                <header
                    className={`sticky-top d-flex align-items-center justify-content-between px-4 border-bottom flex-shrink-0 ${
                        darkmode
                            ? "bg-dark border-secondary"
                            : "bg-white"
                    }`}
                    style={{
                        height: "76px",
                        minHeight: "76px",
                        zIndex: 1020
                    }}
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


                    {/* Notification + Admin Profile */}
                    <div className="d-flex align-items-center gap-3">

                        {/* Notifications */}
                        <NavLink
                            to="/admin/notifications"
                            className={`position-relative rounded-circle d-flex align-items-center justify-content-center text-decoration-none ${
                                darkmode
                                    ? "bg-secondary text-white"
                                    : "bg-light text-dark"
                            }`}
                            style={{
                                width: "42px",
                                height: "42px"
                            }}
                            title="Notifications"
                        >

                            <i className="bi bi-bell fs-5"></i>

                            {admin?.unreadNotifications > 0 && (

                                <span
                                    className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger border border-2 border-white"
                                    style={{ fontSize: "10px" }}
                                >
                                    {admin.unreadNotifications > 99
                                        ? "99+"
                                        : admin.unreadNotifications}
                                </span>

                            )}

                        </NavLink>


                        {/* Admin Profile */}
                        <div className="dropdown">

                            <button
                                className={`btn dropdown-toggle border-0 d-flex align-items-center gap-2 rounded-3 px-2 py-1 ${
                                    darkmode
                                        ? "bg-secondary text-white"
                                        : "bg-light text-dark"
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

                                <div className="d-none d-sm-flex flex-column text-start">

                                    <span className="fw-semibold small">
                                        {admin?.name || "Admin"}
                                    </span>

                                    <small className="text-secondary">
                                        Administrator
                                    </small>

                                </div>

                            </button>


                            <ul className="dropdown-menu dropdown-menu-end shadow border-0 mt-3">

                                <li>
                                    <NavLink
                                        to="/admin/profile"
                                        className="dropdown-item py-2"
                                    >
                                        <i className="bi bi-person me-2"></i>
                                        My Profile
                                    </NavLink>
                                </li>


                                <li>
                                    <NavLink
                                        to="/admin/verify-old-password"
                                        className="dropdown-item py-2"
                                    >
                                        <i className="bi bi-shield-lock me-2"></i>
                                        Change Password
                                    </NavLink>
                                </li>


                                <li>
                                    <hr className="dropdown-divider" />
                                </li>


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
                <div className="mt-auto flex-shrink-0">
                    <Footer />
                </div>

            </div>

        </div>
    );
}



