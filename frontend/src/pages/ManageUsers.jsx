
import {
    useCallback,
    useContext,
    useEffect,
    useState
} from "react";

import { useNavigate } from "react-router-dom";
import { themeContext } from "../components/ThemeProvider";
import Modal from "../components/Modal";
import axiosInstance from "../api/axiosInstance";
import { useAdmin } from "../components/AdminProvider";
import "../css/ManageUsers.css";

export default function ManageUsers() {

    const { darkmode } = useContext(themeContext);
    const { fetchNotifications } = useAdmin();
    const navigate = useNavigate();

    // Users and pagination
    const [users, setUsers] = useState([]);
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [totalElements, setTotalElements] = useState(0);

    // Search and sorting
    const [search, setSearch] = useState("");
    const [sortBy, setSortBy] = useState("createdAt");
    const [sortDirection, setSortDirection] = useState("DESC");

    // Loading states
    const [loading, setLoading] = useState(false);
    const [actionLoading, setActionLoading] = useState(false);

    // Selection
    const [selectedUsers, setSelectedUsers] = useState([]);
    const [selectionMode, setSelectionMode] = useState(false);

    // Dashboard statistics
    const [stats, setStats] = useState({
        total: 0,
        blocked: 0,
        inactive: 0,
        online: 0
    });

    // Modal
    const [modal, setModal] = useState({
        show: false,
        title: "",
        message: "",
        action: null
    });

    // ------------------------------------
    // VIEW USER PROFILE
    // ------------------------------------

    const handleViewProfile = (userId) => {
        navigate(`/admin/manage-users/${userId}`);
    };

    // ------------------------------------
    // FETCH USERS
    // ------------------------------------

    const fetchUsers = useCallback(async () => {

        try {

            setLoading(true);

            const response = await axiosInstance.get("/manage-users", {
                params: {
                    page,
                    search: search.trim() || undefined,
                    sortBy,
                    sortDirection
                }
            });

            console.log("MANAGE USERS API RESPONSE:", response.data);

            const data = response.data;

            const fetchedUsers = data.users || [];
            const pages = data.totalPages || 0;

            const lastPage = Math.max(0, pages - 1);

            if (page > lastPage) {
                setPage(lastPage);
                return;
            }

            setUsers(fetchedUsers);
            setTotalPages(pages);
            setTotalElements(data.totalElements || 0);

        } catch (error) {

            console.error("Error fetching users:", error);

            setUsers([]);

            setModal({
                show: true,
                title: "Error",
                message:
                    error.response?.data?.message ||
                    "Unable to fetch users. Please try again.",
                action: null
            });

        } finally {

            setLoading(false);

        }

    }, [page, search, sortBy, sortDirection]);

    // ------------------------------------
    // FETCH DASHBOARD STATISTICS
    // ------------------------------------

    const fetchStatistics = useCallback(async () => {

        try {

            const response = await axiosInstance.get(
                "/admin-dashboard-statistics"
            );

            const data = response.data;

            setStats({
                total: data.totalUsers || 0,
                blocked: data.blockedUsers || 0,
                inactive: data.inActiveUsers || 0,
                online: data.loggedInUsers || 0
            });

        } catch (error) {

            console.error("Error fetching statistics:", error);

        }

    }, []);

    // ------------------------------------
    // USE EFFECT
    // ------------------------------------

    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    useEffect(() => {
        fetchStatistics();
    }, [fetchStatistics]);

    // ------------------------------------
    // SELECTION FUNCTIONS
    // ------------------------------------

    const clearSelection = () => {

        setSelectedUsers([]);
        setSelectionMode(false);

    };

    const handleCardDoubleClick = (userId) => {

        if (!selectionMode) {

            setSelectionMode(true);
            setSelectedUsers([userId]);

        } else {

            setSelectedUsers(prev =>
                prev.includes(userId)
                    ? prev.filter(id => id !== userId)
                    : [...prev, userId]
            );

        }

    };

    const toggleUser = (userId) => {

        setSelectedUsers(prev =>
            prev.includes(userId)
                ? prev.filter(id => id !== userId)
                : [...prev, userId]
        );

    };

    const allCurrentSelected =
        users.length > 0 &&
        users.every(user =>
            selectedUsers.includes(user.userId)
        );

    const toggleSelectAll = () => {

        const currentIds = users.map(user => user.userId);

        if (allCurrentSelected) {

            setSelectedUsers(prev =>
                prev.filter(id => !currentIds.includes(id))
            );

        } else {

            setSelectedUsers(prev =>
                [...new Set([...prev, ...currentIds])]
            );

        }

    };

    // ------------------------------------
    // SELECTED USER STATUS
    // ------------------------------------

    const selectedRecords = users.filter(user =>
        selectedUsers.includes(user.userId)
    );

    const hasUsersToBlock = selectedRecords.some(
        user =>
            user.status === "ACTIVE" ||
            user.status === "INACTIVE"
    );

    const hasBlockedUsers = selectedRecords.some(
        user => user.status === "BLOCKED"
    );

    // ------------------------------------
    // CONFIRMATION MODAL
    // ------------------------------------

    const openConfirmation = (action) => {

        const messages = {

            BLOCK: {
                title: "Confirm Block",
                message:
                    `Are you sure you want to block ${selectedUsers.length} selected user(s)?`
            },

            UNBLOCK: {
                title: "Confirm Unblock",
                message:
                    `Are you sure you want to unblock ${selectedUsers.length} selected user(s)?`
            },

            DELETE: {
                title: "Confirm Delete",
                message:
                    `Are you sure you want to delete ${selectedUsers.length} selected user(s)? Their accounts will be deactivated.`
            }

        };

        setModal({
            show: true,
            title: messages[action].title,
            message: messages[action].message,
            action
        });

    };

    // ------------------------------------
    // CLOSE MODAL
    // ------------------------------------

    const closeModal = () => {

        if (actionLoading) return;

        setModal({
            show: false,
            title: "",
            message: "",
            action: null
        });

    };

    // ------------------------------------
    // CONFIRM ACTION
    // ------------------------------------

    const confirmAction = async () => {

        const action = modal.action;

        if (!action || actionLoading) return;

        setActionLoading(true);

        try {

            if (action === "DELETE") {

                await axiosInstance.post(
                    "/delete-users",
                    selectedUsers
                );

            }

            else if (action === "BLOCK") {

                const usersToBlock = selectedRecords.filter(
                    user =>
                        user.status === "ACTIVE" ||
                        user.status === "INACTIVE"
                );

                const results = await Promise.allSettled(
                    usersToBlock.map(user =>
                        axiosInstance.post(
                            `/block-account/${user.userId}`
                        )
                    )
                );

                const failed = results.filter(
                    result => result.status === "rejected"
                ).length;

                if (failed > 0) {

                    throw new Error(
                        `${results.length - failed} user(s) blocked successfully. ${failed} request(s) failed.`
                    );

                }

            }

            else if (action === "UNBLOCK") {

                const usersToUnblock = selectedRecords.filter(
                    user => user.status === "BLOCKED"
                );

                const results = await Promise.allSettled(
                    usersToUnblock.map(user =>
                        axiosInstance.post(
                            `/unblock-account/${user.userId}`
                        )
                    )
                );

                const failed = results.filter(
                    result => result.status === "rejected"
                ).length;

                if (failed > 0) {

                    throw new Error(
                        `${results.length - failed} user(s) unblocked successfully. ${failed} request(s) failed.`
                    );

                }

            }

            clearSelection();

            setModal({
                show: false,
                title: "",
                message: "",
                action: null
            });

            // Refresh users, statistics and notifications
            await Promise.all([
                fetchUsers(),
                fetchStatistics(),
                fetchNotifications()
            ]);

        } catch (error) {

            console.error("Action failed:", error);

            setModal({
                show: true,
                title: "Action Failed",
                message:
                    error.response?.data?.message ||
                    error.message ||
                    "Something went wrong. Please try again.",
                action: null
            });

            await Promise.all([
                fetchUsers(),
                fetchStatistics(),
                fetchNotifications()
            ]);

        } finally {

            setActionLoading(false);

        }

    };

    // ------------------------------------
    // SEARCH
    // ------------------------------------

    const handleSearch = (value) => {

        setSearch(value);
        setPage(0);
        clearSelection();

    };

    // ------------------------------------
    // SORTING
    // ------------------------------------

    const handleSortBy = (value) => {

        setSortBy(value);
        setPage(0);
        clearSelection();

    };

    const handleSortDirection = (value) => {

        setSortDirection(value);
        setPage(0);
        clearSelection();

    };

    // ------------------------------------
    // RESET FILTERS
    // ------------------------------------

    const resetFilters = () => {

        setSearch("");
        setSortBy("createdAt");
        setSortDirection("DESC");
        setPage(0);

        clearSelection();

    };

    // ------------------------------------
    // PAGINATION
    // ------------------------------------

    const changePage = (newPage) => {

        if (newPage < 0 || newPage >= totalPages) return;

        setPage(newPage);
        clearSelection();

    };

    // ------------------------------------
    // INITIALS
    // ------------------------------------

    const getInitials = (name) => {

        if (!name || !name.trim()) return "U";

        return name
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map(word => word.charAt(0).toUpperCase())
            .join("");

    };

    // ------------------------------------
    // STATUS BADGE
    // ------------------------------------

    const getStatusClass = (status) => {

        switch (status) {

            case "ACTIVE":
                return "bg-success-subtle text-success";

            case "INACTIVE":
                return "bg-secondary-subtle text-secondary";

            case "BLOCKED":
                return "bg-danger-subtle text-danger";

            case "DELETED":
                return "bg-dark-subtle text-dark";

            default:
                return "bg-light text-dark";

        }

    };

    // ------------------------------------
    // USER AVATAR
    // ------------------------------------

    const renderAvatar = (user) => {

        if (user.profileUrl) {

            return (
                <img
                    src={user.profileUrl}
                    alt={user.name || "User"}
                    className="w-100 h-100 rounded-circle"
                    style={{ objectFit: "cover" }}
                />

            );

        }

        return getInitials(user.name);

    };

    // ------------------------------------
    // UI
    // ------------------------------------

    return (

        <div className={`manage-users-page container-fluid p-3 p-md-4 ${
            darkmode ? "manage-users-dark" : ""
        }`}>

            {/* Page Header */}

            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">

                <div>
                    <h3 className="fw-bold mb-1">
                        Manage Users
                    </h3>

                    <p className="text-muted mb-0">
                        Manage and monitor registered users.
                    </p>
                </div>

                <span className="badge bg-primary-subtle text-primary fs-6 px-3 py-2">
                    {totalElements} Users
                </span>
                 <button
            type="button"
            className="btn btn-primary"
            onClick={() => navigate("/admin/add-user")}
        >
            <i className="bi bi-person-plus-fill me-2"></i>
            Create User
        </button>
            </div>

            {/* Statistics */}

            <div className="row g-3 mb-4">

                <div className="col-6 col-xl-3">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body d-flex align-items-center gap-3">
                            <div className="manage-stat-icon bg-danger-subtle text-danger">
                                <i className="bi bi-person-x-fill"></i>
                            </div>
                            <div>
                                <p className="text-muted mb-1 small">Blocked Users</p>
                                <h4 className="fw-bold mb-0">{stats.blocked}</h4>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-6 col-xl-3">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body d-flex align-items-center gap-3">
                            <div className="manage-stat-icon bg-primary-subtle text-primary">
                                <i className="bi bi-people-fill"></i>
                            </div>
                            <div>
                                <p className="text-muted mb-1 small">Total Users</p>
                                <h4 className="fw-bold mb-0">{stats.total}</h4>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-6 col-xl-3">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body d-flex align-items-center gap-3">
                            <div className="manage-stat-icon bg-warning-subtle text-warning">
                                <i className="bi bi-person-dash-fill"></i>
                            </div>
                            <div>
                                <p className="text-muted mb-1 small">Inactive Users</p>
                                <h4 className="fw-bold mb-0">{stats.inactive}</h4>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-6 col-xl-3">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body d-flex align-items-center gap-3">
                            <div className="manage-stat-icon bg-success-subtle text-success">
                                <i className="bi bi-person-check-fill"></i>
                            </div>
                            <div>
                                <p className="text-muted mb-1 small">Logged In Users</p>
                                <h4 className="fw-bold mb-0">{stats.online}</h4>
                            </div>
                        </div>
                    </div>
                </div>

            </div>

            {/* Search and Sorting */}

            <div className="card border-0 shadow-sm mb-4">
                <div className="card-body">
                    <div className="row g-3 align-items-end">

                        <div className="col-12 col-lg-5">
                            <label className="form-label fw-semibold">Search Users</label>
                            <div className="input-group">
                                <span className="input-group-text bg-body">
                                    <i className="bi bi-search"></i>
                                </span>
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Search by name, email or profession..."
                                    value={search}
                                    onChange={e => handleSearch(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="col-6 col-lg-3">
                            <label className="form-label fw-semibold">Sort By</label>
                            <select
                                className="form-select"
                                value={sortBy}
                                onChange={e => handleSortBy(e.target.value)}
                            >
                                <option value="createdAt">Recently Joined</option>
                                <option value="name">Name</option>
                                <option value="email">Email</option>
                                <option value="profession">Profession</option>
                            </select>
                        </div>

                        <div className="col-6 col-lg-2">
                            <label className="form-label fw-semibold">Order</label>
                            <select
                                className="form-select"
                                value={sortDirection}
                                onChange={e => handleSortDirection(e.target.value)}
                            >
                                <option value="ASC">Ascending</option>
                                <option value="DESC">Descending</option>
                            </select>
                        </div>

                        <div className="col-12 col-lg-2">
                            <button
                                className="btn btn-outline-secondary w-100"
                                onClick={resetFilters}
                            >
                                <i className="bi bi-arrow-counterclockwise me-1"></i>
                                Reset
                            </button>
                        </div>

                    </div>
                </div>
            </div>

            {/* User List Header */}

            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">
                <div>
                    <h5 className="fw-bold mb-1">Users List</h5>
                    <small className="text-muted">
                        Showing {users.length} of {totalElements} users
                    </small>
                </div>

                {selectionMode && (
                    <button
                        className="btn btn-outline-secondary btn-sm"
                        onClick={clearSelection}
                    >
                        <i className="bi bi-x-circle me-1"></i>
                        Clear Selection
                    </button>
                )}
            </div>

            {/* Selection Actions */}

            {selectionMode && (
                <div className="card border-primary mb-3">
                    <div className="card-body d-flex flex-wrap align-items-center justify-content-between gap-3">

                        <div className="d-flex flex-wrap align-items-center gap-2">
                            <input
                                type="checkbox"
                                className="form-check-input mt-0"
                                checked={allCurrentSelected}
                                onChange={toggleSelectAll}
                                disabled={users.length === 0}
                            />

                            <span className="fw-semibold">
                                Select All (Current Page)
                            </span>

                            <span className="badge bg-primary">
                                {selectedUsers.length} Selected
                            </span>
                        </div>

                        <div className="d-flex flex-wrap gap-2">

                            <button
                                className="btn btn-warning btn-sm"
                                disabled={!hasUsersToBlock || actionLoading}
                                onClick={() => openConfirmation("BLOCK")}
                            >
                                <i className="bi bi-lock-fill me-1"></i>
                                Block
                            </button>

                            <button
                                className="btn btn-success btn-sm"
                                disabled={!hasBlockedUsers || actionLoading}
                                onClick={() => openConfirmation("UNBLOCK")}
                            >
                                <i className="bi bi-unlock-fill me-1"></i>
                                Unblock
                            </button>

                            <button
                                className="btn btn-danger btn-sm"
                                disabled={selectedUsers.length === 0 || actionLoading}
                                onClick={() => openConfirmation("DELETE")}
                            >
                                <i className="bi bi-trash me-1"></i>
                                Delete
                            </button>

                        </div>
                    </div>
                </div>
            )}

            {/* User Cards */}

            <div className="row g-3">

                {loading ? (

                    <div className="col-12">
                        <div className="card border-0 shadow-sm text-center py-5">
                            <div
                                className="spinner-border text-primary mx-auto"
                                role="status"
                            ></div>
                            <p className="text-muted mt-3 mb-0">
                                Loading users...
                            </p>
                        </div>
                    </div>

                ) : users.length > 0 ? (

                    users.map(user => (

                        <div
                            className="col-12 col-md-6"
                            key={user.userId}
                        >

                            <div
                                className={`card border-0 shadow-sm h-100 manage-user-card ${
                                    selectedUsers.includes(user.userId)
                                        ? "manage-user-selected"
                                        : ""
                                }`}
                                onDoubleClick={() =>
                                    handleCardDoubleClick(user.userId)
                                }
                                title="Double-click to select user"
                            >

                                <div className="card-body">

                                    <div className="d-flex align-items-start gap-3">

                                        {/* Checkbox */}

                                        {selectionMode && (
                                            <input
                                                type="checkbox"
                                                className="form-check-input mt-2"
                                                checked={selectedUsers.includes(user.userId)}
                                                onChange={() => toggleUser(user.userId)}
                                                onClick={e => e.stopPropagation()}
                                            />
                                        )}

                                        {/* Profile Image or Initials */}

                                        <div className="manage-user-avatar flex-shrink-0">
                                            {renderAvatar(user)}
                                        </div>

                                        {/* User Details */}

                                        <div className="flex-grow-1 min-width-0">

                                            <div className="d-flex flex-wrap justify-content-between align-items-start gap-2">

                                                <div className="min-width-0">

                                                    {user.name && (
                                                        <h6 className="fw-bold mb-1">
                                                            {user.name}
                                                        </h6>
                                                    )}

                                                    {user.email && (
                                                        <p className="text-muted small mb-1 text-break">
                                                            <i className="bi bi-envelope me-1"></i>
                                                            {user.email}
                                                        </p>
                                                    )}

                                                </div>

                                                {user.status && (
                                                    <span className={`badge rounded-pill ${getStatusClass(user.status)}`}>
                                                        {user.status}
                                                    </span>
                                                )}

                                            </div>

                                            {/* Profession and Age */}

                                            {(user.profession || user.age != null) && (
                                                <div className="d-flex flex-wrap align-items-center gap-3 mt-2">

                                                    {user.profession && (
                                                        <span className="small">
                                                            <i className="bi bi-briefcase me-2 text-primary"></i>
                                                            {user.profession}
                                                        </span>
                                                    )}

                                                    {user.age != null && (
                                                        <span className="small">
                                                            <i className="bi bi-person me-1 text-primary"></i>
                                                            {user.age} years
                                                        </span>
                                                    )}

                                                </div>
                                            )}

                                            {/* Online Status */}

                                            {user.online != null && (
                                                <div className="d-flex align-items-center gap-2 mt-2">

                                                    <span className={`manage-online-dot ${
                                                        user.online && user.status === "ACTIVE"
                                                            ? "online"
                                                            : ""
                                                    }`}></span>

                                                    <small className="text-muted">
                                                        {user.online && user.status === "ACTIVE"
                                                            ? "Online"
                                                            : "Offline"}
                                                    </small>

                                                </div>
                                            )}

                                        </div>

                                    </div>

                                    {/* Selection Information */}

                                    {selectionMode && (
                                        <div className="text-muted small mt-3 pt-2 border-top">
                                            <i className="bi bi-check2-square me-1"></i>
                                            Click checkbox to select or deselect
                                        </div>
                                    )}

                                    {/* View Profile Button */}

                                    <div className="d-flex justify-content-end mt-3 pt-3 border-top">

                                        <button
                                            type="button"
                                            className="btn btn-outline-primary btn-sm"
                                            onClick={() => handleViewProfile(user.userId)}
                                        >
                                            <i className="bi bi-person-lines-fill me-1"></i>
                                            View Profile
                                        </button>

                                    </div>

                                </div>

                            </div>

                        </div>

                    ))

                ) : (

                    <div className="col-12">
                        <div className="card border-0 shadow-sm text-center py-5">
                            <i className="bi bi-people fs-1 text-muted"></i>
                            <h6 className="fw-bold mt-3">No users found</h6>
                            <p className="text-muted mb-0">
                                Try changing your search criteria.
                            </p>
                        </div>
                    </div>

                )}

            </div>

            {/* Pagination */}

            {!loading && totalPages > 0 && (
                <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mt-4">

                    <small className="text-muted">
                        Page {page + 1} of {totalPages}
                    </small>

                    <nav aria-label="User pagination">
                        <ul className="pagination pagination-sm mb-0">

                            <li className={`page-item ${page === 0 ? "disabled" : ""}`}>
                                <button
                                    className="page-link"
                                    onClick={() => changePage(page - 1)}
                                    disabled={page === 0}
                                >
                                    Previous
                                </button>
                            </li>

                            {Array.from(
                                { length: totalPages },
                                (_, index) => index
                            ).map(number => (
                                <li
                                    className={`page-item ${
                                        page === number ? "active" : ""
                                    }`}
                                    key={number}
                                >
                                    <button
                                        className="page-link"
                                        onClick={() => changePage(number)}
                                    >
                                        {number + 1}
                                    </button>
                                </li>
                            ))}

                            <li className={`page-item ${
                                page === totalPages - 1 ? "disabled" : ""
                            }`}>
                                <button
                                    className="page-link"
                                    onClick={() => changePage(page + 1)}
                                    disabled={page === totalPages - 1}
                                >
                                    Next
                                </button>
                            </li>

                        </ul>
                    </nav>

                </div>
            )}

            {/* Reusable Confirmation Modal */}

            <Modal
                show={modal.show}
                title={modal.title}
                message={modal.message}
                type="confirm"
                darkmode={darkmode}
                confirmText={
                    actionLoading
                        ? "Please wait..."
                        : modal.action === "DELETE"
                            ? "Delete"
                            : modal.action === "BLOCK"
                                ? "Block"
                                : modal.action === "UNBLOCK"
                                    ? "Unblock"
                                    : "Confirm"
                }
                cancelText="Cancel"
                onClose={closeModal}
                onConfirm={confirmAction}
            />

        </div>

    );

}
