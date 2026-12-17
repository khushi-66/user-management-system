
import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { themeContext } from "../components/ThemeProvider";
import "../css/about.css";

export default function About() {

    const { darkmode } = useContext(themeContext);
    const navigate = useNavigate();

    const cardClass = `about-feature-card h-100 ${
        darkmode ? "about-card-dark" : ""
    }`;

    return (
        <div className={`about-page ${darkmode ? "about-dark" : ""}`}>

            <div className="container py-5">

                {/* HEADER */}
                <div className="about-header text-center mb-5">

                    <span className="about-tag">
                        <i className="bi bi-stars me-2"></i>
                        About CareerPilot AI
                    </span>

                    <h1 className="about-title mt-3">
                        Navigate Your Career.
                        <span> Shape Your Future.</span>
                    </h1>

                    <p className="about-description mx-auto mt-3">
                        CareerPilot AI is an intelligent career guidance
                        platform designed to help individuals discover
                        their strengths, identify skill gaps and explore
                        the right career opportunities through
                        personalized AI-powered insights.
                    </p>

                    <div className="mt-4">
                        <button
                            className="btn about-primary-btn"
                            onClick={() => navigate("/signup")}
                        >
                            Get Started
                            <i className="bi bi-arrow-right ms-2"></i>
                        </button>
                    </div>

                </div>

                {/* FEATURES CARDS */}
                <div className="row g-4 mb-5">

                    <div className="col-md-4">
                        <div className={cardClass}>
                            <div className="about-icon">
                                <i className="bi bi-shield-check"></i>
                            </div>

                            <h5>Personalized Career Guidance</h5>

                            <p>
                                Get career insights based on your
                                educational background, skills and
                                professional interests.
                            </p>
                        </div>
                    </div>

                    <div className="col-md-4">
                        <div className={cardClass}>
                            <div className="about-icon">
                                <i className="bi bi-lightning-charge"></i>
                            </div>

                            <h5>AI-Powered Insights</h5>

                            <p>
                                Discover your strengths, identify
                                skill gaps and receive intelligent
                                recommendations for career growth.
                            </p>
                        </div>
                    </div>

                    <div className="col-md-4">
                        <div className={cardClass}>
                            <div className="about-icon">
                                <i className="bi bi-graph-up-arrow"></i>
                            </div>

                            <h5>Smart Career Planning</h5>

                            <p>
                                Follow structured learning roadmaps
                                and explore opportunities to move
                                towards your professional goals.
                            </p>
                        </div>
                    </div>

                </div>

                {/* WHY SECTION */}
                <div className="about-why-section mb-5">

                    <div className="about-section-heading">
                        <span className="about-subtitle">
                            OUR PURPOSE
                        </span>

                        <h3>Why CareerPilot AI?</h3>

                        <p>
                            Making career decisions can be challenging.
                            CareerPilot AI brings personalized guidance
                            and useful insights together in one platform.
                        </p>
                    </div>

                    <ul className="about-why-list">

                        <li>
                            <i className="bi bi-check-circle-fill"></i>
                            Making informed career decisions can be difficult
                            without proper guidance.
                        </li>

                        <li>
                            <i className="bi bi-check-circle-fill"></i>
                            Identifying skill gaps and choosing the right
                            learning path requires clear direction.
                        </li>

                        <li>
                            <i className="bi bi-check-circle-fill"></i>
                            Personalized recommendations help individuals
                            plan their professional growth.
                        </li>

                    </ul>

                </div>

                {/* TECH STACK */}
                <div className="about-tech-section">

                    <div className="text-center mb-4">

                        <span className="about-subtitle">
                            TECHNOLOGY
                        </span>

                        <h3>Built With Modern Technologies</h3>

                        <p>
                            Powered by reliable technologies to deliver
                            a secure and responsive experience.
                        </p>

                    </div>

                    <div className="row g-3 justify-content-center text-center">

                        {[
                            "Spring Boot",
                            "React",
                            "Spring Security JWT",
                            "Bootstrap",
                            "MySQL"
                        ].map((tech, i) => (

                            <div className="col-6 col-md-2" key={i}>

                                <div className="about-tech-item">
                                    {tech}
                                </div>

                            </div>

                        ))}

                    </div>

                </div>

            </div>

        </div>
    );
}
