

import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axiosInstance from "../api/axiosInstance";
import Modal from "../components/Modal";
import { useAdmin } from "../components/AdminProvider";

export default function ContactMessageDetails() {

    const [showModal, setShowModal] = useState(false);
    const [modalTitle, setModalTitle] = useState("");
    const [modalMessage, setModalMessage] = useState("");
    const [modalType, setModalType] = useState("success");
    const [modalAction, setModalAction] = useState(null);

    const { contactId } = useParams();
    const navigate = useNavigate();

    const { fetchUnreadContactMessages } = useAdmin();

    const [showReplyForm, setShowReplyForm] = useState(false);
    const [contact, setContact] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [replySubject, setReplySubject] = useState("");
    const [replyMessage, setReplyMessage] = useState("");
    const [sendingReply, setSendingReply] = useState(false);
    const [replyError, setReplyError] = useState("");
    const [replySuccess, setReplySuccess] = useState("");

    const isReplied = contact?.status === "REPLIED";

    useEffect(() => {

        const fetchContact = async () => {

            try {
                setLoading(true);
                setError("");

                const response = await axiosInstance.get(
                    `fetch-contact-message/${contactId}`
                );

                console.log("Fetched contact message:", response.data.contact);

                setContact(response.data.contact);

            } catch (err) {

                setError(
                    err.response?.data?.message ||
                    "Unable to fetch contact message."
                );

            } finally {
                setLoading(false);
            }
        };

        fetchContact();

    }, [contactId]);

    const formatDate = (date) => {

        if (!date) return "N/A";

        return new Date(date).toLocaleString("en-IN", {
            day: "2-digit",
            month: "long",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    };

    const openReplyForm = () => {

        setReplySubject(`Re: ${contact.subject}`);
        setReplyMessage("");
        setReplyError("");
        setReplySuccess("");
        setShowReplyForm(true);
    };

    const sendReply = async () => {

        try {

            setSendingReply(true);
            setReplyError("");
            setReplySuccess("");

            const response = await axiosInstance.post(
                `/reply-contact/${contactId}`,
                {
                    subject: replySubject.trim(),
                    replyMessage: replyMessage.trim()
                }
            );

            setContact(response.data.contact);
            setShowReplyForm(false);
            setReplyMessage("");

            // Refresh sidebar unread contact message count
            await fetchUnreadContactMessages();

            setModalTitle("Reply Sent Successfully");
            setModalMessage("Your reply email has been sent successfully.");
            setModalType("success");
            setModalAction(null);
            setShowModal(true);

        } catch (err) {

            setModalTitle("Reply Failed");
            setModalMessage(
                err.response?.data?.message ||
                "Unable to send reply email. Please try again."
            );
            setModalType("error");
            setModalAction(null);
            setShowModal(true);

        } finally {
            setSendingReply(false);
        }
    };

    const handleSendReply = (e) => {

        e.preventDefault();

        if (!replySubject.trim() || !replyMessage.trim()) {
            setReplyError("Subject and reply message are required.");
            return;
        }

        setModalTitle("Confirm Reply");
        setModalMessage(
            `Are you sure you want to send this reply to ${contact.email}?`
        );
        setModalType("confirm");
        setModalAction("send");
        setShowModal(true);
    };

    const statusClass = {
        UNREAD: "bg-danger",
        READ: "bg-primary",
        REPLIED: "bg-success"
    };

    if (loading) {
        return (
            <div className="container py-5 text-center">
                <div className="spinner-border text-primary"></div>
                <p className="mt-3">Loading contact message...</p>
            </div>
        );
    }

    if (error || !contact) {
        return (
            <div className="container py-5">

                <button
                    className="btn btn-outline-secondary mb-3"
                    onClick={() => navigate(-1)}
                >
                    <i className="bi bi-arrow-left me-2"></i>
                    Back
                </button>

                <div className="alert alert-danger">
                    {error || "Contact message not found."}
                </div>

            </div>
        );
    }

    return (
        <div className="container-fluid py-4">

            <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">

                <div>

                    <button
                        className="btn btn-outline-secondary btn-sm mb-3"
                        onClick={() => navigate(-1)}
                    >
                        <i className="bi bi-arrow-left me-2"></i>
                        Back to Messages
                    </button>

                    <h3 className="fw-bold mb-1">
                        Contact Message Details
                    </h3>

                    <p className="text-muted mb-0">
                        View complete information submitted by the visitor.
                    </p>

                </div>

                <span className={`badge ${statusClass[contact.status] || "bg-secondary"} px-3 py-2`}>
                    {contact.status}
                </span>

            </div>

            <div className="card border-0 shadow-sm rounded-4">

                <div className="card-body p-4">

                    <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">

                        <div>

                            <h5 className="fw-bold mb-1">
                                Message #{contact.contactId}
                            </h5>

                            <small className="text-muted">
                                Received on {formatDate(contact.createAt)}
                            </small>

                        </div>

                    </div>

                    <hr />

                    <h6 className="fw-bold mb-3">
                        Sender Information
                    </h6>

                    <div className="row g-4 mb-4">

                        <div className="col-md-4">

                            <small className="text-muted d-block mb-1">
                                Full Name
                            </small>

                            <strong>{contact.name}</strong>

                        </div>

                        <div className="col-md-4">

                            <small className="text-muted d-block mb-1">
                                Email Address
                            </small>

                            <a href={`mailto:${contact.email}`}>
                                {contact.email}
                            </a>

                        </div>

                        <div className="col-md-4">

                            <small className="text-muted d-block mb-1">
                                Phone Number
                            </small>

                            <strong>{contact.phone || "Not provided"}</strong>

                        </div>

                    </div>

                    <hr />

                    <h6 className="fw-bold mb-3">
                        Message Information
                    </h6>

                    <div className="mb-3">

                        <small className="text-muted d-block mb-1">
                            Subject
                        </small>

                        <h5 className="fw-semibold">
                            {contact.subject}
                        </h5>

                    </div>

                    <div className="bg-body-tertiary rounded-3 p-4">

                        <small className="text-muted d-block mb-2">
                            Message
                        </small>

                        <p
                            className="mb-0"
                            style={{
                                whiteSpace: "pre-wrap",
                                lineHeight: "1.8"
                            }}
                        >
                            {contact.message}
                        </p>

                    </div>

                    <div className="d-flex justify-content-end gap-2 mt-4">

                        <button
                            className="btn btn-outline-secondary"
                            onClick={() => navigate(-1)}
                        >
                            Back
                        </button>

                        <button
                            className="btn btn-primary"
                            disabled={isReplied}
                            onClick={openReplyForm}
                        >
                            <i className="bi bi-reply me-2"></i>
                            {isReplied ? "Already Replied" : "Reply"}
                        </button>

                    </div>

                    <div className="card-body">

                        {replySuccess && (
                            <div className="alert alert-success mt-3">
                                <i className="bi bi-check-circle me-2"></i>
                                {replySuccess}
                            </div>
                        )}

                        {showReplyForm && !isReplied && (

                            <div className="card border mt-4 rounded-3">

                                <div className="card-header bg-body-tertiary py-3">

                                    <h5 className="mb-0 fw-bold">
                                        <i className="bi bi-reply me-2"></i>
                                        Reply to Contact Message
                                    </h5>

                                </div>

                                <div className="card-body">

                                    {replyError && (
                                        <div className="alert alert-danger">
                                            {replyError}
                                        </div>
                                    )}

                                    <form onSubmit={handleSendReply}>

                                        <div className="mb-3">

                                            <label className="form-label fw-semibold">
                                                To
                                            </label>

                                            <input
                                                type="email"
                                                className="form-control"
                                                value={contact.email}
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
                                                onChange={(e) => setReplySubject(e.target.value)}
                                                maxLength={150}
                                                required
                                            />

                                        </div>

                                        <div className="mb-3">

                                            <label className="form-label fw-semibold">
                                                Your Reply
                                            </label>

                                            <textarea
                                                className="form-control"
                                                rows="7"
                                                placeholder="Write your reply here..."
                                                value={replyMessage}
                                                onChange={(e) => setReplyMessage(e.target.value)}
                                                maxLength={5000}
                                                required
                                            />

                                            <small className="text-muted">
                                                {replyMessage.length}/5000 characters
                                            </small>

                                        </div>

                                        <div className="d-flex justify-content-end gap-2">

                                            <button
                                                type="button"
                                                className="btn btn-outline-secondary"
                                                disabled={sendingReply}
                                                onClick={() => setShowReplyForm(false)}
                                            >
                                                Cancel
                                            </button>

                                            <button
                                                type="submit"
                                                className="btn btn-success"
                                                disabled={sendingReply || isReplied}
                                            >
                                                {sendingReply ? (
                                                    <>
                                                        <span className="spinner-border spinner-border-sm me-2"></span>
                                                        Sending...
                                                    </>
                                                ) : (
                                                    <>
                                                        <i className="bi bi-send me-2"></i>
                                                        Send Reply
                                                    </>
                                                )}
                                            </button>

                                        </div>

                                    </form>

                                </div>

                            </div>

                        )}

                    </div>

                </div>

                <Modal
                    show={showModal}
                    title={modalTitle}
                    message={modalMessage}
                    type={modalType}
                    darkmode={false}
                    confirmText="Send Reply"
                    cancelText="Cancel"
                    okText="OK"
                    onClose={() => setShowModal(false)}
                    onConfirm={
                        modalType === "confirm"
                            ? () => {
                                setShowModal(false);

                                if (modalAction === "send") {
                                    sendReply();
                                }
                            }
                            : undefined
                    }
                    onOk={() => setShowModal(false)}
                />

            </div>

        </div>
    );
}
