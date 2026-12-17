
import { useContext } from "react";
import { themeContext } from "../components/ThemeProvider";
import "../css/features.css";

export default function Features() {

    const { darkmode } = useContext(themeContext);

    const userFeatures = [
        {
            icon: "bi-person-plus",
            title: "User Registration",
            desc: "Create an account with secure registration and verification."
        },
        {
            icon: "bi-phone",
            title: "Phone Verification",
            desc: "Verify registered phone numbers using OTP authentication."
        },
        {
            icon: "bi-envelope-check",
            title: "Email Verification",
            desc: "Verify email addresses and maintain account security."
        },
        {
            icon: "bi-box-arrow-in-right",
            title: "Secure Login",
            desc: "Authenticate users using JWT-based authentication."
        },
        {
            icon: "bi-key",
            title: "Forgot Password",
            desc: "Reset account passwords through OTP verification."
        },
        {
            icon: "bi-person-circle",
            title: "Profile Management",
            desc: "View and update personal and professional information."
        },
        {
            icon: "bi-mortarboard",
            title: "Education Management",
            desc: "Add, view and manage educational qualifications."
        },
        {
            icon: "bi-camera",
            title: "Profile Photo",
            desc: "Upload and update profile pictures securely."
        },
        {
            icon: "bi-box-arrow-right",
            title: "Secure Logout",
            desc: "End authenticated sessions securely."
        },
        {
            icon: "bi-person-x",
            title: "Account Management",
            desc: "Manage account status and account-related operations."
        }
    ];

    const aiFeatures = [
        {
            icon: "bi-person-lines-fill",
            title: "AI Profile Summary",
            desc: "Generate an AI-powered summary based on profile and education details."
        },
        {
            icon: "bi-stars",
            title: "Key Strengths",
            desc: "Discover strengths based on available profile information."
        },
        {
            icon: "bi-compass",
            title: "Career Recommendations",
            desc: "Explore career paths aligned with your skills and interests."
        },
        {
            icon: "bi-graph-down-arrow",
            title: "Skill Gap Analysis",
            desc: "Identify skills that can help you move towards your career goals."
        },
        {
            icon: "bi-map",
            title: "Learning Roadmap",
            desc: "Get a structured roadmap for improving your professional skills."
        },
        {
            icon: "bi-code-square",
            title: "Project Recommendations",
            desc: "Discover project ideas to strengthen practical knowledge."
        },
        {
            icon: "bi-lightbulb",
            title: "Career Suggestions",
            desc: "Receive AI-generated suggestions for professional development."
        },
        {
            icon: "bi-clipboard-check",
            title: "Overall Assessment",
            desc: "Get an overall assessment of your career profile."
        }
    ];

    const securityFeatures = [
        {
            icon: "bi-shield-lock",
            title: "JWT Authentication",
            desc: "Secure API access using JSON Web Tokens."
        },
        {
            icon: "bi-person-lock",
            title: "Role-Based Authorization",
            desc: "Control access according to assigned user roles."
        },
        {
            icon: "bi-shield-check",
            title: "Protected Routes",
            desc: "Restrict access to authorized application pages."
        },
        {
            icon: "bi-hourglass-split",
            title: "Rate Limiting",
            desc: "Limit repeated failed login attempts within a defined time window."
        },
        {
            icon: "bi-exclamation-octagon",
            title: "Login Attempt Tracking",
            desc: "Record unsuccessful login attempts and their reasons."
        },
        {
            icon: "bi-clock-history",
            title: "Session Management",
            desc: "Track login sessions, logout activity and user activity."
        },
        {
            icon: "bi-ui-checks",
            title: "Form Validation",
            desc: "Apply client-side and server-side validation."
        },
        {
            icon: "bi-exclamation-circle",
            title: "Error Handling",
            desc: "Handle authentication and application errors consistently."
        }
    ];

    const adminFeatures = [
        {
            icon: "bi-speedometer2",
            title: "Admin Dashboard",
            desc: "Access a centralized dashboard for administrative operations."
        },
        {
            icon: "bi-people",
            title: "User Management",
            desc: "View and manage registered user accounts."
        },
        {
            icon: "bi-person-check",
            title: "Account Status Management",
            desc: "Manage active, inactive, blocked and deleted user statuses."
        },
        {
            icon: "bi-bar-chart",
            title: "Dashboard Statistics",
            desc: "View total, active, inactive, blocked and logged-in user counts."
        },
        {
            icon: "bi-bell",
            title: "Admin Notifications",
            desc: "Receive notifications about important user and account activities."
        },
        {
            icon: "bi-clock-history",
            title: "Login History",
            desc: "Monitor user login sessions and logout information."
        },
        {
            icon: "bi-shield-exclamation",
            title: "Login Monitoring",
            desc: "Review failed login attempts and suspicious authentication activity."
        }
    ];

    const managementFeatures = [
        {
            icon: "bi-bell",
            title: "Notification System",
            desc: "Create and manage notifications with read and unread status."
        },
        {
            icon: "bi-person-check",
            title: "Account Verification Status",
            desc: "Track email and phone verification independently."
        },
        {
            icon: "bi-database-check",
            title: "Database Management",
            desc: "Store and manage user, profile, education and AI insight records."
        },
        {
            icon: "bi-arrow-repeat",
            title: "Session Activity Tracking",
            desc: "Update user activity during an active session."
        }
    ];

    const uiFeatures = [
        {
            icon: "bi-moon-stars",
            title: "Dark and Light Theme",
            desc: "Switch between dark mode and light mode."
        },
        {
            icon: "bi-phone",
            title: "Responsive Design",
            desc: "Access the application across desktop, tablet and mobile devices."
        },
        {
            icon: "bi-grid",
            title: "Reusable Components",
            desc: "Maintain a modular interface using reusable React components."
        },
        {
            icon: "bi-layout-text-window",
            title: "Interactive Dashboard",
            desc: "Navigate through organized user and admin dashboard sections."
        }
    ];

    const techStack = [
        "Java",
        "Spring Boot",
        "Spring Security",
        "Spring Data JPA",
        "Hibernate",
        "Spring AI",
        "Google Gemini",
        "React",
        "JavaScript",
        "Bootstrap",
        "MySQL",
        "JWT",
        "Axios",
        "Maven"
    ];

    const renderSection = (title, subtitle, features, iconColor = "") => (
        <section className="features-section mb-5">

            <div className="features-section-heading mb-4">
                <h3>{title}</h3>
                <p>{subtitle}</p>
            </div>

            <div className="row g-4">
                {features.map((feature, index) => (
                    <div className="col-12 col-md-6 col-lg-3" key={index}>
                        <div className={`feature-card h-100 ${
                            darkmode ? "feature-card-dark" : ""
                        }`}>

                            <div className={`feature-icon ${iconColor}`}>
                                <i className={`bi ${feature.icon}`}></i>
                            </div>

                            <h6>{feature.title}</h6>
                            <p>{feature.desc}</p>

                        </div>
                    </div>
                ))}
            </div>

        </section>
    );

    return (
        <div className={`features-page ${darkmode ? "features-dark" : ""}`}>

            <div className="container py-5">

                {/* HEADER */}
                <div className="features-header text-center mb-5">

                    <span className="features-tag">
                        <i className="bi bi-stars me-2"></i>
                        Explore CareerPilot AI
                    </span>

                    <h1 className="mt-3">
                        Powerful Features for
                        <span> Smarter Career Growth</span>
                    </h1>

                    <p className="mx-auto mt-3">
                        Discover the features of CareerPilot AI, from
                        secure user management and intelligent career
                        guidance to administrative monitoring and
                        personalized AI-powered insights.
                    </p>

                </div>

                {/* USER FEATURES */}
                {renderSection(
                    "User Features",
                    "Everything users need to manage their accounts and professional profiles.",
                    userFeatures,
                    "purple"
                )}

                {/* AI FEATURES */}
                {renderSection(
                    "AI-Powered Career Guidance",
                    "Intelligent insights designed to help users understand their strengths and career opportunities.",
                    aiFeatures,
                    "blue"
                )}

                {/* SECURITY */}
                {renderSection(
                    "Security and Authentication",
                    "Multiple security mechanisms to protect user accounts and application resources.",
                    securityFeatures,
                    "green"
                )}

                {/* ADMIN */}
                {renderSection(
                    "Admin Dashboard and Management",
                    "Administrative tools for monitoring users, accounts and platform activity.",
                    adminFeatures,
                    "orange"
                )}

                {/* MANAGEMENT */}
                {renderSection(
                    "System Management",
                    "Supporting modules for notifications, verification and session activity.",
                    managementFeatures,
                    "blue"
                )}

                {/* UI */}
                {renderSection(
                    "User Interface and Experience",
                    "A consistent and responsive experience across different devices.",
                    uiFeatures,
                    "purple"
                )}

                {/* TECH STACK */}
                <section className="features-tech-section">

                    <div className="text-center mb-4">
                        <span className="features-tag">
                            TECHNOLOGY
                        </span>

                        <h3 className="mt-3">
                            Technologies Behind CareerPilot AI
                        </h3>

                        <p>
                            Built using modern technologies for
                            application development, security and AI integration.
                        </p>
                    </div>

                    <div className="row g-3 justify-content-center">

                        {techStack.map((tech, index) => (
                            <div className="col-6 col-md-3 col-lg-2" key={index}>
                                <div className="tech-badge">
                                    {tech}
                                </div>
                            </div>
                        ))}

                    </div>

                </section>

            </div>

        </div>
    );
}
