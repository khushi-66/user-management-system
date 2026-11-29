


import { useEffect, useState } from "react";
import { useUser } from "../components/UserProvider";
import axiosInstance from "../api/axiosInstance";

export default function Notifications() {

    const {
        notifications,
        user,unReadNotifications,
        fetchNotifications,
        updateUnReadNotifications
    } = useUser();

    const [loading, setLoading] = useState(false);
    const [updatingId, setUpdatingId] = useState(null);
    const [errorMessage, setErrorMessage] = useState("");

    // Unread notifications count
    const unreadCount = notifications.filter(
        notification => notification.isRead === "no"
    ).length;

    // Latest notification first
    const sortedNotifications = [...notifications].sort((a, b) => {
        return new Date(b.time).getTime() -
               new Date(a.time).getTime();
    });

    useEffect(() => {
        if (user?.id) {
            fetchNotifications();
        }
    }, [user?.id,unReadNotifications]);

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

    // Mark all notifications as read
    const handleMarkAllAsRead = async () => {

        if (!user?.id || unreadCount === 0) return;

        try {
            setLoading(true);
            setErrorMessage("");

            const resp = await axiosInstance.put(
                `/mark-all-read/${user.id}`
            );

            updateUnReadNotifications(resp.data.unReadNotifications || 0);

            await fetchNotifications();

        } catch (error) {
            console.error("Mark all as read error:", error);

            setErrorMessage(
                error.response?.data?.message ||
                "Unable to mark notifications as read."
            );

        } finally {
            setLoading(false);
        }
    };

    // Mark individual notification as read or unread
    const handleToggleReadStatus = async (notification) => {

        const notificationId = notification.notificationId;
        const isUnread = notification.isRead === "no";

        if (!notificationId || updatingId !== null) return;

        try {
            setUpdatingId(notificationId);
            setErrorMessage("");

            const endpoint = isUnread
                ? `/mark-read/${notificationId}/${user.id}`
                : `/mark-unread/${notificationId}/${user.id}`;

            const resp = await axiosInstance.put(endpoint);

            if (resp.data.unReadNotifications !== undefined) {
                updateUnReadNotifications(resp.data.unReadNotifications || 0);
                  
                
            }

            await fetchNotifications();

        } catch (error) {
            console.error("Update notification status error:", error);

            setErrorMessage(
                error.response?.data?.message ||
                "Unable to update notification status."
            );

        } finally {
            setUpdatingId(null);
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
            {errorMessage && (
                <div className="alert alert-danger">
                    {errorMessage}
                </div>
            )}

            {loading ? (
    <div className="d-flex justify-content-center align-items-center py-5">
        <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
        </div>
    </div>
) : (<>

{/* // Yahan apne existing records display karne wala code rakho */}

            {notifications.length === 0 ? (

                <div className="text-center py-5">
                    <i className="bi bi-bell-slash text-muted"
                        style={{ fontSize: "45px" }}>
                    </i>

                    <h5 className="mt-3 text-muted">
                        No Notifications Available
                    </h5>
                </div>

            ) : (

                <div className="row">
                    <div className="col-12">

                        {sortedNotifications.map((notification, index) => {

                            const isUnread = notification.isRead === "no";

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

                                                    <h6 className={`fw-bold mb-0 ${
                                                        isUnread
                                                            ? "text-primary"
                                                            : "text-body"
                                                    }`}>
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
                                                            <i className="bi bi-circle-fill me-1"
                                                                style={{ fontSize: "6px" }}>
                                                            </i>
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

                                                <p className="card-text text-muted mb-0"
                                                    style={{
                                                        fontSize: "14px",
                                                        lineHeight: "1.7"
                                                    }}>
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

                                        {/* Individual Read / Unread Button */}
                                        <div className="d-flex justify-content-end mt-3">

                                            <button
                                                className={`btn btn-sm ${
                                                    isUnread
                                                        ? "btn-outline-primary"
                                                        : "btn-outline-secondary"
                                                }`}
                                                onClick={() => handleToggleReadStatus(notification)}
                                                disabled={
                                                    updatingId !== null ||
                                                    loading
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

</>
    )}

        </div>
    );
}
