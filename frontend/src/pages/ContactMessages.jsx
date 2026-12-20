


import {
    useCallback,
    useContext,
    useEffect,
    useState
} from "react";

import { themeContext } from "../components/ThemeProvider";
import Modal from "../components/Modal";
import axiosInstance from "../api/axiosInstance";
import { useNavigate } from "react-router-dom";
import { useAdmin } from "../components/AdminProvider";

export default function ContactMessage() {

    const navigate = useNavigate();

    const { darkmode } = useContext(themeContext);

    const { fetchUnreadContactMessages } = useAdmin();

    // ------------------------------------
    // CONTACT MESSAGES AND PAGINATION
    // ------------------------------------

    const [messages, setMessages] = useState([]);
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [totalElements, setTotalElements] = useState(0);

    // ------------------------------------
    // SEARCH, SORTING AND FILTER
    // ------------------------------------

    const [search, setSearch] = useState("");
    const [sortBy, setSortBy] = useState("createAt");
    const [sortDirection, setSortDirection] = useState("DESC");
    const [statusFilter, setStatusFilter] = useState("ALL");

    // ------------------------------------
    // LOADING
    // ------------------------------------

    const [loading, setLoading] = useState(false);
    const [actionLoading, setActionLoading] = useState(false);

    // ------------------------------------
    // SELECTION
    // ------------------------------------

    const [selectedMessages, setSelectedMessages] = useState([]);
    const [selectionMode, setSelectionMode] = useState(false);

    // ------------------------------------
    // MESSAGE DETAILS
    // ------------------------------------

    const [selectedMessage, setSelectedMessage] = useState(null);

    // ------------------------------------
    // REPLY FORM
    // ------------------------------------

    const [replyOpen, setReplyOpen] = useState(false);
    const [replySubject, setReplySubject] = useState("");
    const [replyMessage, setReplyMessage] = useState("");

    // ------------------------------------
    // MODAL
    // ------------------------------------

    const [modal, setModal] = useState({
        show: false,
        title: "",
        message: "",
        action: null,
        contactId: null
    });

    // ------------------------------------
    // NOTIFICATION
    // ------------------------------------

    const [notice, setNotice] = useState({
        type: "",
        message: ""
    });

    // ------------------------------------
    // FETCH CONTACT MESSAGES
    // ------------------------------------

    const fetchMessages = useCallback(async () => {

        try {

            setLoading(true);

            const response = await axiosInstance.get(
                "/contact-messages",
                {
                    params: {
                        page,
                        search: search.trim() || undefined,
                        sortBy,
                        sortDirection,
                        status: statusFilter === "ALL"
                            ? undefined
                            : statusFilter
                    }
                }
            );

            const data = response.data;

            const fetchedMessages = data.messages || [];
            const pages = data.totalPages || 0;

            const lastPage = Math.max(0, pages - 1);

            if (page > lastPage) {
                setPage(lastPage);
                return;
            }

            setMessages(fetchedMessages);
            setTotalPages(pages);
            setTotalElements(data.totalElements || 0);

            // Keep selected message updated after refresh
            setSelectedMessage(previous => {

                if (!previous) return null;

                return fetchedMessages.find(
                    item => item.contactId === previous.contactId
                ) || null;

            });

            // Remove selections which are no longer on current page
            setSelectedMessages(previous =>
                previous.filter(id =>
                    fetchedMessages.some(
                        item => item.contactId === id
                    )
                )
            );

        } catch (error) {

            console.error("Error fetching contact messages:", error);

            setMessages([]);

            setModal({
                show: true,
                title: "Error",
                message:
                    error.response?.data?.message ||
                    "Unable to fetch contact messages. Please try again.",
                action: "CLOSE",
                contactId: null
            });

        } finally {

            setLoading(false);

        }

    }, [
        page,
        search,
        sortBy,
        sortDirection,
        statusFilter
    ]);

    useEffect(() => {
        fetchMessages();
    }, [fetchMessages]);

    // ------------------------------------
    // CLEAR SELECTION
    // ------------------------------------

    const clearSelection = () => {

        setSelectedMessages([]);
        setSelectionMode(false);

    };

    // ------------------------------------
    // SELECTION
    // ------------------------------------

    const handleCardDoubleClick = (contactId) => {

        if (!selectionMode) {

            setSelectionMode(true);
            setSelectedMessages([contactId]);

        } else {

            setSelectedMessages(previous =>
                previous.includes(contactId)
                    ? previous.filter(id => id !== contactId)
                    : [...previous, contactId]
            );

        }

    };

    const toggleMessage = (contactId) => {

        setSelectedMessages(previous =>
            previous.includes(contactId)
                ? previous.filter(id => id !== contactId)
                : [...previous, contactId]
        );

    };

    const allCurrentSelected =
        messages.length > 0 &&
        messages.every(message =>
            selectedMessages.includes(message.contactId)
        );

    const toggleSelectAll = () => {

        const currentIds = messages.map(
            message => message.contactId
        );

        if (allCurrentSelected) {

            setSelectedMessages(previous =>
                previous.filter(id => !currentIds.includes(id))
            );

        } else {

            setSelectedMessages(previous =>
                [...new Set([...previous, ...currentIds])]
            );

        }

    };

    // ------------------------------------
    // SELECTED RECORDS
    // ------------------------------------

    const selectedRecords = messages.filter(message =>
        selectedMessages.includes(message.contactId)
    );

    // ------------------------------------
    // CONFIRMATION MODAL
    // ------------------------------------

    const openConfirmation = (action, contactId = null) => {

        const selectedCount = selectedMessages.length;

        const messagesMap = {

            MARK_ALL_READ: {
                title: "Mark All Messages as Read",
                message:
                    "Are you sure you want to mark all unread contact messages as read?"
            },

            MARK_READ: {
                title: "Mark Message as Read",
                message:
                    "Are you sure you want to mark this message as read?"
            },

            MARK_UNREAD: {
                title: "Mark Message as Unread",
                message:
                    "Are you sure you want to mark this message as unread?"
            },

            DELETE: {
                title: "Delete Message",
                message:
                    "Are you sure you want to permanently delete this contact message?"
            },

            BULK_DELETE: {
                title: "Delete Selected Messages",
                message:
                    `Are you sure you want to permanently delete ${selectedCount} selected message(s)?`
            }

        };

        setModal({
            show: true,
            title: messagesMap[action].title,
            message: messagesMap[action].message,
            action,
            contactId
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
            action: null,
            contactId: null
        });

    };

    // ------------------------------------
    // CONFIRM ACTION
    // ------------------------------------

    const confirmAction = async () => {

        const action = modal.action;
        const contactId = modal.contactId;

        if (action === "CLOSE") {
            closeModal();
            return;
        }

        if (!action || actionLoading) return;

        setActionLoading(true);

        try {

            // MARK ALL READ
            if (action === "MARK_ALL_READ") {

                await axiosInstance.put(
                    "/mark-allmessages-read"
                );

            }

            // MARK SINGLE MESSAGE READ
            else if (action === "MARK_READ") {

                await axiosInstance.put(
                    `/mark-msg-read/${contactId}`
                );

            }

            // MARK SINGLE MESSAGE UNREAD
            else if (action === "MARK_UNREAD") {

                await axiosInstance.put(
                    `/mark-msg-unread/${contactId}`
                );

            }

            // DELETE SINGLE MESSAGE
            else if (action === "DELETE") {

                await axiosInstance.delete(
                    `/delete-msg/${contactId}`
                );

                if (selectedMessage?.contactId === contactId) {
                    setSelectedMessage(null);
                    setReplyOpen(false);
                }

            }

            // BULK DELETE
            else if (action === "BULK_DELETE") {

                await axiosInstance.delete(
                    "/delete-contacts",
                    {
                        data: selectedMessages
                    }
                );

                if (
                    selectedMessage &&
                    selectedMessages.includes(selectedMessage.contactId)
                ) {
                    setSelectedMessage(null);
                    setReplyOpen(false);
                }

                clearSelection();

            }

            // REFRESH UNREAD CONTACT MESSAGE COUNT
            await fetchUnreadContactMessages();

            setModal({
                show: false,
                title: "",
                message: "",
                action: null,
                contactId: null
            });

            setNotice({
                type: "success",
                message:
                    action === "MARK_ALL_READ"
                        ? "All unread messages marked as read."
                        : action === "MARK_READ"
                            ? "Message marked as read."
                            : action === "MARK_UNREAD"
                                ? "Message marked as unread."
                                : action === "DELETE"
                                    ? "Message deleted successfully."
                                    : "Selected messages deleted successfully."
            });

            await fetchMessages();

        } catch (error) {

            console.error("Contact message action failed:", error);

            setModal({
                show: true,
                title: "Action Failed",
                message:
                    error.response?.data?.message ||
                    error.message ||
                    "Something went wrong. Please try again.",
                action: "CLOSE",
                contactId: null
            });

            await fetchMessages();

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
    // STATUS FILTER
    // ------------------------------------

    const handleStatusFilter = (value) => {

        setStatusFilter(value);
        setPage(0);
        clearSelection();

    };

    // ------------------------------------
    // RESET FILTERS
    // ------------------------------------

    const resetFilters = () => {

        setSearch("");
        setSortBy("createAt");
        setSortDirection("DESC");
        setStatusFilter("ALL");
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
    // VIEW MESSAGE
    // ------------------------------------

    const handleViewMessage = (message) => {

        setSelectedMessage(message);
        setReplyOpen(false);
        setReplySubject("");
        setReplyMessage("");
        setNotice({
            type: "",
            message: ""
        });

    };

    // ------------------------------------
    // REPLY FORM
    // ------------------------------------

    const openReplyForm = () => {

        if (!selectedMessage) return;

        setReplySubject(
            `Re: ${selectedMessage.subject || ""}`
        );

        setReplyMessage("");
        setReplyOpen(true);

    };

    const handleReplySubmit = (event) => {

        event.preventDefault();

        // Reply API is not implemented yet.
        setNotice({
            type: "warning",
            message:
                "Reply API is not connected yet. Your reply has not been sent."
        });

    };

    // ------------------------------------
    // DATE FORMAT
    // ------------------------------------

    const formatDate = (dateValue) => {

        if (!dateValue) return "Not available";

        const date = new Date(dateValue);

        if (Number.isNaN(date.getTime())) {
            return "Not available";
        }

        return date.toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });

    };

    // ------------------------------------
    // STATUS BADGE
    // ------------------------------------

    const getStatusClass = (status) => {

        switch (status) {

            case "UNREAD":
                return "bg-danger-subtle text-danger";

            case "READ":
                return "bg-primary-subtle text-primary";

            case "REPLIED":
                return "bg-success-subtle text-success";

            default:
                return "bg-secondary-subtle text-secondary";

        }

    };

    // ------------------------------------
    // STATUS LABEL
    // ------------------------------------

    const getStatusLabel = (status) => {

        switch (status) {

            case "UNREAD":
                return "Unread";

            case "READ":
                return "Read";

            case "REPLIED":
                return "Replied";

            default:
                return status || "Unknown";

        }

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
    // UI
    // ------------------------------------

    return (

        <div className={`container-fluid p-3 p-md-4 ${
            darkmode ? "manage-users-dark" : ""
        }`}>

            {/* PAGE HEADER */}

            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">

                <div>
                    <h3 className="fw-bold mb-1">
                        Contact Messages
                    </h3>

                    <p className="text-muted mb-0">
                        Manage and respond to messages received from users.
                    </p>
                </div>

                <span className="badge bg-primary-subtle text-primary fs-6 px-3 py-2">
                    {totalElements} Messages
                </span>

            </div>

            {/* NOTIFICATION */}

            {notice.message && (
                <div className={`alert ${
                    notice.type === "success"
                        ? "alert-success"
                        : notice.type === "warning"
                            ? "alert-warning"
                            : "alert-danger"
                } alert-dismissible fade show`} role="alert">

                    {notice.message}

                    <button
                        type="button"
                        className="btn-close"
                        onClick={() => setNotice({
                            type: "",
                            message: ""
                        })}
                    ></button>

                </div>
            )}

            {/* SEARCH AND FILTERS */}

            <div className="card border-0 shadow-sm mb-4">

                <div className="card-body">

                    <div className="row g-3 align-items-end">

                        {/* SEARCH */}

                        <div className="col-12 col-lg-4">

                            <label className="form-label fw-semibold">
                                Search Messages
                            </label>

                            <div className="input-group">

                                <span className="input-group-text bg-body">
                                    <i className="bi bi-search"></i>
                                </span>

                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Search name, email, subject or message..."
                                    value={search}
                                    onChange={e =>
                                        handleSearch(e.target.value)
                                    }
                                />

                            </div>

                        </div>

                        {/* STATUS FILTER */}

                        <div className="col-6 col-lg-2">

                            <label className="form-label fw-semibold">
                                Status
                            </label>

                            <select
                                className="form-select"
                                value={statusFilter}
                                onChange={e =>
                                    handleStatusFilter(e.target.value)
                                }
                            >
                                <option value="ALL">All Messages</option>
                                <option value="UNREAD">Unread</option>
                                <option value="READ">Read</option>
                                <option value="REPLIED">Replied</option>
                            </select>

                        </div>

                        {/* SORT BY */}

                        <div className="col-6 col-lg-2">

                            <label className="form-label fw-semibold">
                                Sort By
                            </label>

                            <select
                                className="form-select"
                                value={sortBy}
                                onChange={e =>
                                    handleSortBy(e.target.value)
                                }
                            >
                                <option value="createAt">
                                    Recently Received
                                </option>
                                <option value="name">Name</option>
                                <option value="email">Email</option>
                                <option value="subject">Subject</option>
                            </select>

                        </div>

                        {/* ORDER */}

                        <div className="col-6 col-lg-2">

                            <label className="form-label fw-semibold">
                                Order
                            </label>

                            <select
                                className="form-select"
                                value={sortDirection}
                                onChange={e =>
                                    handleSortDirection(e.target.value)
                                }
                            >
                                <option value="ASC">Ascending</option>
                                <option value="DESC">Descending</option>
                            </select>

                        </div>

                        {/* RESET */}

                        <div className="col-6 col-lg-2">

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

            {/* MESSAGE LIST HEADER */}

            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">

                <div>

                    <h5 className="fw-bold mb-1">
                        Messages List
                    </h5>

                    <small className="text-muted">
                        Showing {messages.length} of {totalElements} messages
                    </small>

                </div>

                <div className="d-flex flex-wrap align-items-center gap-2">

                    <button
                        className="btn btn-outline-primary btn-sm"
                        disabled={actionLoading}
                        onClick={() =>
                            openConfirmation("MARK_ALL_READ")
                        }
                    >
                        <i className="bi bi-envelope-open me-1"></i>
                        Mark All Read
                    </button>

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

            </div>

            {/* SELECTION ACTIONS */}

            {selectionMode && (

                <div className="card border-primary mb-3">

                    <div className="card-body d-flex flex-wrap align-items-center justify-content-between gap-3">

                        <div className="d-flex flex-wrap align-items-center gap-2">

                            <input
                                type="checkbox"
                                className="form-check-input mt-0"
                                checked={allCurrentSelected}
                                onChange={toggleSelectAll}
                                disabled={messages.length === 0}
                            />

                            <span className="fw-semibold">
                                Select All (Current Page)
                            </span>

                            <span className="badge bg-primary">
                                {selectedMessages.length} Selected
                            </span>

                        </div>

                        <button
                            className="btn btn-danger btn-sm"
                            disabled={
                                selectedMessages.length === 0 ||
                                actionLoading
                            }
                            onClick={() =>
                                openConfirmation("BULK_DELETE")
                            }
                        >
                            <i className="bi bi-trash me-1"></i>
                            Delete Selected
                        </button>

                    </div>

                </div>

            )}

            {/* CONTACT MESSAGE CARDS */}

            <div className="row g-3">

                {loading ? (

                    <div className="col-12">

                        <div className="card border-0 shadow-sm text-center py-5">

                            <div
                                className="spinner-border text-primary mx-auto"
                                role="status"
                            ></div>

                            <p className="text-muted mt-3 mb-0">
                                Loading contact messages...
                            </p>

                        </div>

                    </div>

                ) : messages.length > 0 ? (

                    messages.map(message => (

                        <div
                            className="col-12 col-xl-6"
                            key={message.contactId}
                        >

                            <div
                                className={`card border-0 shadow-sm h-100 ${
                                    selectedMessages.includes(message.contactId)
                                        ? "border border-primary"
                                        : ""
                                }`}
                                onDoubleClick={() =>
                                    handleCardDoubleClick(message.contactId)
                                }
                                title="Double-click to select message"
                            >

                                <div className="card-body">

                                    {/* MESSAGE HEADER */}

                                    <div className="d-flex align-items-start gap-3">

                                        {selectionMode && (

                                            <input
                                                type="checkbox"
                                                className="form-check-input mt-2"
                                                checked={selectedMessages.includes(
                                                    message.contactId
                                                )}
                                                onChange={() =>
                                                    toggleMessage(message.contactId)
                                                }
                                                onClick={e =>
                                                    e.stopPropagation()
                                                }
                                            />

                                        )}

                                        {/* INITIALS */}

                                        <div
                                            className="rounded-circle bg-primary-subtle text-primary d-flex align-items-center justify-content-center flex-shrink-0 fw-bold"
                                            style={{
                                                width: "48px",
                                                height: "48px"
                                            }}
                                        >
                                            {getInitials(message.name)}
                                        </div>

                                        {/* SENDER DETAILS */}

                                        <div className="flex-grow-1 min-width-0">

                                            <div className="d-flex flex-wrap justify-content-between align-items-start gap-2">

                                                <div>

                                                    <h6 className="fw-bold mb-1">
                                                        {message.name}
                                                    </h6>

                                                    <p className="text-muted small mb-1 text-break">
                                                        <i className="bi bi-envelope me-1"></i>
                                                        {message.email}
                                                    </p>

                                                    {message.phone && (

                                                        <p className="text-muted small mb-0">
                                                            <i className="bi bi-telephone me-1"></i>
                                                            {message.phone}
                                                        </p>

                                                    )}

                                                </div>

                                                <span className={`badge rounded-pill ${getStatusClass(message.status)}`}>
                                                    {getStatusLabel(message.status)}
                                                </span>

                                            </div>

                                        </div>

                                    </div>

                                    {/* SUBJECT */}

                                    <div className="mt-3 pt-3 border-top">

                                        <h6 className="fw-semibold mb-2">
                                            {message.subject}
                                        </h6>

                                        <p
                                            className="text-muted mb-2"
                                            style={{
                                                whiteSpace: "pre-wrap",
                                                overflowWrap: "anywhere"
                                            }}
                                        >
                                            {message.message?.length > 160
                                                ? `${message.message.substring(0, 160)}...`
                                                : message.message}
                                        </p>

                                        <small className="text-muted">
                                            <i className="bi bi-clock me-1"></i>
                                            {formatDate(message.createAt)}
                                        </small>

                                    </div>

                                    {/* ACTION BUTTONS */}

                                    <div className="d-flex flex-wrap justify-content-end gap-2 mt-3 pt-3 border-top">

                                        <button
                                            className="btn btn-sm btn-primary"
                                            onClick={() =>
                                                navigate(`/admin/contact-messages/${message.contactId}`)
                                            }
                                        >
                                            <i className="bi bi-eye me-1"></i>
                                            View
                                        </button>

                                        {message.status === "UNREAD" && (

                                            <button
                                                type="button"
                                                className="btn btn-outline-success btn-sm"
                                                disabled={actionLoading}
                                                onClick={() =>
                                                    openConfirmation(
                                                        "MARK_READ",
                                                        message.contactId
                                                    )
                                                }
                                            >
                                                <i className="bi bi-envelope-open me-1"></i>
                                                Mark Read
                                            </button>

                                        )}

                                        {message.status === "READ" && (

                                            <button
                                                type="button"
                                                className="btn btn-outline-warning btn-sm"
                                                disabled={actionLoading}
                                                onClick={() =>
                                                    openConfirmation(
                                                        "MARK_UNREAD",
                                                        message.contactId
                                                    )
                                                }
                                            >
                                                <i className="bi bi-envelope me-1"></i>
                                                Mark Unread
                                            </button>

                                        )}

                                        <button
                                            type="button"
                                            className="btn btn-outline-danger btn-sm"
                                            disabled={actionLoading}
                                            onClick={() =>
                                                openConfirmation(
                                                    "DELETE",
                                                    message.contactId
                                                )
                                            }
                                        >
                                            <i className="bi bi-trash me-1"></i>
                                            Delete
                                        </button>

                                    </div>

                                </div>

                            </div>

                        </div>

                    ))

                ) : (

                    <div className="col-12">

                        <div className="card border-0 shadow-sm text-center py-5">

                            <i className="bi bi-chat-square-text fs-1 text-muted"></i>

                            <h6 className="fw-bold mt-3">
                                No Messages Found
                            </h6>

                            <p className="text-muted mb-0">
                                Try changing your search or filter criteria.
                            </p>

                        </div>

                    </div>

                )}

            </div>

            {/* PAGINATION */}

            {!loading && totalPages > 0 && (

                <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mt-4">

                    <small className="text-muted">
                        Page {page + 1} of {totalPages}
                    </small>

                    <nav aria-label="Contact message pagination">

                        <ul className="pagination pagination-sm mb-0">

                            <li className={`page-item ${
                                page === 0 ? "disabled" : ""
                            }`}>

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

            {/* SELECTED MESSAGE DETAILS */}

            {selectedMessage && (

                <div className="card border-0 shadow-sm mt-4">

                    <div className="card-header bg-body d-flex flex-wrap justify-content-between align-items-center gap-2 py-3">

                        <h5 className="fw-bold mb-0">
                            <i className="bi bi-envelope-paper me-2 text-primary"></i>
                            Message Details
                        </h5>

                        <button
                            className="btn btn-outline-secondary btn-sm"
                            onClick={() => {
                                setSelectedMessage(null);
                                setReplyOpen(false);
                            }}
                        >
                            <i className="bi bi-x-lg me-1"></i>
                            Close
                        </button>

                    </div>

                    <div className="card-body">

                        {/* SENDER INFORMATION */}

                        <div className="row g-3 mb-3">

                            <div className="col-12 col-md-6">

                                <small className="text-muted d-block">
                                    Sender Name
                                </small>

                                <strong>
                                    {selectedMessage.name}
                                </strong>

                            </div>

                            <div className="col-12 col-md-6">

                                <small className="text-muted d-block">
                                    Email Address
                                </small>

                                <strong className="text-break">
                                    {selectedMessage.email}
                                </strong>

                            </div>

                            <div className="col-12 col-md-6">

                                <small className="text-muted d-block">
                                    Phone Number
                                </small>

                                <strong>
                                    {selectedMessage.phone || "Not provided"}
                                </strong>

                            </div>

                            <div className="col-12 col-md-6">

                                <small className="text-muted d-block">
                                    Received At
                                </small>

                                <strong>
                                    {formatDate(selectedMessage.createAt)}
                                </strong>

                            </div>

                        </div>

                        <hr />

                        {/* FULL MESSAGE */}

                        <div className="mb-4">

                            <small className="text-muted d-block mb-1">
                                Subject
                            </small>

                            <h6 className="fw-bold">
                                {selectedMessage.subject}
                            </h6>

                            <small className="text-muted d-block mb-2">
                                Full Message
                            </small>

                            <div
                                className="p-3 rounded border"
                                style={{
                                    whiteSpace: "pre-wrap",
                                    overflowWrap: "anywhere",
                                    minHeight: "120px"
                                }}
                            >
                                {selectedMessage.message}
                            </div>

                        </div>

                        {/* REPLY BUTTON */}

                        {!replyOpen && (

                            <div className="d-flex justify-content-end">

                                <button
                                    className="btn btn-primary"
                                    onClick={openReplyForm}
                                >
                                    <i className="bi bi-reply-fill me-1"></i>
                                    Reply
                                </button>

                            </div>

                        )}

                        {/* REPLY FORM */}

                        {replyOpen && (

                            <div className="border rounded p-3 mt-3">

                                <h6 className="fw-bold mb-3">
                                    <i className="bi bi-send me-2 text-primary"></i>
                                    Compose Reply
                                </h6>

                                <form onSubmit={handleReplySubmit}>

                                    <div className="mb-3">

                                        <label className="form-label fw-semibold">
                                            To
                                        </label>

                                        <input
                                            type="email"
                                            className="form-control"
                                            value={selectedMessage.email || ""}
                                            readOnly
                                        />

                                    </div>

                                    <div className="mb-3">

                                        <label className="form-label fw-semibold">
                                            Subject
                                        </label>

                                        <input
                                            type="text"
                                            className="form-control"
                                            value={replySubject}
                                            onChange={e =>
                                                setReplySubject(e.target.value)
                                            }
                                            required
                                            maxLength={200}
                                        />

                                    </div>

                                    <div className="mb-3">

                                        <label className="form-label fw-semibold">
                                            Reply Message
                                        </label>

                                        <textarea
                                            className="form-control"
                                            rows="7"
                                            placeholder="Write your reply here..."
                                            value={replyMessage}
                                            onChange={e =>
                                                setReplyMessage(e.target.value)
                                            }
                                            required
                                        ></textarea>

                                    </div>

                                    <div className="d-flex flex-wrap justify-content-end gap-2">

                                        <button
                                            type="button"
                                            className="btn btn-outline-secondary"
                                            onClick={() => setReplyOpen(false)}
                                        >
                                            Cancel
                                        </button>

                                        <button
                                            type="submit"
                                            className="btn btn-primary"
                                        >
                                            <i className="bi bi-send me-1"></i>
                                            Send Reply
                                        </button>

                                    </div>

                                </form>

                            </div>

                        )}

                    </div>

                </div>

            )}

            {/* REUSABLE CONFIRMATION MODAL */}

            <Modal
                show={modal.show}
                title={modal.title}
                message={modal.message}
                type="confirm"
                darkmode={darkmode}
                confirmText={
                    actionLoading
                        ? "Please wait..."
                        : modal.action === "DELETE" ||
                          modal.action === "BULK_DELETE"
                            ? "Delete"
                            : modal.action === "MARK_READ" ||
                              modal.action === "MARK_ALL_READ"
                                ? "Mark Read"
                                : modal.action === "MARK_UNREAD"
                                    ? "Mark Unread"
                                    : "OK"
                }
                cancelText="Cancel"
                onClose={closeModal}
                onConfirm={confirmAction}
            />

        </div>

    );

}
