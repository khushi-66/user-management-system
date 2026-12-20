

import { Link, useNavigate } from "react-router-dom";
import lightLogo from "../assets/CareerPiolet.png";
import Modal from "../components/Modal";
import { useState } from "react";
import { useUser } from "../components/UserProvider";
import { useAdmin } from "../components/AdminProvider";
import axiosInstance from "../api/axiosInstance";

export default function ChangePassword() {
    const {
        user,
        fetchNotifications,
        updateUnReadNotifications,
        updateUser
    } = useUser();

    const {
        admin,
        fetchNotifications: fetchAdminNotifications,
        updateUnReadNotifications: updateAdminUnReadNotifications,
        updateAdmin
    } = useAdmin();

    const navigate = useNavigate();

    // Current tab ke authenticated account ko identify karo.
    const isAdmin = admin?.role === "ADMIN" && !user?.id;

    const currentAccount = isAdmin ? admin : user;

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [showModal, setShowModal] = useState(false);
    const [modaldata, setModalData] = useState({
        title: "",
        message: "",
        type: ""
    });

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!currentAccount?.id) {
            setModalData({
                title: "Error",
                message: "User session not found. Please login again.",
                type: "error"
            });
            setShowModal(true);
            return;
        }

        if (!password || !confirmPassword) {
            setModalData({
                title: "Error",
                message: "Please fill all fields.",
                type: "error"
            });
            setShowModal(true);
            return;
        }

        if (password !== confirmPassword) {
            setModalData({
                title: "Error",
                message: "Password and confirm password do not match.",
                type: "error"
            });
            setShowModal(true);
            return;
        }

        try {
            const resp = await axiosInstance.post("/change-password", {
                password,
                userId: currentAccount.id
            });
         console.log("CHANGE PASSWORD RESPONSE:", resp.data);
            if (resp.data?.Status === "success") {
                setPassword("");
                setConfirmPassword("");

                if (isAdmin) {
                    updateAdmin({
                        passwordChangeRequired: false
                    });

                    await fetchAdminNotifications();

                    if (resp.data.unReadNotifications !== undefined) {
                        updateAdminUnReadNotifications(
                            resp.data.unReadNotifications
                        );
                    }
                } else {
                    updateUser({
                        passwordChangeRequired: false
                    });

                    await fetchNotifications();

                    if (resp.data.unReadNotifications !== undefined) {
                        updateUnReadNotifications(
                            resp.data.unReadNotifications
                        );
                    }
                }

                setModalData({
                    title: "Success",
                    message: resp.data.message || "Password changed successfully.",
                    type: "success"
                });
                setShowModal(true);
            } else {
                setModalData({
                    title: "Error",
                    message: resp.data?.message || "Unable to change password.",
                    type: "error"
                });
                setShowModal(true);
            }
        } catch (error) {
            setModalData({
                title: "Error",
                message: error.response?.data?.message ||
                    "Something went wrong. Please try again.",
                type: "error"
            });
            setShowModal(true);
        }
    };

    const handleModalClose = () => {
        setShowModal(false);

        if (modaldata.type === "success") {
            if (isAdmin) {
                navigate("/admin", { replace: true });
            } else if (user?.phoneVerificationStatus !== "VERIFIED") {
                navigate("/user/profile", { replace: true });
            } else {
                navigate("/user", { replace: true });
            }
        }
    };

    return (
        <>
            <div className="container-fluid min-vh-100 d-flex align-items-center justify-content-center">
                <div className="row w-100 justify-content-center">
                    <div className="col-12 col-sm-10 col-md-7 col-lg-5 col-xl-4">
                        <div className="card shadow p-4">
                            <div className="text-center mb-4">
                                <Link to="/">
                                    <img
                                        src={lightLogo}
                                        alt="Logo"
                                        style={{
                                            width: "150px",
                                            objectFit: "contain"
                                        }}
                                    />
                                </Link>

                                <h4 className="mt-3">Change Password</h4>
                                <p className="text-muted">
                                    Please create your new password.
                                </p>
                            </div>

                            <form onSubmit={handleSubmit}>
                                <div className="mb-3">
                                    <label className="form-label">
                                        New Password
                                    </label>

                                    <div className="input-group">
                                        <input
                                            type={showPassword ? "text" : "password"}
                                            className="form-control"
                                            value={password}
                                            onChange={(e) =>
                                                setPassword(e.target.value)
                                            }
                                            placeholder="Enter new password"
                                            required
                                        />

                                        <button
                                            type="button"
                                            className="btn btn-outline-secondary"
                                            onClick={() =>
                                                setShowPassword(!showPassword)
                                            }
                                        >
                                            {showPassword ? "Hide" : "Show"}
                                        </button>
                                    </div>
                                </div>

                                <div className="mb-3">
                                    <label className="form-label">
                                        Confirm Password
                                    </label>

                                    <div className="input-group">
                                        <input
                                            type={showConfirmPassword ? "text" : "password"}
                                            className="form-control"
                                            value={confirmPassword}
                                            onChange={(e) =>
                                                setConfirmPassword(e.target.value)
                                            }
                                            placeholder="Confirm new password"
                                            required
                                        />

                                        <button
                                            type="button"
                                            className="btn btn-outline-secondary"
                                            onClick={() =>
                                                setShowConfirmPassword(
                                                    !showConfirmPassword
                                                )
                                            }
                                        >
                                            {showConfirmPassword ? "Hide" : "Show"}
                                        </button>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    className="btn btn-primary w-100"
                                >
                                    Change Password
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>

            <Modal
                show={showModal}
                onClose={handleModalClose}
                onOk={handleModalClose}
                title={modaldata.title}
                message={modaldata.message}
                type={modaldata.type}
                okText="OK"
            />
        </>
    );
}
