

import { useContext, useMemo, useState } from "react";
import { themeContext } from "../components/ThemeProvider";
import Modal from "../components/Modal";
import "../css/ManageUsers.css";

const PAGE_SIZE = 4;

const initialUsers = [
    {
        userId: 1, name: "Aarav Sharma", email: "aarav@gmail.com",
        profession: "Java Developer", age: 23, bio: "Interested in backend development.",
        status: "ACTIVE", online: true, photo: ""
    },
    {
        userId: 2, name: "Priya Verma", email: "priya@gmail.com",
        profession: "Frontend Developer", age: 22, bio: "React and UI development enthusiast.",
        status: "BLOCKED", online: false, photo: ""
    },
    {
        userId: 3, name: "Rahul Patel", email: "rahul@gmail.com",
        profession: "Student", age: 21, bio: "Learning Java and Spring Boot.",
        status: "INACTIVE", online: false, photo: ""
    },
    {
        userId: 4, name: "Sneha Gupta", email: "sneha@gmail.com",
        profession: "Java Developer", age: 24, bio: "Passionate about software engineering.",
        status: "ACTIVE", online: true, photo: ""
    },
    {
        userId: 5, name: "Aditya Singh", email: "aditya@gmail.com",
        profession: "UI/UX Designer", age: 25, bio: "Creating user-friendly experiences.",
        status: "ACTIVE", online: false, photo: ""
    },
    {
        userId: 6, name: "Neha Jain", email: "neha@gmail.com",
        profession: "Student", age: 22, bio: "Exploring full-stack development.",
        status: "INACTIVE", online: false, photo: ""
    },
    {
        userId: 7, name: "Rohan Mehta", email: "rohan@gmail.com",
        profession: "Backend Developer", age: 26, bio: "Working with APIs and databases.",
        status: "ACTIVE", online: true, photo: ""
    },
    {
        userId: 8, name: "Ananya Rao", email: "ananya@gmail.com",
        profession: "Frontend Developer", age: 23, bio: "Building responsive web applications.",
        status: "BLOCKED", online: false, photo: ""
    }
];

