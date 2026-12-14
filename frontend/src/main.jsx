import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import "bootstrap-icons/font/bootstrap-icons.css";

import {
    createBrowserRouter,
    Route,
    createRoutesFromElements,
    RouterProvider
} from "react-router-dom";

import "./index.css";

import App from "./App";
import RootLayout from "./RootLayout"
import ThemeProvider from "./components/ThemeProvider";
import UserProvider from "./components/UserProvider";
import Contact from "./pages/Contact";
import About from "./pages/About";
import Features from "./pages/Features";
import Terms from "./components/Terms";

import Login from "./components/Login";
import Signup from "./components/Signup";

import { Invalid } from "./pages/Invalid";
import { Expired } from "./pages/Expired";

import { Verified } from "./pages/Verified";
import { UpdateInvalid } from "./pages/UpdateInvalid";
import ResendVerificationEmail from "./pages/ResendVerificationEmail";
import ResendUpdateVerificationEmail from "./pages/ResendUpdateVerificationMail";
import ForgotPassword from "./pages/ForgotPassword";
import {AlreadyVerified} from "./pages/AlreadyVerified";
import Notifications from "./pages/Notifications";
import ChangePassword from "./pages/ChangePassword";

import Userdashboard from "./components/Userdashboard";
import Admindashboard from "./components/Admindashboard";

import ExpiredToken from "./pages/ExpiredToken";
import InvalidToken from "./pages/InvalidToken";

import Activity from "./pages/Activity";

import Profile from "./components/Profile";
import VerifyOldPassword from "./pages/VerifyOldPassword";
import ResetPassword from "./pages/ResetPassword";
import DeleteVerifyPassword from "./pages/DeleteVerifyPassword";
import AdminProvider from "./components/AdminProvider";
import AdminProfile from "./components/AdminProfile";
import AdminNotifications from "./pages/AdminNotifications";
import AIAnalytics from "./pages/AIAnalytics";
import AdminActivity from "./pages/AdminActivity";
import ManageUsers from "./pages/ManageUsers";
import ManageRoles from "./pages/ManageRoles";
import PaymentAnalytics from "./pages/PaymentAnalytics";

const router = createBrowserRouter(
    createRoutesFromElements(

        <Route element={<RootLayout />}>

            {/* ================= HOME ================= */}

            <Route path="/" element={<App />}>

                <Route
                    path="contact"
                    element={<Contact />}
                />

                <Route
                    path="about"
                    element={<About />}
                />

                <Route
                    path="features"
                    element={<Features />}
                />

                <Route
                    path="signup"
                    element={<Signup />}
                />

                <Route
                    path="terms"
                    element={<Terms />}
                />

            </Route>


            {/* ================= AUTH ================= */}

            <Route
                path="login"
                element={<Login />}
            />

            <Route
                path="forgot-password"
                element={<ForgotPassword />}
            />

            <Route
                path="resend-verification"
                element={<ResendVerificationEmail />}
            />

            <Route
                path="resendupdate-verificationmail"
                element={<ResendUpdateVerificationEmail />}
            />

            <Route
                path="invalid-email"
                element={<Invalid />}
            />
             <Route
                path="updateinvalid-email"
                element={<UpdateInvalid />}
            />

            <Route
                path="verified-email"
                element={<Verified />}
            />

            <Route
                path="alreadyverified-email"
                element={<AlreadyVerified />}
            />

            <Route
                path="expired-email"
                element={<Expired />}
            />


            {/* ================= USER ================= */}

            <Route
                path="user"
                element={<Userdashboard />}
            >

                <Route
                    path="notifications"
                    element={<Notifications />}
                />

                <Route
                    path="/user/profile"
                    element={<Profile />}
                />

                <Route
                    path="/user/change-password"
                    element={<ChangePassword />}
                />

                  <Route
                path="/user/delete-verify-oldpassword"
                element={<DeleteVerifyPassword />}
            />

                 <Route
                path="/user/verify-old-password"
                element={<VerifyOldPassword />}
            />

                <Route
                    path="activity"
                    element={<Activity />}
                />

            </Route>


            {/* ================= OTHER ================= */}

           

            <Route
                path="admin"
                element={<Admindashboard />}
            >

                 <Route
                path="/admin/delete-verify-oldpassword"
                element={<DeleteVerifyPassword />}
            />
               <Route
                    path="/admin/profile"
                    element={<AdminProfile />}
                />
                <Route
                    path="/admin/notifications"
                    element={<Notifications />}
                />
                <Route
                    path="/admin/ai-analytics"
                    element={<AIAnalytics />}
                />
                <Route
                    path="/admin/activity"
                    element={<AdminActivity />}
                />
                <Route
                    path="/admin/roles"
                    element={<ManageRoles />}
                />
                <Route
                    path="/admin/users"
                    element={<ManageUsers />}
                />
                <Route
                    path="/admin/payment-analytics"
                    element={<PaymentAnalytics />}
                />

                <Route
                    path="/admin/change-password"
                    element={<ChangePassword />}
                />

                 <Route
                path="/admin/verify-old-password"
                element={<VerifyOldPassword />}
            /> 
                </Route>




            <Route
                    path="/reset-password"
                    element={<ResetPassword />}
                />
            <Route
                path="expired-token"
                element={<ExpiredToken />}
            />

            <Route
                path="invalid-token"
                element={<InvalidToken />}
            />

        </Route>
    )
);


createRoot(document.getElementById("root")).render(

    <StrictMode>

        <ThemeProvider>
            <AdminProvider>
             <UserProvider>
           <RouterProvider router={router} />

          </UserProvider>
            </AdminProvider>
          
           
        </ThemeProvider>

    </StrictMode>
);