

import { useEffect, useState } from "react";
import { useUser } from "../components/UserProvider";
import { useAdmin } from "../components/AdminProvider";
import { useLocation } from "react-router-dom";
import axiosInstance from "../api/axiosInstance";
import Modal from "../components/Modal";

export default function Notifications() {

    const location = useLocation();
    const isAdmin = location.pathname.startsWith("/admin");

    const userContext = useUser();
    const adminContext = useAdmin();

    const context = isAdmin ? adminContext : userContext;

    const {
        notifications = [],
        fetchNotifications,
        updateUnReadNotifications
    } = context;

    const user = isAdmin
        ? adminContext.admin
        : userContext.user;

    // Support both User and Admin ID structures
    const recipientId = user?.id ?? user?.adminId ?? user?.userId;

    const [loading, setLoading] = useState(false);
    const [updatingId, setUpdatingId] = useState(null);
    const [errorMessage, setErrorMessage] = useState("");

    // Delete notification states
    const [selectedNotification, setSelectedNotification] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [showDeletedModal, setShowDeletedModal] = useState(false);

    // Fetch notifications when recipient changes
    useEffect(() => {

        if (recipientId) {
            fetchNotifications();
        }

    }, [recipientId, isAdmin]);

    // Calculate unread notifications
    const unreadCount = notifications.filter(
        notification =>
            notification.isRead?.toLowerCase() === "no"
    ).length;

    // Sort latest notifications first
    const sortedNotifications = [...notifications].sort((a, b) => {
        return new Date(b.time).getTime() -
               new Date(a.time).getTime();
    });

    // Format date
    const formatDate = (dateTime) => {

        if (!dateTime) return "";

        const date = new Date(dateTime);

        if (isNaN(date.getTime())) return "";

        return date.toLocaleDateString("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
            year: "numeric"
        });
    };

    // Format time
    const formatTime = (dateTime) => {

        if (!dateTime) return "";

        const date = new Date(dateTime);

        if (isNaN(date.getTime())) return "";

        return date.toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: true
        });
    };

    // Fetch latest notifications after an action
    const reloadNotifications = async () => {

        if (!recipientId) return;

        await fetchNotifications();
    };

    // Mark all notifications as read
    const handleMarkAllAsRead = async () => {

        if (!recipientId || unreadCount === 0 || loading) return;

        try {

            setLoading(true);
            setErrorMessage("");

            const resp = await axiosInstance.put(
                `/mark-all-read/${recipientId}`
            );

            if (resp.data.status === "successfull") {

                updateUnReadNotifications(
                    resp.data.unReadNotifications ?? 0
                );

                await reloadNotifications();
            }

        } catch (error) {

            console.error("Mark all as read error:", error);

            setErrorMessage(
                error.response?.data?.responseMsg ||
                error.response?.data?.message ||
                "Unable to mark notifications as read."
            );

        } finally {

            setLoading(false);
        }
    };

    // Mark individual notification as read/unread
    const handleToggleReadStatus = async (notification) => {

        const notificationId = notification.notificationId;

        const isUnread =
            notification.isRead?.toLowerCase() === "no";

        if (!notificationId || !recipientId || updatingId !== null) {
            return;
        }

        try {

            setUpdatingId(notificationId);
            setErrorMessage("");

            const endpoint = isUnread
                ? `/mark-read/${notificationId}/${recipientId}`
                : `/mark-unread/${notificationId}/${recipientId}`;

            const resp = await axiosInstance.put(endpoint);

            if (resp.data.status === "successfull") {

                updateUnReadNotifications(
                    resp.data.unReadNotifications ?? 0
                );

                await reloadNotifications();
            }

        } catch (error) {

            console.error("Update notification status error:", error);

            setErrorMessage(
                error.response?.data?.responseMsg ||
                error.response?.data?.message ||
                "Unable to update notification status."
            );

        } finally {

            setUpdatingId(null);
        }
    };

    // Open delete confirmation
    const handleOpenDeleteModal = (notification) => {

        setErrorMessage("");
        setSelectedNotification(notification);
    };

    // Delete notification
    const handleDeleteNotification = async () => {

        if (!selectedNotification || !recipientId || deleting) {
            return;
        }

        try {

            setDeleting(true);
            setErrorMessage("");

            const resp = await axiosInstance.delete(
                `/delete-notification/${selectedNotification.notificationId}/${recipientId}`
            );

            if (resp.data.status === "successfull") {

                updateUnReadNotifications(
                    resp.data.unReadNotifications ?? 0
                );

                setSelectedNotification(null);

                await reloadNotifications();

                setShowDeletedModal(true);
            }

        } catch (error) {

            console.error("Delete notification error:", error);

            setErrorMessage(
                error.response?.data?.responseMsg ||
                error.response?.data?.message ||
                "Unable to delete notification."
            );

        } finally {

            setDeleting(false);
        }
    };

    return (

        <div className="container-fluid mt-4 mt-md-5 px-3 px-md-4">

            {/* Header */}
            <div className="d-flex flex-column flex-sm-row
                justify-content-between align-items-sm-center gap-3 mb-4">

                <div>

                    <h4 className="fw-bold mb-1">
                        <i className="bi bi-bell-fill me-2 text-primary"></i>
                        Notifications
                    </h4>

                    <small className="text-muted">
                        {unreadCount} unread notifications
                    </small>

                </div>

                <button
                    type="button"
                    className="btn btn-outline-primary btn-sm"
                    onClick={handleMarkAllAsRead}
                    disabled={loading || unreadCount === 0}
                >

                    {loading ? (
                        <>
                            <span className="spinner-border spinner-border-sm me-2"></span>
                            Marking...
                        </>
                    ) : (
                        <>
                            <i className="bi bi-check2-all me-2"></i>
                            Mark All as Read
                        </>
                    )}

                </button>

            </div>

            {/* Error Message */}
            {errorMessage && !selectedNotification && (

                <div className="alert alert-danger">
                    {errorMessage}
                </div>

            )}

            {/* Notifications List */}
            {notifications.length === 0 ? (

                <div className="text-center py-5">

                    <i
                        className="bi bi-bell-slash text-muted"
                        style={{ fontSize: "45px" }}
                    />

                    <h5 className="mt-3 text-muted">
                        No Notifications Available
                    </h5>

                </div>

            ) : (

                <div className="row">

                    <div className="col-12">

                        {sortedNotifications.map((notification, index) => {

                            const isUnread =
                                notification.isRead?.toLowerCase() === "no";

                            return (

                                <div
                                    key={notification.notificationId || index}
                                    className="card mb-3 shadow-sm"
                                    style={{

                                        border: isUnread
                                            ? "1px solid rgba(13, 110, 253, 0.20)"
                                            : "1px solid var(--bs-border-color)",

                                        borderLeft: isUnread
                                            ? "4px solid #0d6efd"
                                            : "4px solid transparent",

                                        backgroundColor: isUnread
                                            ? "rgba(13, 110, 253, 0.045)"
                                            : "var(--bs-body-bg)",

                                        borderRadius: "10px",
                                        transition: "all 0.2s ease"

                                    }}
                                >

                                    <div className="card-body p-3 p-md-4">

                                        <div className="d-flex flex-column flex-md-row
                                            justify-content-between gap-3">

                                            {/* Notification Details */}
                                            <div className="flex-grow-1">

                                                <div className="d-flex align-items-center flex-wrap gap-2 mb-2">

                                                    <h6
                                                        className={`fw-bold mb-0 ${
                                                            isUnread
                                                                ? "text-primary"
                                                                : "text-body"
                                                        }`}
                                                    >

                                                        <i className="bi bi-bell-fill me-2"></i>

                                                        {notification.title}

                                                    </h6>

                                                    {isUnread ? (

                                                        <span
                                                            className="badge rounded-pill px-3 py-2"
                                                            style={{
                                                                backgroundColor: "rgba(13, 110, 253, 0.12)",
                                                                color: "#0d6efd",
                                                                fontSize: "10px",
                                                                letterSpacing: "0.6px",
                                                                fontWeight: "700"
                                                            }}
                                                        >

                                                            <i
                                                                className="bi bi-circle-fill me-1"
                                                                style={{ fontSize: "6px" }}
                                                            />

                                                            UNREAD

                                                        </span>

                                                    ) : (

                                                        <span
                                                            className="badge rounded-pill px-3 py-2 bg-light text-secondary border"
                                                            style={{
                                                                fontSize: "10px",
                                                                letterSpacing: "0.5px"
                                                            }}
                                                        >

                                                            <i className="bi bi-check2 me-1"></i>

                                                            READ

                                                        </span>

                                                    )}

                                                </div>

                                                <p
                                                    className="card-text text-muted mb-0"
                                                    style={{
                                                        fontSize: "14px",
                                                        lineHeight: "1.7"
                                                    }}
                                                >
                                                    {notification.message}
                                                </p>

                                            </div>

                                            {/* Date and Time */}
                                            <div className="text-md-end flex-shrink-0">

                                                <div className="small fw-semibold text-secondary">

                                                    <i className="bi bi-calendar3 me-1"></i>

                                                    {formatDate(notification.time)}

                                                </div>

                                                <div className="small text-muted mt-2">

                                                    <i className="bi bi-clock me-1"></i>

                                                    {formatTime(notification.time)}

                                                </div>

                                            </div>

                                        </div>

                                        {/* Notification Actions */}
                                        <div className="d-flex justify-content-end align-items-center gap-2 mt-3">

                                            {/* Delete */}
                                            <button
                                                type="button"
                                                className="btn btn-sm btn-outline-danger"
                                                title="Delete Notification"
                                                onClick={() =>
                                                    handleOpenDeleteModal(notification)
                                                }
                                                disabled={
                                                    updatingId !== null ||
                                                    loading ||
                                                    deleting
                                                }
                                            >

                                                <i className="bi bi-trash3"></i>

                                            </button>

                                            {/* Read / Unread */}
                                            <button
                                                type="button"
                                                className={`btn btn-sm ${
                                                    isUnread
                                                        ? "btn-outline-primary"
                                                        : "btn-outline-secondary"
                                                }`}
                                                onClick={() =>
                                                    handleToggleReadStatus(notification)
                                                }
                                                disabled={
                                                    updatingId !== null ||
                                                    loading ||
                                                    deleting
                                                }
                                            >

                                                {updatingId === notification.notificationId ? (

                                                    <>
                                                        <span className="spinner-border spinner-border-sm me-2"></span>
                                                        Updating...
                                                    </>

                                                ) : isUnread ? (

                                                    <>
                                                        <i className="bi bi-check2 me-1"></i>
                                                        Mark as Read
                                                    </>

                                                ) : (

                                                    <>
                                                        <i className="bi bi-envelope-open me-1"></i>
                                                        Mark as Unread
                                                    </>

                                                )}

                                            </button>

                                        </div>

                                    </div>

                                </div>

                            );

                        })}

                    </div>

                </div>

            )}

            {/* Delete Confirmation Modal */}
            <Modal
                show={!!selectedNotification}
                title="Delete Notification"
                message={
                    errorMessage ||
                    "Are you sure you want to delete this notification? This action cannot be undone."
                }
                type="confirm"
                confirmText={deleting ? "Deleting..." : "Delete"}
                cancelText="Cancel"
                onClose={() => {

                    if (!deleting) {
                        setSelectedNotification(null);
                        setErrorMessage("");
                    }

                }}
                onConfirm={handleDeleteNotification}
            />

            {/* Delete Success Modal */}
            <Modal
                show={showDeletedModal}
                title="Notification Deleted"
                message="The notification has been deleted successfully."
                type="success"
                okText="OK"
                onOk={() => setShowDeletedModal(false)}
            />

        </div>

    );
}
