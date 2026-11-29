
import { useEffect, useState } from "react";
import axiosInstance from "../api/axiosInstance";
import { useUser } from "../components/UserProvider";

export default function Activity() {
    const [activities, setActivities] = useState([]);
    const{ user ,token}= useUser(); // Access user from UserProvider context
    const[loading,setLoading]=useState(false);

    const formatDate = (dateTime) => {
        if (!dateTime) return "";
        const date = new Date(dateTime);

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

        return date.toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: true
        });
    };

    const fetchActivity = async () => {
        setLoading(true);
        console.log("Fetching activity for user:", user);
        try {
            const response = await axiosInstance.get(
                `/activities/${user.id}`
            );

            if (response.data.status === "successfull") {
                setActivities(response.data.activities);
                setLoading(false)
            }
        } catch (error) {
            console.error("Error fetching activity:", error);
        }
    };

    useEffect(() => {
        fetchActivity();
    }, [user]);

    const getActivityIcon = (action = "") => {
        const value = action.toLowerCase();

        if (value.includes("login")) return "bi-box-arrow-in-right";
        if (value.includes("logout")) return "bi-box-arrow-right";
        if (value.includes("profile")) return "bi-person-check";
        if (value.includes("photo")) return "bi-camera";
        if (value.includes("password")) return "bi-shield-lock";
        if (value.includes("update")) return "bi-pencil-square";
        if (value.includes("delete") || value.includes("remove"))
            return "bi-trash3";
        if (value.includes("upload")) return "bi-cloud-arrow-up";

        return "bi-activity";
    };

    return (
        <div className="container-fluid px-3 px-md-4 py-4 py-md-5">

            {/* Header */}
            <div className="d-flex flex-column flex-md-row
                justify-content-between align-items-md-center gap-3 mb-4">

                <div>
                    <div className="d-flex align-items-center gap-2 mb-2">
                        <span className="text-primary">
                            <i className="bi bi-activity fs-4"></i>
                        </span>
                        <span className="small fw-semibold text-primary">
                            ACCOUNT OVERVIEW
                        </span>
                    </div>

                    <h3 className="fw-bold mb-1">
                        Activity Timeline
                    </h3>

                    <p className="text-muted mb-0">
                        Track your recent account activities and updates.
                    </p>
                </div>

                <div className="d-flex align-items-center gap-2
                    border rounded-3 px-3 py-2"
                    style={{
                        backgroundColor: "var(--bs-tertiary-bg)"
                    }}>
                    <i className="bi bi-clock-history text-primary"></i>
                    <span className="small fw-semibold">
                        {activities.length} Total Activities
                    </span>
                </div>
            </div>
            {loading ? (
    <div className="d-flex justify-content-center align-items-center py-5">
        <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
        </div>
    </div>
) : (
    // Yahan apne existing records display karne wala code rakho



     <>

            {/* Activity Content */}
            <div className="card border-0 shadow-sm rounded-4"
                style={{
                    backgroundColor: "var(--bs-body-bg)"
                }}>

                <div className="card-body p-3 p-md-4">

                    <div className="d-flex align-items-center gap-2 mb-4">
                        <i className="bi bi-list-check text-primary fs-5"></i>
                        <h5 className="fw-bold mb-0">
                            Recent Activity
                        </h5>
                    </div>

                    {activities.length === 0 ? (

                        <div className="text-center py-5">
                            <div className="rounded-circle d-inline-flex
                                align-items-center justify-content-center mb-3"
                                style={{
                                    width: "75px",
                                    height: "75px",
                                    backgroundColor: "var(--bs-tertiary-bg)"
                                }}>
                                <i className="bi bi-calendar2-check text-primary fs-2"></i>
                            </div>

                            <h5 className="fw-bold">
                                No Activities Yet
                            </h5>

                            <p className="text-muted small mb-0">
                                Your account activity will appear here.
                            </p>
                        </div>

                    ) : (

                        <div className="position-relative">

                            {activities.map((activity, index) => (

                                <div
                                    key={activity.logId || index}
                                    className="d-flex gap-3 position-relative"
                                    style={{ paddingBottom: "24px" }}
                                >

                                    {/* Timeline Icon */}
                                    <div className="flex-shrink-0 position-relative"
                                        style={{ zIndex: 1 }}>

                                        <div className="rounded-circle d-flex
                                            align-items-center justify-content-center"
                                            style={{
                                                width: "43px",
                                                height: "43px",
                                                backgroundColor: "rgba(13,110,253,0.10)",
                                                color: "#0d6efd",
                                                border: "1px solid rgba(13,110,253,0.15)"
                                            }}>
                                            <i className={`bi ${getActivityIcon(activity.action)} fs-5`}></i>
                                        </div>

                                    </div>

                                    {/* Activity Card */}
                                    <div className="flex-grow-1 rounded-3 p-3"
                                        style={{
                                            backgroundColor: "var(--bs-tertiary-bg)",
                                            border: "1px solid var(--bs-border-color)",
                                            transition: "all 0.2s ease"
                                        }}>

                                        <div className="d-flex flex-column
                                            flex-md-row justify-content-between
                                            gap-2 mb-2">

                                            <h6 className="fw-bold mb-0">
                                                {activity.action}
                                            </h6>

                                            <span className="small text-muted
                                                flex-shrink-0">
                                                <i className="bi bi-clock me-1"></i>
                                                {formatTime(activity.time)}
                                            </span>

                                        </div>

                                        <p className="text-muted small mb-2"
                                            style={{ lineHeight: "1.7" }}>
                                            {activity.description}
                                        </p>

                                        <div className="small text-secondary">
                                            <i className="bi bi-calendar3 me-2"></i>
                                            {formatDate(activity.time)}
                                        </div>

                                    </div>

                                </div>

                            ))}

                        </div>

                    )}

                </div>
            </div>
           </> )}

            {/* Footer */}
            <div className="text-center mt-3">
                <small className="text-muted">
                    <i className="bi bi-shield-check me-1"></i>
                    Your account activity is securely maintained.
                </small>
            </div>

        </div>
    );
}
