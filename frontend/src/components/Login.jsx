
import { useState } from "react";
import Modal from "./Modal";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import lightLogo from "../assets/CareerPiolet.png";
import { resetSessionExpiredState } from "../api/axiosInstance";
import { useUser } from "./UserProvider";
import { useAdmin } from "./AdminProvider";

export default function Login() {
  const{ user, setUser, clearUser, updateUser , aiResponse, setAiResponse, updateAIResponse} = useUser();
    const navigate = useNavigate();
const{admin, setAdmin, clearAdmin, updateAdmin} = useAdmin();
    const [showmodal, setShowModal] = useState(false);

    const [modaldata, setModalData] = useState({
        type: "success",
        msg: "",
        title: ""
    });

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);

    

    // Close modal and navigate after successful login
    const handleModalClose = () => {

    setShowModal(false);

    if (modaldata.title === "Login Successful") {

        if (user?.role === "USER") {

    if (user.passwordChangeRequired) {
        navigate("/user/change-password", { replace: true });
    }

    else if (user.phoneVerificationStatus !== "VERIFIED") {
        navigate("/user/profile", { replace: true });
    }
    else {
        navigate("/user", { replace: true });
    }

}
       
    }

     if (modaldata.title === "Welcome Back, Admin!") { 
        if (admin?.role === "ADMIN") {
            console.log("Navigating to admin dashboard...");
            console.log("Admin data:", admin);
            navigate("/admin", { replace: true });
        }
    }
};

    // Field validation
    const handlevalidate = (field, value) => {

        if (field === "email") {

            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (!value.trim()) {
                setModalData({
                    type: "error",
                    msg: "Email cannot be empty. Please enter your email address.",
                    title: "Validation Error"
                });

                setShowModal(true);
                return false;
            }

            if (!emailRegex.test(value)) {
                setModalData({
                    type: "error",
                    msg: "The email address you entered is invalid.",
                    title: "Validation Error"
                });

                setShowModal(true);
                return false;
            }
        }

        if (field === "password" && !value) {

            setModalData({
                type: "error",
                msg: "Password cannot be empty. Please enter your password.",
                title: "Validation Error"
            });

            setShowModal(true);
            return false;
        }

        return true;
    };

    // Handle Login
    const handleLogin = async (e) => {
       e.preventDefault();
    // Validate fields before API call
        if (!handlevalidate("email", email)) return;
       if (!handlevalidate("password", password)) return;
       try {
         setLoading(true);
const resp = await axios.post( "http://localhost:9090/signin",
                {
                    email: email.trim(),
                    password: password
                }
            );
 console.log("Login response :  ", resp.data);
          if (resp.data.status === "success") {
               resetSessionExpiredState();
                  if (resp.data.role === "USER") {

                const loggedInUser = {

                    id: resp.data.userId,
                    name: resp.data.username,
                    role: resp.data.role,
                    emailVerificationStatus:resp.data.emailVerificationStatus,
                    phoneVerificationStatus:resp.data.phoneVerificationStatus,
                    passwordChangeRequired: resp.data.passwordChangeRequired ?? false,
                    status: resp.data.accountStatus,
                    phone: resp.data.phone,
                    email: resp.data.email,
                    lastLogin: resp.data.lastLogin,
                    loginTime:resp.data.loginTime,
                    logId: resp.data.logId || null,
                    unReadNotifications: resp.data.unreadNotifications || 0,
                    educations: resp.data.userEducations || [],
                    profile: {
                        profileId:
                            resp.data.userProfile?.profileId || null,

                        bio:
                            resp.data.userProfile?.bio || "",

                        profession:
                            resp.data.userProfile?.profession || "",

                        dob:
                            resp.data.userProfile?.dob || null,

                        age:
                            resp.data.userProfile?.age || null,

                        address:
                            resp.data.userProfile?.address || "",
                        
                        careerInterests:
                            resp.data.userProfile?.careerInterests || "",
                        
                        skills:
                            resp.data.userProfile?.skills || [],

                        profileUrl:
                            resp.data.userProfile?.profileUrl || ""
                    }
                };
                // Save login data
               sessionStorage.removeItem("token");
sessionStorage.removeItem("user");
sessionStorage.removeItem("aiResponse");

sessionStorage.setItem("token", resp.data.token);
sessionStorage.setItem("aiResponse", JSON.stringify(resp.data.aiResp));
sessionStorage.setItem("user", JSON.stringify(loggedInUser));

                updateUser(loggedInUser);
             updateAIResponse(resp.data.aiResp);
                // Clear input fields
                setEmail("");
                setPassword("");

                console.log("Logged-in user:", loggedInUser);
                // Success modal
                setModalData({
                    type: "success",
                    msg: `Congratulations ${
                        resp.data.username.trim().split(/\s+/)[0]
                    }! You are logged in successfully.`,
                    title: "Login Successful"
                });

                setShowModal(true);
            }
              else {
                   
                 const loggedInAdmin = {
        id: resp.data.adminId,
        name: resp.data.username,
        role: resp.data.role,

        email: resp.data.email,
        phone: resp.data.phone,

        emailVerificationStatus: resp.data.emailVerificationStatus,
        phoneVerificationStatus: resp.data.phoneVerificationStatus,
        passwordChangeRequired: resp.data.passwordChangeRequired ?? false,
        status: resp.data.accountStatus,

        totalUsers: resp.data.totalUsers || 0,
        activeUsers: resp.data.activeUsers || 0,
        blockedUsers: resp.data.blockedUsers || 0,
        deletedUsers: resp.data.deletedUsers || 0,
        inActiveUsers: resp.data.inActiveUsers || 0,
        loggedInUsers: resp.data.loggedInUsers || 0,

        lastLogin: resp.data.lastLogin,
        loginTime: resp.data.loginTime,
        logId: resp.data.logId || null,
        unReadContactMessageCount:
    resp.data.unReadContactMessageCount || 0,
        unreadNotifications: resp.data.unreadNotifications || 0,
        educations: resp.data.userEducations || [],
                    profile: {
                        profileId:
                            resp.data.userProfile?.profileId || null,

                        bio:
                            resp.data.userProfile?.bio || "",

                        profession:
                            resp.data.userProfile?.profession || "",

                        dob:
                            resp.data.userProfile?.dob || null,

                        age:
                            resp.data.userProfile?.age || null,

                        address:
                            resp.data.userProfile?.address || "",
                        
                        careerInterests:
                            resp.data.userProfile?.careerInterests || "",
                        
                        skills:
                            resp.data.userProfile?.skills || [],

                        profileUrl:
                            resp.data.userProfile?.profileUrl || ""
                    },
        profilePercentage: resp.data.profilePercentage || 0
    };

   sessionStorage.removeItem("token");
sessionStorage.removeItem("user");

sessionStorage.setItem("token", resp.data.token);
sessionStorage.setItem("user", JSON.stringify(loggedInAdmin));

                  updateAdmin(loggedInAdmin);
             
                // Clear input fields
                setEmail("");
                setPassword("");
  console.log("Logged-in user:", loggedInAdmin);
            // Success modal
                setModalData({
                    type: "success",
                    msg: "You have successfully logged in to the Admin Dashboard. Manage users, monitor activities, and track system performance from here.",
                    title: "Welcome Back, Admin!"
                });

                setShowModal(true);
            }
                

            } else {

                console.log(
                    "Login failed:",
                    resp.data.responseMsg
                );

                setModalData({
                    type: "error",
                    msg: resp.data.responseMsg || "Login failed.",
                    title: "Login Failed"
                });

                setShowModal(true);
            }

        } catch (err) {

            let message = "Something went wrong. Please try again.";

            if (err.response) {

                message =
                    err.response.data?.message ||
                    err.response.data?.responseMsg ||
                    "Invalid email or password.";

            } else if (err.request) {

                message =
                    "Unable to connect to the server. Please check your internet connection.";

            }

            console.log("Login error:", err);

            setModalData({
                type: "error",
                title: "Login Failed",
                msg: message
            });

            setShowModal(true);

        } finally {

            setLoading(false);

        }
    };

    return (
        <>
            <div className="container-fluid min-vh-100 d-flex justify-content-center align-items-center bg-light py-4">

                {/* Popup Modal */}
                <Modal
                    show={showmodal}
                    onClose={handleModalClose}
                    title={modaldata.title}
                    message={modaldata.msg}
                    type={modaldata.type}
                    darkmode={false}
                />

                {/* Login Card */}
                <div
                    className="card shadow p-4 w-100"
                    style={{
                        maxWidth: "480px",
                        borderRadius: "12px"
                    }}
                >

                    {/* Logo */}
                    <Link
                        to="/"
                        className="navbar-brand d-flex justify-content-start mb-3"
                    >
                        <img
                            style={{ height: "50px" }}
                            src={lightLogo}
                            alt="Logo"
                        />
                    </Link>

                    <h2 className="text-dark text-center mb-4">
                        Login
                    </h2>

                    <form onSubmit={handleLogin}>

                        {/* Email */}
                        <div className="mb-3">

                            <label
                                htmlFor="email"
                                className="form-label"
                            >
                                Email
                            </label>

                            <input
                                id="email"
                                name="email"
                                type="email"
                                required
                                value={email}
                                onChange={(e) =>
                                    setEmail(e.target.value)
                                }
                                className="form-control"
                                placeholder="Enter your email"
                            />

                        </div>

                        {/* Password */}
                        <div className="mb-3">

                            <label
                                htmlFor="password"
                                className="form-label"
                            >
                                Password
                            </label>

                            <input
                                id="password"
                                type="password"
                                name="password"
                                required
                                className="form-control"
                                value={password}
                                placeholder="Enter your password"
                                onChange={(e) =>
                                    setPassword(e.target.value)
                                }
                            />

                        </div>

                        {/* Login Button */}
                        <div className="d-grid mt-4">

                            <button
                                disabled={loading}
                                type="submit"
                                className="btn btn-primary"
                            >

                                {loading ? (
                                    <>
                                        <span className="spinner-border spinner-border-sm me-2"></span>
                                        Logging in...
                                    </>
                                ) : (
                                    "Login"
                                )}

                            </button>

                        </div>

                        {/* Forgot Password */}
                        <div className="d-flex justify-content-start mt-3">

                            <Link
                                to="/forgot-password"
                                className="link-primary link-offset-2 link-underline-opacity-25 link-underline-opacity-100-hover"
                            >
                                Forgot Password?
                            </Link>

                        </div>

                        {/* Signup */}
                        <div className="mt-3">

                            Don't have an account?

                            <Link
                                to="/signup"
                                className="fs-6 ms-2 link-primary link-underline-opacity-0 link-underline-opacity-100-hover"
                            >
                                Create Account
                            </Link>

                        </div>

                    </form>

                </div>

            </div>
        </>
    );
}
