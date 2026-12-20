
import { useNavigate } from "react-router-dom";
import { useUser } from "../components/UserProvider";
import { useAdmin } from "../components/AdminProvider";
import { useContext, useState } from "react";
import axiosInstance from "../api/axiosInstance";
import Modal from "../components/Modal";
import { themeContext } from "../components/ThemeProvider";

export default function DeleteVerifyPassword() {

    const { darkmode } = useContext(themeContext);

    const navigate = useNavigate();

    const { user, clearUser } = useUser();
    const { admin, clearAdmin } = useAdmin();

    // Identify logged-in account
    const isAdmin = admin?.role === "ADMIN";
    const currentAccount = isAdmin ? admin : user;

    const [modaldata, setModalData] = useState({
        type: "success",
        msg: "",
        title: ""
    });

    const [showModal, setShowModal] = useState(false);
    const [oldPassword, setOldPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    // Navigate after successful account deletion
    const handleOk = () => {
        navigate("/", { replace: true });
    };

    const handleVerifyPassword = async (e) => {

        e.preventDefault();

        if (!currentAccount?.id) {
            setErrorMessage("Unable to identify your account. Please login again.");
            return;
        }

        if (!oldPassword.trim()) {
            setErrorMessage("Please enter your current password.");
            return;
        }

        try {

            setLoading(true);
            setErrorMessage("");

            const response = await axiosInstance.post(
                "/verify-old-password",
                {
                    oldPassword: oldPassword,
                    userId: currentAccount.id
                }
            );

            if (response.data.Status === "success") {

                // Delete account after successful password verification
                const resp = await axiosInstance.delete(
                    `/delete-account/${currentAccount.id}`
                );

                if (resp.data.Status === "success") {

                    // Clear correct provider
                    if (isAdmin) {
                        clearAdmin();
                    } else {
                        clearUser();
                    }

                    setOldPassword("");

                    setModalData({
                        type: "success",
                        msg: "Your account has been successfully deleted. We're sorry to see you go.",
                        title: "Account Deleted"
                    });

                    setShowModal(true);

                } else {

                    setModalData({
                        type: "error",
                        msg: resp.data.Message ||
                            "Your account has not been deleted.",
                        title: "Account Deletion Failed"
                    });

                    setShowModal(true);
                }

            } else {

                setErrorMessage(
                    response.data.Message ||
                    "Incorrect password. Please try again."
                );
            }

        } catch (error) {

            console.error("Account deletion error:", error);

            setErrorMessage(
                error.response?.data?.Message ||
                error.response?.data?.message ||
                "Incorrect password. Please try again."
            );

        } finally {

            setLoading(false);
        }
    };

    return (

        <>
            <Modal
                show={showModal}
                onClose={() => setShowModal(false)}
                title={modaldata.title}
                message={modaldata.msg}
                type={modaldata.type}
                darkmode={darkmode}
                onOk={handleOk}
            />

            <div
                className="container d-flex align-items-center justify-content-center py-5"
                style={{ minHeight: "75vh" }}
            >

                <div
                    className="card shadow-sm border-0 rounded-4"
                    style={{ maxWidth: "450px", width: "100%" }}
                >

                    <div className="card-body p-4 p-md-5">

                        {/* Header */}
                        <div className="text-center mb-4">

                            <div
                                className="rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                                style={{
                                    width: "70px",
                                    height: "70px",
                                    backgroundColor: "rgba(13,110,253,0.10)"
                                }}
                            >
                                <i className="bi bi-shield-lock-fill text-primary fs-2"></i>
                            </div>

                            <h4 className="fw-bold mb-2">
                                Verify Your Password
                            </h4>

                            <p className="text-muted small mb-0">
                                For your security, please enter your current
                                password to continue.
                            </p>

                        </div>

                        {/* Form */}
                        <form onSubmit={handleVerifyPassword}>

                            <div className="mb-3">

                                <label className="form-label fw-semibold">
                                    Current Password
                                </label>

                                <div className="input-group">

                                    <input
                                        type={showPassword ? "text" : "password"}
                                        className="form-control"
                                        placeholder="Enter current password"
                                        value={oldPassword}
                                        onChange={(e) => {
                                            setOldPassword(e.target.value);
                                            setErrorMessage("");
                                        }}
                                        disabled={loading}
                                        autoComplete="current-password"
                                    />

                                    <button
                                        type="button"
                                        className="btn btn-outline-secondary"
                                        onClick={() =>
                                            setShowPassword(!showPassword)
                                        }
                                        disabled={loading}
                                    >
                                        <i
                                            className={`bi ${
                                                showPassword
                                                    ? "bi-eye-slash"
                                                    : "bi-eye"
                                            }`}
                                        ></i>
                                    </button>

                                </div>

                            </div>

                            {/* Error Message */}
                            {errorMessage && (
                                <div className="alert alert-danger py-2 small">
                                    <i className="bi bi-exclamation-circle me-2"></i>
                                    {errorMessage}
                                </div>
                            )}

                            {/* Verify Button */}
                            <button
                                type="submit"
                                className="btn btn-primary w-100 py-2 fw-semibold"
                                disabled={loading || !oldPassword}
                            >

                                {loading ? (
                                    <>
                                        <span className="spinner-border spinner-border-sm me-2"></span>
                                        Verifying...
                                    </>
                                ) : (
                                    <>
                                        Verify
                                        <i className="bi bi-arrow-right ms-2"></i>
                                    </>
                                )}

                            </button>

                        </form>

                        {/* Security Note */}
                        <div className="text-center mt-4">

                            <small className="text-muted">
                                <i className="bi bi-lock-fill me-1"></i>
                                Your password is securely verified.
                            </small>

                        </div>

                    </div>
                </div>
            </div>
        </>
    );
}
