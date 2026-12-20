import { useContext, useEffect, useState } from "react";
import UserNavbar from "../pages/UserNavbar";
import Footer from "../pages/Footer";
import { themeContext } from "./ThemeProvider";
import { Outlet, useLocation } from "react-router-dom";
import { useUser } from "./UserProvider";
import SessionManager from "./SessionManager";

export default function Userdashboard() {

    const {
        user,
        fetchNotifications,
        notifications,
        aiResponse,
        refreshAIResponse
    } = useUser();

    const [profileCompletion, setProfileCompletion] = useState(0);
    const [loadingAI, setLoadingAI] = useState(true);

    const { darkmode } = useContext(themeContext);
    const location = useLocation();

    // Theme classes
    const cardTheme = darkmode
        ? "bg-dark text-white border-secondary"
        : "bg-white text-dark";

    const mutedText = darkmode ? "text-light" : "text-secondary";

    // Fetch dashboard data
    useEffect(() => {
        fetchNotifications();

        const loadAIResponse = async () => {
            try {
                await refreshAIResponse();
            } finally {
                setLoadingAI(false);
            }
        };

        loadAIResponse();

    }, []);

    // Profile completion calculation
    const calculateProfileCompletion = (profile) => {

        if (!profile) return 0;

        const fields = [
            profile.dob,
            profile.address,
            profile.profileUrl,
            profile.bio,
            profile.profession,
            profile.age
        ];

        const completedFields = fields.filter(
            field =>
                field !== null &&
                field !== undefined &&
                String(field).trim() !== ""
        ).length;

        return Math.round(
            (completedFields / fields.length) * 100
        );
    };

    useEffect(() => {

        setProfileCompletion(
            calculateProfileCompletion(user?.profile)
        );

    }, [user?.profile]);

    // Notification count
    const unreadNotifications = Number(
        user?.unReadNotifications ?? 0
    );

    const totalNotifications = notifications?.length ?? 0;

    // Last login formatter
    const getLastLogin = (dateTime) => {

        if (!dateTime) {
            return {
                date: "No login history",
                time: ""
            };
        }

        const date = new Date(dateTime);

        if (Number.isNaN(date.getTime())) {
            return {
                date: "Unavailable",
                time: ""
            };
        }

        return {
            date: date.toLocaleDateString("en-IN", {
                weekday: "short",
                day: "numeric",
                month: "short",
                year: "numeric"
            }),

            time: date.toLocaleTimeString("en-IN", {
                hour: "2-digit",
                minute: "2-digit",
                hour12: true
            })
        };
    };

    const lastLogin = getLastLogin(user?.lastLogin);

    // Reusable section heading
    const SectionHeading = ({ icon, title, subtitle }) => (
        <div className="mb-4">
            <h4 className="fw-bold mb-1">
                <i className={`${icon} text-primary me-2`}></i>
                {title}
            </h4>
            {subtitle && (
                <p className={`small mb-0 ${mutedText}`}>
                    {subtitle}
                </p>
            )}
        </div>
    );

    // Reusable list item
    const InsightList = ({ items, icon, color = "primary" }) => {

        if (!items?.length) {
            return (
                <p className={mutedText}>
                    No information available.
                </p>
            );
        }

        return (
            <ul className="list-unstyled mb-0">

                {items.map((item, index) => (

                    <li
                        key={index}
                        className="d-flex align-items-start mb-3"
                    >
                        <i
                            className={`bi ${icon} text-${color} me-3 mt-1`}
                        ></i>

                        <span>{item}</span>
                    </li>

                ))}

            </ul>
        );
    };

    // Dashboard home
    const isDashboardHome = location.pathname === "/user";

    return (
        <div
            className={`container-fluid min-vh-100 d-flex flex-column ${
                darkmode ? "bg-black text-white" : "bg-light text-dark"
            }`}
        >
          
            {/* Navbar */}
            <UserNavbar />

            {isDashboardHome ? (

                <main className="flex-grow-1">

                    {/* Welcome Header */}
                    <div className="container pt-4 pb-2">

                        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">

                            <div>
                                <h2 className="fw-bold mb-1">
                                    Welcome back, {user?.name || "User"}!
                                </h2>

                                <p className={mutedText}>
                                    Here's your personalized dashboard and career overview.
                                </p>
                            </div>

                            <span className="badge bg-primary-subtle text-primary px-3 py-2 fs-6">
                                <i className="bi bi-stars me-2"></i>
                                AI Powered Dashboard
                            </span>

                        </div>

                    </div>


                    {/* AI Profile Summary */}
                    <div className="container mt-3">

                        <div className={`card border-0 shadow-sm rounded-4 ${cardTheme}`}>

                            <div className="card-body p-4 p-md-5">

                                <div className="text-center">

                                    <div className="mb-3">
                                        <span className="bg-primary bg-opacity-10 text-primary rounded-circle d-inline-flex align-items-center justify-content-center"
                                            style={{ width: "60px", height: "60px" }}>
                                            <i className="bi bi-stars fs-2"></i>
                                        </span>
                                    </div>

                                    <h4 className="fw-bold mb-3">
                                        AI Profile Summary
                                    </h4>

                                    {loadingAI ? (

                                        <div className="py-3">
                                            <div className="spinner-border spinner-border-sm text-primary"></div>
                                            <p className={`mt-2 mb-0 ${mutedText}`}>
                                                Loading your AI profile summary...
                                            </p>
                                        </div>

                                    ) : (

                                        <p className={`fs-6 mb-3 ${mutedText}`}>
                                            {aiResponse?.profileSummary ||
                                                "Complete your profile to receive personalized AI career insights."}
                                        </p>

                                    )}

                                    {aiResponse?.generatedAt && (

                                        <span className={`small ${mutedText}`}>
                                            <i className="bi bi-clock me-1"></i>
                                            Last generated:{" "}
                                            {new Date(
                                                aiResponse.generatedAt
                                            ).toLocaleString("en-IN")}
                                        </span>

                                    )}

                                </div>

                            </div>
                        </div>

                    </div>


                    {/* Dashboard Statistics Cards */}
                    <div className="container mt-4">

                        <div className="row justify-content-center g-4">

                            {/* Profile Completion */}
                            <div className="col-12 col-md-6 col-lg-4">

                                <div className={`card h-100 border-0 shadow-sm rounded-4 ${cardTheme}`}>

                                    <div className="card-body p-4 text-center">

                                        <div className="text-primary mb-3">
                                            <i className="bi bi-person-badge fs-1"></i>
                                        </div>

                                        <h6 className="fw-semibold">
                                            Profile Completion
                                        </h6>

                                        <h2 className="fw-bold text-primary my-3">
                                            {profileCompletion}%
                                        </h2>

                                        <div
                                            className="progress rounded-pill"
                                            style={{ height: "9px" }}
                                        >
                                            <div
                                                className="progress-bar progress-bar-striped"
                                                role="progressbar"
                                                style={{
                                                    width: `${profileCompletion}%`
                                                }}
                                            ></div>
                                        </div>

                                        <p className={`small mt-3 mb-0 ${mutedText}`}>
                                            {profileCompletion === 100
                                                ? "Your profile is complete!"
                                                : "Complete your profile to improve your AI insights."}
                                        </p>

                                    </div>
                                </div>
                            </div>


                            {/* Notifications */}
                            <div className="col-12 col-md-6 col-lg-4">

                                <div className={`card h-100 border-0 shadow-sm rounded-4 ${cardTheme}`}>

                                    <div className="card-body p-4 text-center">

                                        <div className="text-primary mb-3">
                                            <i className="bi bi-bell fs-1"></i>
                                        </div>

                                        <h6 className="fw-semibold">
                                            Notifications
                                        </h6>

                                        <h2 className="fw-bold text-primary my-3">
                                            {unreadNotifications}
                                        </h2>

                                        <p className="mb-1">
                                            Unread Notifications
                                        </p>

                                        <p className={`small mb-0 ${mutedText}`}>
                                            Total: {totalNotifications} notifications
                                        </p>

                                    </div>
                                </div>
                            </div>


                            {/* Last Login */}
                            <div className="col-12 col-md-6 col-lg-4">

                                <div className={`card h-100 border-0 shadow-sm rounded-4 ${cardTheme}`}>

                                    <div className="card-body p-4 text-center">

                                        <div className="text-primary mb-3">
                                            <i className="bi bi-clock-history fs-1"></i>
                                        </div>

                                        <h6 className="fw-semibold">
                                            Last Login
                                        </h6>

                                        <h5 className="fw-bold mt-3">
                                            {lastLogin.date}
                                        </h5>

                                        <p className={`small mb-0 ${mutedText}`}>
                                            {lastLogin.time
                                                ? `At ${lastLogin.time}`
                                                : "Login time unavailable"}
                                        </p>

                                    </div>
                                </div>
                            </div>

                        </div>

                    </div>


                    {/* AI Career Insights */}
                    <div className="container mt-5 mb-5">

                        <div className="text-center mb-4">

                            <span className="badge bg-primary-subtle text-primary px-3 py-2 mb-2">
                                PERSONALIZED AI ANALYSIS
                            </span>

                            <h2 className="fw-bold">
                                <i className="bi bi-robot text-primary me-2"></i>
                                AI Career Insights
                            </h2>

                            <p className={mutedText}>
                                Discover your strengths, career opportunities and areas for improvement.
                            </p>

                        </div>


                        {loadingAI ? (

                            <div className="text-center py-5">
                                <div className="spinner-border text-primary"></div>
                                <p className={`mt-3 ${mutedText}`}>
                                    Preparing your career insights...
                                </p>
                            </div>

                        ) : !aiResponse ? (

                            <div className={`card border-0 shadow-sm rounded-4 ${cardTheme}`}>
                                <div className="card-body text-center py-5">

                                    <i className="bi bi-robot fs-1 text-primary"></i>

                                    <h5 className="fw-bold mt-3">
                                        AI Insights Not Available
                                    </h5>

                                    <p className={mutedText}>
                                        Your personalized career analysis will appear here once generated.
                                    </p>

                                </div>
                            </div>

                        ) : (

                            <>

                                {/* Overall Assessment */}
                                <div className={`card border-0 shadow-sm rounded-4 mb-4 ${cardTheme}`}>

                                    <div className="card-body p-4">

                                        <SectionHeading
                                            icon="bi-clipboard-data"
                                            title="Overall Assessment"
                                            subtitle="AI evaluation of your professional profile"
                                        />

                                        <p className="mb-0 lh-lg">
                                            {aiResponse.overallAssessment ||
                                                "Assessment not available."}
                                        </p>

                                    </div>
                                </div>


                                {/* Career Recommendations */}
                                <div className="mb-5">

                                    <SectionHeading
                                        icon="bi-briefcase"
                                        title="Recommended Career Paths"
                                        subtitle="Career roles aligned with your current skills and experience"
                                    />

                                    <div className="row g-3">

                                        {aiResponse.careerRecommendations?.map(
                                            (career, index) => (

                                                <div
                                                    className="col-12 col-sm-6 col-lg-3"
                                                    key={index}
                                                >

                                                    <div className={`card h-100 border-0 shadow-sm rounded-4 ${cardTheme}`}>

                                                        <div className="card-body p-4 text-center">

                                                            <div className="text-primary mb-3">
                                                                <i className="bi bi-person-workspace fs-2"></i>
                                                            </div>

                                                            <h6 className="fw-bold mb-0">
                                                                {career}
                                                            </h6>

                                                        </div>

                                                    </div>

                                                </div>

                                            )
                                        )}

                                    </div>

                                </div>


                                {/* Strengths and Skill Gaps */}
                                <div className="row g-4 mb-5">

                                    {/* Strengths */}
                                    <div className="col-12 col-lg-6">

                                        <div className={`card h-100 border-0 shadow-sm rounded-4 ${cardTheme}`}>

                                            <div className="card-body p-4">

                                                <SectionHeading
                                                    icon="bi-award"
                                                    title="Key Strengths"
                                                    subtitle="Your strongest professional capabilities"
                                                />

                                                <InsightList
                                                    items={aiResponse.keyStrengths}
                                                    icon="bi-check-circle-fill"
                                                    color="success"
                                                />

                                            </div>
                                        </div>

                                    </div>


                                    {/* Skill Gaps */}
                                    <div className="col-12 col-lg-6">

                                        <div className={`card h-100 border-0 shadow-sm rounded-4 ${cardTheme}`}>

                                            <div className="card-body p-4">

                                                <SectionHeading
                                                    icon="bi-lightning-charge"
                                                    title="Skills to Improve"
                                                    subtitle="Technologies and areas to focus on next"
                                                />

                                                <InsightList
                                                    items={aiResponse.skillGaps}
                                                    icon="bi-arrow-up-circle-fill"
                                                    color="warning"
                                                />

                                            </div>
                                        </div>

                                    </div>

                                </div>


                                {/* Learning Roadmap */}
                                <div className={`card border-0 shadow-sm rounded-4 mb-5 ${cardTheme}`}>

                                    <div className="card-body p-4 p-md-5">

                                        <SectionHeading
                                            icon="bi-signpost-split"
                                            title="Personalized Learning Roadmap"
                                            subtitle="Recommended steps to strengthen your technical profile"
                                        />

                                        <div className="row g-4">

                                            {aiResponse.learningRoadmap?.map(
                                                (step, index) => (

                                                    <div
                                                        className="col-12 col-md-6"
                                                        key={index}
                                                    >

                                                        <div className="d-flex align-items-start">

                                                            <span className="badge bg-primary rounded-circle me-3 p-2">
                                                                {index + 1}
                                                            </span>

                                                            <div>
                                                                <h6 className="fw-semibold mb-1">
                                                                    Step {index + 1}
                                                                </h6>

                                                                <p className={`mb-0 ${mutedText}`}>
                                                                    {step}
                                                                </p>
                                                            </div>

                                                        </div>

                                                    </div>

                                                )
                                            )}

                                        </div>

                                    </div>
                                </div>


                                {/* Project Recommendations */}
                                <div className="mb-5">

                                    <SectionHeading
                                        icon="bi-code-square"
                                        title="Recommended Projects"
                                        subtitle="Practical projects to strengthen your portfolio"
                                    />

                                    <div className="row g-3">

                                        {aiResponse.projectRecommendations?.map(
                                            (project, index) => (

                                                <div
                                                    className="col-12 col-md-6 col-lg-4"
                                                    key={index}
                                                >

                                                    <div className={`card h-100 border-0 shadow-sm rounded-4 ${cardTheme}`}>

                                                        <div className="card-body p-4">

                                                            <div className="text-primary mb-3">
                                                                <i className="bi bi-folder2-open fs-2"></i>
                                                            </div>

                                                            <h6 className="fw-bold">
                                                                Project {index + 1}
                                                            </h6>

                                                            <p className={`small mb-0 ${mutedText}`}>
                                                                {project}
                                                            </p>

                                                        </div>

                                                    </div>

                                                </div>

                                            )
                                        )}

                                    </div>

                                </div>


                                {/* Career Suggestions */}
                                <div className={`card border-0 shadow-sm rounded-4 mb-4 ${cardTheme}`}>

                                    <div className="card-body p-4">

                                        <SectionHeading
                                            icon="bi-lightbulb"
                                            title="Career Suggestions"
                                            subtitle="Actionable recommendations for your career growth"
                                        />

                                        <InsightList
                                            items={aiResponse.careerSuggestions}
                                            icon="bi-check2-circle"
                                            color="primary"
                                        />

                                    </div>
                                </div>


                                {/* AI Status */}
                                <div className="text-end">

                                    <span className={`small ${mutedText}`}>
                                        <i className="bi bi-shield-check text-success me-1"></i>
                                        AI Insights Status:{" "}
                                        {aiResponse.insightsStatus || "Available"}
                                    </span>

                                </div>

                            </>

                        )}

                    </div>

                </main>

            ) : (

                <main className="flex-grow-1">
                    <Outlet />
                </main>

            )}

            {/* Footer */}
            <div className="mt-auto">
                <Footer />
            </div>

        </div>
    );
}