export default function ManageUsers() {
    const { darkmode } = useContext(themeContext);
    const [users, setUsers] = useState(initialUsers);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [professionFilter, setProfessionFilter] = useState("ALL");
    const [sortBy, setSortBy] = useState("name");
    const [sortDirection, setSortDirection] = useState("ASC");
    const [selectedUsers, setSelectedUsers] = useState([]);
    const [selectionMode, setSelectionMode] = useState(false);
    const [page, setPage] = useState(1);

    const [modal, setModal] = useState({
        show: false,
        title: "",
        message: "",
        action: null
    });

    const filteredUsers = useMemo(() => {
        let result = users.filter(user => {
            const searchMatch =
                user.name.toLowerCase().includes(search.toLowerCase()) ||
                user.email.toLowerCase().includes(search.toLowerCase());

            const statusMatch =
                statusFilter === "ALL" || user.status === statusFilter;

            const professionMatch =
                professionFilter === "ALL" || user.profession === professionFilter;

            return searchMatch && statusMatch && professionMatch;
        });

        result.sort((a, b) => {
            let first = a[sortBy];
            let second = b[sortBy];

            if (typeof first === "string") {
                first = first.toLowerCase();
                second = second.toLowerCase();
            }

            if (first < second) return sortDirection === "ASC" ? -1 : 1;
            if (first > second) return sortDirection === "ASC" ? 1 : -1;
            return 0;
        });

        return result;
    }, [users, search, statusFilter, professionFilter, sortBy, sortDirection]);

    const totalPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));

    const currentUsers = filteredUsers.slice(
        (page - 1) * PAGE_SIZE,
        page * PAGE_SIZE
    );

    const stats = {
        blocked: users.filter(user => user.status === "BLOCKED").length,
        total: users.length,
        inactive: users.filter(user => user.status === "INACTIVE").length,
        online: users.filter(user => user.online && user.status === "ACTIVE").length
    };

    const clearSelection = () => {
        setSelectedUsers([]);
        setSelectionMode(false);
    };

    const resetFilters = () => {
        setSearch("");
        setStatusFilter("ALL");
        setProfessionFilter("ALL");
        setSortBy("name");
        setSortDirection("ASC");
        setPage(1);
        clearSelection();
    };

    const updateFilter = (setter, value) => {
        setter(value);
        setPage(1);
        clearSelection();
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
        currentUsers.length > 0 &&
        currentUsers.every(user => selectedUsers.includes(user.userId));

    const toggleSelectAll = () => {
        const currentIds = currentUsers.map(user => user.userId);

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

    const selectedRecords = users.filter(user =>
        selectedUsers.includes(user.userId)
    );

    const hasUnblockedUsers = selectedRecords.some(
        user => user.status !== "BLOCKED"
    );

    const hasBlockedUsers = selectedRecords.some(
        user => user.status === "BLOCKED"
    );

    const openConfirmation = (action) => {
        const messages = {
            BLOCK: {
                title: "Block Users",
                message: `Are you sure you want to block ${selectedUsers.length} selected user(s)?`
            },
            UNBLOCK: {
                title: "Unblock Users",
                message: `Are you sure you want to unblock the selected blocked user(s)?`
            },
            DELETE: {
                title: "Delete Users",
                message: `Are you sure you want to delete ${selectedUsers.length} selected user(s)? This action cannot be undone.`
            }
        };

        setModal({
            show: true,
            title: messages[action].title,
            message: messages[action].message,
            action
        });
    };

    const confirmAction = () => {
        const action = modal.action;

        if (action === "DELETE") {
            setUsers(prev =>
                prev.filter(user => !selectedUsers.includes(user.userId))
            );
        } else if (action === "BLOCK") {
            setUsers(prev =>
                prev.map(user =>
                    selectedUsers.includes(user.userId) &&
                    user.status !== "BLOCKED"
                        ? { ...user, status: "BLOCKED", online: false }
                        : user
                )
            );
        } else if (action === "UNBLOCK") {
            setUsers(prev =>
                prev.map(user =>
                    selectedUsers.includes(user.userId) &&
                    user.status === "BLOCKED"
                        ? { ...user, status: "ACTIVE" }
                        : user
                )
            );
        }

        setModal({
            show: false,
            title: "",
            message: "",
            action: null
        });

        clearSelection();
    };

    const changePage = (newPage) => {
        if (newPage < 1 || newPage > totalPages) return;
        setPage(newPage);
        clearSelection();
    };

    const getInitials = (name) =>
        name.split(" ").map(part => part[0]).join("").slice(0, 2).toUpperCase();

    const getStatusClass = (status) => {
        switch (status) {
            case "ACTIVE": return "bg-success-subtle text-success";
            case "INACTIVE": return "bg-secondary-subtle text-secondary";
            case "BLOCKED": return "bg-danger-subtle text-danger";
            default: return "bg-light text-dark";
        }
    };

    return (
        <div className={`manage-users-page container-fluid p-3 p-md-4 ${darkmode ? "manage-users-dark" : ""}`}>

            {/* Page Header */}
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
                <div>
                    <h3 className="fw-bold mb-1">Manage Users</h3>
                    <p className="text-muted mb-0">
                        Manage and monitor registered users.
                    </p>
                </div>
                <span className="badge bg-primary-subtle text-primary fs-6 px-3 py-2">
                    {users.length} Users
                </span>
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
                                <p className="text-muted mb-1 small">Online Users</p>
                                <h4 className="fw-bold mb-0">{stats.online}</h4>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Search and Filters */}
            <div className="card border-0 shadow-sm mb-4">
                <div className="card-body">
                    <div className="row g-3 align-items-end">

                        <div className="col-12 col-lg-4">
                            <label className="form-label fw-semibold">Search Users</label>
                            <div className="input-group">
                                <span className="input-group-text bg-body">
                                    <i className="bi bi-search"></i>
                                </span>
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Search by name or email..."
                                    value={search}
                                    onChange={e => updateFilter(setSearch, e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="col-6 col-lg-2">
                            <label className="form-label fw-semibold">Status</label>
                            <select
                                className="form-select"
                                value={statusFilter}
                                onChange={e => updateFilter(setStatusFilter, e.target.value)}
                            >
                                <option value="ALL">All Status</option>
                                <option value="ACTIVE">Active</option>
                                <option value="INACTIVE">Inactive</option>
                                <option value="BLOCKED">Blocked</option>
                            </select>
                        </div>

                        <div className="col-6 col-lg-2">
                            <label className="form-label fw-semibold">Profession</label>
                            <select
                                className="form-select"
                                value={professionFilter}
                                onChange={e => updateFilter(setProfessionFilter, e.target.value)}
                            >
                                <option value="ALL">All Professions</option>
                                {[...new Set(users.map(user => user.profession))].sort().map(profession => (
                                    <option key={profession} value={profession}>
                                        {profession}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="col-8 col-lg-2">
                            <label className="form-label fw-semibold">Sort By</label>
                            <select
                                className="form-select"
                                value={sortBy}
                                onChange={e => updateFilter(setSortBy, e.target.value)}
                            >
                                <option value="name">Name</option>
                                <option value="age">Age</option>
                                <option value="profession">Profession</option>
                            </select>
                        </div>

                        <div className="col-4 col-lg-2">
                            <label className="form-label fw-semibold">Order</label>
                            <select
                                className="form-select"
                                value={sortDirection}
                                onChange={e => updateFilter(setSortDirection, e.target.value)}
                            >
                                <option value="ASC">Ascending</option>
                                <option value="DESC">Descending</option>
                            </select>
                        </div>

                        <div className="col-12 text-end">
                            <button
                                className="btn btn-outline-secondary btn-sm"
                                onClick={resetFilters}
                            >
                                <i className="bi bi-arrow-counterclockwise me-1"></i>
                                Reset Filters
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
                        Showing {currentUsers.length} of {filteredUsers.length} users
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
                        <div className="d-flex align-items-center gap-2">
                            <input
                                type="checkbox"
                                className="form-check-input mt-0"
                                checked={allCurrentSelected}
                                onChange={toggleSelectAll}
                                disabled={currentUsers.length === 0}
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
                                disabled={!hasUnblockedUsers}
                                onClick={() => openConfirmation("BLOCK")}
                            >
                                <i className="bi bi-lock-fill me-1"></i>
                                Block
                            </button>

                            <button
                                className="btn btn-success btn-sm"
                                disabled={!hasBlockedUsers}
                                onClick={() => openConfirmation("UNBLOCK")}
                            >
                                <i className="bi bi-unlock-fill me-1"></i>
                                Unblock
                            </button>

                            <button
                                className="btn btn-danger btn-sm"
                                disabled={selectedUsers.length === 0}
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
                {currentUsers.length > 0 ? currentUsers.map(user => (
                    <div className="col-12 col-md-6" key={user.userId}>
                        <div
                            className={`card border-0 shadow-sm h-100 manage-user-card ${
                                selectedUsers.includes(user.userId) ? "manage-user-selected" : ""
                            }`}
                            onDoubleClick={() => handleCardDoubleClick(user.userId)}
                            title="Double-click to select user"
                        >
                            <div className="card-body">
                                <div className="d-flex align-items-start gap-3">

                                    {selectionMode && (
                                        <input
                                            type="checkbox"
                                            className="form-check-input mt-2"
                                            checked={selectedUsers.includes(user.userId)}
                                            onChange={() => toggleUser(user.userId)}
                                            onClick={e => e.stopPropagation()}
                                        />
                                    )}

                                    <div className="manage-user-avatar flex-shrink-0">
                                        {user.photo ? (
                                            <img src={user.photo} alt={user.name} />
                                        ) : (
                                            getInitials(user.name)
                                        )}
                                    </div>

                                    <div className="flex-grow-1 min-width-0">
                                        <div className="d-flex flex-wrap justify-content-between align-items-start gap-2">
                                            <div>
                                                <h6 className="fw-bold mb-1">{user.name}</h6>
                                                <p className="text-muted small mb-1 text-break">
                                                    {user.email}
                                                </p>
                                            </div>
                                            <span className={`badge rounded-pill ${getStatusClass(user.status)}`}>
                                                {user.status}
                                            </span>
                                        </div>

                                        <p className="small mb-2">
                                            <i className="bi bi-briefcase me-2 text-primary"></i>
                                            {user.profession}
                                            <span className="mx-2 text-muted">|</span>
                                            <i className="bi bi-person me-1 text-primary"></i>
                                            {user.age} years
                                        </p>

                                        <p className="text-muted small mb-2">
                                            {user.bio}
                                        </p>

                                        <div className="d-flex align-items-center gap-2">
                                            <span className={`manage-online-dot ${user.online && user.status === "ACTIVE" ? "online" : ""}`}></span>
                                            <small className="text-muted">
                                                {user.online && user.status === "ACTIVE" ? "Online" : "Offline"}
                                            </small>
                                        </div>
                                    </div>
                                </div>

                                {selectionMode && (
                                    <div className="text-muted small mt-3 pt-2 border-top">
                                        <i className="bi bi-check2-square me-1"></i>
                                        Click checkbox to select or deselect
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )) : (
                    <div className="col-12">
                        <div className="card border-0 shadow-sm text-center py-5">
                            <i className="bi bi-people fs-1 text-muted"></i>
                            <h6 className="fw-bold mt-3">No users found</h6>
                            <p className="text-muted mb-0">
                                Try changing your search or filter criteria.
                            </p>
                        </div>
                    </div>
                )}
            </div>

            {/* Pagination */}
            {filteredUsers.length > 0 && (
                <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mt-4">
                    <small className="text-muted">
                        Page {page} of {totalPages}
                    </small>

                    <nav aria-label="User pagination">
                        <ul className="pagination pagination-sm mb-0">
                            <li className={`page-item ${page === 1 ? "disabled" : ""}`}>
                                <button
                                    className="page-link"
                                    onClick={() => changePage(page - 1)}
                                    disabled={page === 1}
                                >
                                    Previous
                                </button>
                            </li>

                            {Array.from({ length: totalPages }, (_, index) => index + 1).map(number => (
                                <li
                                    className={`page-item ${page === number ? "active" : ""}`}
                                    key={number}
                                >
                                    <button
                                        className="page-link"
                                        onClick={() => changePage(number)}
                                    >
                                        {number}
                                    </button>
                                </li>
                            ))}

                            <li className={`page-item ${page === totalPages ? "disabled" : ""}`}>
                                <button
                                    className="page-link"
                                    onClick={() => changePage(page + 1)}
                                    disabled={page === totalPages}
                                >
                                    Next
                                </button>
                            </li>
                        </ul>
                    </nav>
                </div>
            )}

            {/* Existing Reusable Modal */}
            <Modal
                show={modal.show}
                title={modal.title}
                message={modal.message}
                type="error"
                darkmode={darkmode}
                confirmText={modal.action === "DELETE" ? "Delete" : "Confirm"}
                cancelText="Cancel"
                onClose={() => setModal(prev => ({ ...prev, show: false }))}
                onConfirm={confirmAction}
            />
        </div>
    );
}
