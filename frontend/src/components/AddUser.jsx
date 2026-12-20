

import { useContext, useEffect, useRef, useState } from "react";
import Modal from "./Modal";
import { themeContext } from "./ThemeProvider";
import axiosInstance from "../api/axiosInstance";

const initialPersonalForm = {
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    profession: "",
    bio: "",
    dob: "",
    address: "",
    skills: "",
    careerInterests: ""
};

const initialEducation = {
    qualification: "",
    schoolOrCollegeName: "",
    boardOrUniversity: "",
    courseName: "",
    stream: "",
    specialization: "",
    startYear: "",
    endYear: "",
    resultType: "CGPA",
    result: "",
    currentlyStudying: false
};

const tabs = [
    { key: "personal", label: "Personal Information", icon: "bi-person" },
    { key: "education", label: "Education Details", icon: "bi-mortarboard" },
    { key: "photo", label: "Profile Photo", icon: "bi-camera" }
];

export default function AddUser() {
    const { darkmode } = useContext(themeContext);
    const photoInputRef = useRef(null);
    const photoPreviewUrlRef = useRef("");

    const [activeSection, setActiveSection] = useState("personal");
    const [personalForm, setPersonalForm] = useState(initialPersonalForm);
    const [education, setEducation] = useState(initialEducation);
    const [educations, setEducations] = useState([]);
    const [photo, setPhoto] = useState(null);
    const [photoPreview, setPhotoPreview] = useState("");
    const [loading, setLoading] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [modalData, setModalData] = useState({
        title: "",
        message: "",
        type: "info"
    });

    useEffect(() => {
        return () => {
            if (photoPreviewUrlRef.current) {
                URL.revokeObjectURL(photoPreviewUrlRef.current);
            }
        };
    }, []);

    const openModal = (title, message, type = "info") => {
        setModalData({ title, message, type });
        setShowModal(true);
    };

    const showError = (message) => {
        openModal("Validation Error", message, "error");
    };

    const handlePersonalChange = (e) => {
        const { name, value } = e.target;

        setPersonalForm(previous => ({
            ...previous,
            [name]: value
        }));
    };

    const validateCommaSeparated = (value, fieldName) => {
        if (!value.trim()) return true;

        const values = value.split(",").map(item => item.trim());

        if (values.some(item => !item)) {
            showError(`Please enter ${fieldName} correctly using commas.`);
            return false;
        }

        const uniqueValues = new Set(values.map(item => item.toLowerCase()));

        if (uniqueValues.size !== values.length) {
            showError(`Duplicate ${fieldName} are not allowed.`);
            return false;
        }

        return true;
    };

    const validatePersonalInfo = () => {
        const name = personalForm.name.trim();
        const email = personalForm.email.trim();
        const phone = personalForm.phone.trim();
        const bio = personalForm.bio.trim();
        const address = personalForm.address.trim();

        if (!name)
            return showError("Please enter the user's full name."), false;

        if (!/^[a-zA-Z\s]+$/.test(name))
            return showError("Name should contain only letters and spaces."), false;

        if (!email)
            return showError("Please enter an email address."), false;

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
            return showError("Please enter a valid email address."), false;

        if (!/^\d{10}$/.test(phone))
            return showError("Please enter a valid 10-digit phone number."), false;

        if (!personalForm.password)
            return showError("Please enter a password."), false;

        if (personalForm.password.length < 8)
            return showError("Password must contain at least 8 characters."), false;

        if (!personalForm.confirmPassword)
            return showError("Please confirm the password."), false;

        if (personalForm.password !== personalForm.confirmPassword)
            return showError("Password and confirm password do not match."), false;

        if (bio.length > 500)
            return showError("Bio cannot exceed 500 characters."), false;

        if (address.length > 250)
            return showError("Address cannot exceed 250 characters."), false;

        if (personalForm.dob) {
            const selectedDate = new Date(`${personalForm.dob}T00:00:00`);
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            if (Number.isNaN(selectedDate.getTime()) || selectedDate > today) {
                return showError("Please enter a valid date of birth."), false;
            }
        }

        if (!validateCommaSeparated(personalForm.skills, "skills"))
            return false;

        if (!validateCommaSeparated(personalForm.careerInterests, "career interests"))
            return false;

        return true;
    };

    const handleEducationChange = (e) => {
        const { name, value, type, checked } = e.target;

        setEducation(previous => ({
            ...previous,
            [name]: type === "checkbox" ? checked : value
        }));
    };

    const validateEducation = () => {
        const currentYear = new Date().getFullYear();
        const startYear = Number(education.startYear);
        const endYear = education.endYear ? Number(education.endYear) : null;
        const result = education.result !== "" ? Number(education.result) : null;

        if (!education.qualification)
            return showError("Please select a qualification."), false;

        if (!education.schoolOrCollegeName.trim())
            return showError("Please enter the school or college name."), false;

        if (!education.startYear || !Number.isInteger(startYear) ||
            startYear < 1950 || startYear > currentYear)
            return showError("Please enter a valid starting year."), false;

        if (!education.currentlyStudying && endYear === null)
            return showError("Please enter the end year, or select currently studying."), false;

        if (endYear !== null &&
            (!Number.isInteger(endYear) || endYear < startYear || endYear > 2100))
            return showError("End year must be valid and cannot be before start year."), false;

        if (education.currentlyStudying && endYear !== null && endYear < currentYear)
            return showError("Expected end year cannot be earlier than the current year."), false;

        if (result !== null && (!Number.isFinite(result) || result < 0))
            return showError("Please enter a valid result."), false;

        if (result !== null && education.resultType === "CGPA" && result > 10)
            return showError("CGPA cannot be greater than 10."), false;

        if (result !== null && education.resultType === "Percentage" && result > 100)
            return showError("Percentage cannot be greater than 100."), false;

        return true;
    };

    const addEducation = (e) => {
        e.preventDefault();

        if (!validateEducation()) return;

        setEducations(previous => [
            ...previous,
            {
                ...education,
                startYear: Number(education.startYear),
                endYear: education.endYear ? Number(education.endYear) : null,
                result: education.result !== "" ? Number(education.result) : null
            }
        ]);

        setEducation(initialEducation);

        openModal(
            "Education Added",
            "Education record has been added to this form. It will be saved when you create the user.",
            "success"
        );
    };

    const removeEducation = (index) => {
        setEducations(previous => previous.filter((_, i) => i !== index));
    };

    const clearSelectedPhoto = () => {
        if (photoPreviewUrlRef.current) {
            URL.revokeObjectURL(photoPreviewUrlRef.current);
            photoPreviewUrlRef.current = "";
        }

        setPhoto(null);
        setPhotoPreview("");

        if (photoInputRef.current) {
            photoInputRef.current.value = "";
        }
    };

    const handlePhotoChange = (e) => {
        const file = e.target.files?.[0];

        if (!file) return;

        const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

        if (!allowedTypes.includes(file.type)) {
            showError("Only JPG, PNG and WEBP images are allowed.");
            e.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            showError("Image size must not exceed 5 MB.");
            e.target.value = "";
            return;
        }

        if (photoPreviewUrlRef.current) {
            URL.revokeObjectURL(photoPreviewUrlRef.current);
        }

        const previewUrl = URL.createObjectURL(file);
        photoPreviewUrlRef.current = previewUrl;

        setPhoto(file);
        setPhotoPreview(previewUrl);
    };

    const requestSaveUser = (e) => {
        e?.preventDefault();

        if (!validatePersonalInfo()) {
            setActiveSection("personal");
            return;
        }

        const educationNote = educations.length
            ? `${educations.length} education record(s)`
            : "no education records";

        const photoNote = photo ? "a profile photo" : "no profile photo";

        openModal(
            "Confirm User Creation",
            `Create this user with ${educationNote} and ${photoNote}? Education details and profile photo are optional.`,
            "confirm"
        );
    };

    const saveUser = async () => {
        setShowModal(false);
        setLoading(true);

        try {
           const userData = {
    user: {
        name: personalForm.name.trim(),
        email: personalForm.email.trim(),
        phone: personalForm.phone.trim(),
        password: personalForm.password
    },

    userProfile: {
        dob: personalForm.dob
            ? `${personalForm.dob}T00:00:00`
            : null,

        profession: personalForm.profession.trim() || null,
        bio: personalForm.bio.trim() || null,
        address: personalForm.address.trim() || null,

        skills: personalForm.skills
            .split(",")
            .map(item => item.trim())
            .filter(Boolean),

        careerInterests: personalForm.careerInterests
            .split(",")
            .map(item => item.trim())
            .filter(Boolean)
    },

    educations: educations
};

            const formData = new FormData();

            formData.append(
                "user",
                new Blob(
                    [JSON.stringify(userData)],
                    { type: "application/json" }
                )
            );

            if (photo) {
                formData.append("photo", photo);
            }

            const response = await axiosInstance.post(
                "/admin-signup-user",
                formData
            );
            if(response.data.status === "success") {
           openModal(
                "User Created Successfully",
                response.data.Message ||
                response.data.message ||
                "User account has been created successfully. An activation email has been sent.",
                "success"
            );

            setPersonalForm(initialPersonalForm);
            setEducation(initialEducation);
            setEducations([]);
            clearSelectedPhoto();
            setActiveSection("personal");
            navigation.navigate("/admin/manage-users");
            
        }

        } catch (error) {
            openModal(
                "User Creation Failed",
                error.response?.data?.Message ||
                error.response?.data?.message ||
                "Unable to create the user. Please try again.",
                "error"
            );
        } finally {
            setLoading(false);
        }
    };

    const previousSection = () => {
        setActiveSection(current =>
            current === "photo" ? "education" :
            current === "education" ? "personal" : "personal"
        );
    };

    const nextSection = () => {
        if (activeSection === "personal" && !validatePersonalInfo()) return;

        setActiveSection(current =>
            current === "personal" ? "education" :
            current === "education" ? "photo" : "photo"
        );
    };

    const inputClass = darkmode ? "form-control" : "form-control";
    const selectClass = darkmode ? "form-select" : "form-select";

    return (
        <div className="container py-4 py-md-5">

            <Modal
                show={showModal}
                onClose={() => setShowModal(false)}
                title={modalData.title}
                message={modalData.message}
                type={modalData.type}
                darkmode={darkmode}
                confirmText={modalData.title === "Confirm User Creation" ? "Save User" : undefined}
                onConfirm={modalData.title === "Confirm User Creation" ? saveUser : null}
            />

            <div className="mb-4">
                <h2 className="fw-bold mb-1">Add New User</h2>
                <p className="text-secondary mb-0">
                    Add the required personal information. Education details and profile photo are optional.
                </p>
            </div>

            <div className="card border-0 shadow-sm mb-4">
                <div className="card-body p-2">
                    <div className="row g-2">
                        {tabs.map(tab => (
                            <div className="col-12 col-md-4" key={tab.key}>
                                <button
                                    type="button"
                                    onClick={() => setActiveSection(tab.key)}
                                    className={`btn w-100 py-2 ${
                                        activeSection === tab.key ? "btn-primary" : "btn-light"
                                    }`}
                                >
                                    <i className={`bi ${tab.icon} me-2`}></i>
                                    {tab.label}

                                    {tab.key === "education" && educations.length > 0 && (
                                        <span className="badge bg-light text-primary ms-2">
                                            {educations.length}
                                        </span>
                                    )}

                                    {tab.key === "photo" && photo && (
                                        <i className="bi bi-check-circle-fill text-success ms-2"></i>
                                    )}
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {activeSection === "personal" && (
                <div className="card border-0 shadow-sm">
                    <div className="card-body p-3 p-md-4">

                        <div className="mb-4">
                            <h5 className="fw-bold mb-1">
                                <i className="bi bi-person-circle text-primary me-2"></i>
                                Personal Information
                            </h5>
                            <small className="text-secondary">
                                Fields marked with * are required.
                            </small>
                        </div>

                        <form onSubmit={requestSaveUser}>
                            <div className="row g-3">

                                <div className="col-12 col-md-6">
                                    <label className="form-label">Full Name *</label>
                                    <input
                                        className={inputClass}
                                        name="name"
                                        value={personalForm.name}
                                        onChange={handlePersonalChange}
                                        placeholder="Enter full name"
                                        autoComplete="name"
                                        required
                                    />
                                </div>

                                <div className="col-12 col-md-6">
                                    <label className="form-label">Email Address *</label>
                                    <input
                                        type="email"
                                        className={inputClass}
                                        name="email"
                                        value={personalForm.email}
                                        onChange={handlePersonalChange}
                                        placeholder="Enter email address"
                                        autoComplete="email"
                                        required
                                    />
                                    <small className="text-warning">
                                        Email will remain unverified until the user completes verification.
                                    </small>
                                </div>

                                <div className="col-12 col-md-6">
                                    <label className="form-label">Phone Number *</label>
                                    <input
                                        type="tel"
                                        inputMode="numeric"
                                        maxLength="10"
                                        className={inputClass}
                                        name="phone"
                                        value={personalForm.phone}
                                        onChange={handlePersonalChange}
                                        placeholder="10-digit phone number"
                                        autoComplete="tel"
                                        required
                                    />
                                    <small className="text-warning">
                                        Phone will remain unverified until OTP verification.
                                    </small>
                                </div>

                                <div className="col-12 col-md-6">
                                    <label className="form-label">Password *</label>
                                    <input
                                        type="password"
                                        className={inputClass}
                                        name="password"
                                        value={personalForm.password}
                                        onChange={handlePersonalChange}
                                        placeholder="Enter password"
                                        autoComplete="new-password"
                                        minLength="8"
                                        required
                                    />
                                    <small className="text-secondary">
                                        Minimum 8 characters.
                                    </small>
                                </div>

                                <div className="col-12 col-md-6">
                                    <label className="form-label">Confirm Password *</label>
                                    <input
                                        type="password"
                                        className={inputClass}
                                        name="confirmPassword"
                                        value={personalForm.confirmPassword}
                                        onChange={handlePersonalChange}
                                        placeholder="Confirm password"
                                        autoComplete="new-password"
                                        required
                                    />
                                </div>

                                <div className="col-12 col-md-6">
                                    <label className="form-label">Profession</label>
                                    <input
                                        className={inputClass}
                                        name="profession"
                                        value={personalForm.profession}
                                        onChange={handlePersonalChange}
                                        placeholder="e.g. Software Developer"
                                    />
                                </div>

                                <div className="col-12">
                                    <label className="form-label">Bio</label>
                                    <textarea
                                        className={inputClass}
                                        name="bio"
                                        rows="3"
                                        maxLength="500"
                                        value={personalForm.bio}
                                        onChange={handlePersonalChange}
                                        placeholder="Tell us about the user"
                                    />
                                    <small className="text-secondary">
                                        {personalForm.bio.length}/500 characters
                                    </small>
                                </div>

                                <div className="col-12 col-md-6">
                                    <label className="form-label">Date of Birth</label>
                                    <input
                                        type="date"
                                        className={inputClass}
                                        name="dob"
                                        value={personalForm.dob}
                                        onChange={handlePersonalChange}
                                    />
                                </div>

                                <div className="col-12 col-md-6">
                                    <label className="form-label">Location / Address</label>
                                    <input
                                        className={inputClass}
                                        name="address"
                                        value={personalForm.address}
                                        onChange={handlePersonalChange}
                                        placeholder="Enter full address"
                                    />
                                    <small className="text-secondary">
                                        Maximum 250 characters.
                                    </small>
                                </div>

                                <div className="col-12">
                                    <label className="form-label">Skills</label>
                                    <input
                                        className={inputClass}
                                        name="skills"
                                        value={personalForm.skills}
                                        onChange={handlePersonalChange}
                                        placeholder="Java, Spring Boot, React, MySQL"
                                    />
                                    <small className="text-secondary">
                                        Separate skills using commas.
                                    </small>
                                </div>

                                <div className="col-12">
                                    <label className="form-label">Career Interests</label>
                                    <input
                                        className={inputClass}
                                        name="careerInterests"
                                        value={personalForm.careerInterests}
                                        onChange={handlePersonalChange}
                                        placeholder="Java Developer, Full Stack Developer"
                                    />
                                    <small className="text-secondary">
                                        Separate career interests using commas.
                                    </small>
                                </div>

                            </div>

                            <div className="d-flex justify-content-end mt-4">
                                <button
                                    type="button"
                                    className="btn btn-primary px-4"
                                    onClick={nextSection}
                                >
                                    Next: Education
                                    <i className="bi bi-arrow-right ms-2"></i>
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {activeSection === "education" && (
                <>
                    <div className="card border-0 shadow-sm mb-4">
                        <div className="card-body p-3 p-md-4">

                            <div className="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-3">
                                <div>
                                    <h5 className="fw-bold mb-1">
                                        <i className="bi bi-mortarboard text-primary me-2"></i>
                                        Education Details
                                    </h5>
                                    <small className="text-secondary">
                                        Optional — add one or more education records.
                                    </small>
                                </div>
                                <span className="badge bg-secondary">Optional</span>
                            </div>

                            <form onSubmit={addEducation}>
                                <div className="row g-3">

                                    <div className="col-12 col-md-6">
                                        <label className="form-label">Qualification *</label>
                                        <select
                                            className={selectClass}
                                            name="qualification"
                                            value={education.qualification}
                                            onChange={handleEducationChange}
                                            required
                                        >
                                            <option value="">Select Qualification</option>
                                            <option value="10th">10th</option>
                                            <option value="12th">12th</option>
                                            <option value="Diploma">Diploma</option>
                                            <option value="Graduation">Graduation</option>
                                            <option value="Post Graduation">Post Graduation</option>
                                            <option value="Other">Other</option>
                                        </select>
                                    </div>

                                    <div className="col-12 col-md-6">
                                        <label className="form-label">School / College Name *</label>
                                        <input
                                            className={inputClass}
                                            name="schoolOrCollegeName"
                                            value={education.schoolOrCollegeName}
                                            onChange={handleEducationChange}
                                            required
                                        />
                                    </div>

                                    <div className="col-12 col-md-6">
                                        <label className="form-label">Board / University</label>
                                        <input
                                            className={inputClass}
                                            name="boardOrUniversity"
                                            value={education.boardOrUniversity}
                                            onChange={handleEducationChange}
                                        />
                                    </div>

                                    <div className="col-12 col-md-6">
                                        <label className="form-label">Course Name</label>
                                        <input
                                            className={inputClass}
                                            name="courseName"
                                            value={education.courseName}
                                            onChange={handleEducationChange}
                                            placeholder="e.g. B.Tech"
                                        />
                                    </div>

                                    <div className="col-12 col-md-6">
                                        <label className="form-label">Stream</label>
                                        <input
                                            className={inputClass}
                                            name="stream"
                                            value={education.stream}
                                            onChange={handleEducationChange}
                                            placeholder="e.g. Science"
                                        />
                                    </div>

                                    <div className="col-12 col-md-6">
                                        <label className="form-label">Specialization</label>
                                        <input
                                            className={inputClass}
                                            name="specialization"
                                            value={education.specialization}
                                            onChange={handleEducationChange}
                                            placeholder="e.g. Computer Science"
                                        />
                                    </div>

                                    <div className="col-6 col-md-3">
                                        <label className="form-label">Start Year *</label>
                                        <input
                                            type="number"
                                            min="1950"
                                            max={new Date().getFullYear()}
                                            className={inputClass}
                                            name="startYear"
                                            value={education.startYear}
                                            onChange={handleEducationChange}
                                            required
                                        />
                                    </div>

                                    <div className="col-6 col-md-3">
                                        <label className="form-label">
                                            {education.currentlyStudying ? "Expected End Year" : "End Year"}
                                        </label>
                                        <input
                                            type="number"
                                            min="1950"
                                            max="2100"
                                            className={inputClass}
                                            name="endYear"
                                            value={education.endYear}
                                            onChange={handleEducationChange}
                                        />
                                    </div>

                                    <div className="col-6 col-md-3">
                                        <label className="form-label">Result Type</label>
                                        <select
                                            className={selectClass}
                                            name="resultType"
                                            value={education.resultType}
                                            onChange={handleEducationChange}
                                        >
                                            <option value="CGPA">CGPA</option>
                                            <option value="Percentage">Percentage</option>
                                        </select>
                                    </div>

                                    <div className="col-6 col-md-3">
                                        <label className="form-label">Result</label>
                                        <input
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            className={inputClass}
                                            name="result"
                                            value={education.result}
                                            onChange={handleEducationChange}
                                        />
                                    </div>

                                    <div className="col-12">
                                        <div className="form-check">
                                            <input
                                                className="form-check-input"
                                                type="checkbox"
                                                name="currentlyStudying"
                                                id="addUserCurrentlyStudying"
                                                checked={education.currentlyStudying}
                                                onChange={handleEducationChange}
                                            />
                                            <label
                                                className="form-check-label"
                                                htmlFor="addUserCurrentlyStudying"
                                            >
                                                Currently studying here
                                            </label>
                                        </div>
                                    </div>

                                </div>

                                <div className="d-flex justify-content-end mt-4">
                                    <button type="submit" className="btn btn-outline-primary px-4">
                                        <i className="bi bi-plus-lg me-2"></i>
                                        Add Education
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>

                    <div className="card border-0 shadow-sm">
                        <div className="card-body p-3 p-md-4">
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <h5 className="fw-bold mb-0">Added Education</h5>
                                <span className="badge bg-primary">
                                    {educations.length} added
                                </span>
                            </div>

                            {educations.length === 0 ? (
                                <div className="text-center py-4">
                                    <i className="bi bi-mortarboard fs-1 text-secondary"></i>
                                    <p className="text-secondary mt-2 mb-0">
                                        No education details added. You can skip this section.
                                    </p>
                                </div>
                            ) : educations.map((item, index) => (
                                <div
                                    key={`${item.qualification}-${item.startYear}-${index}`}
                                    className="border rounded-3 p-3 mb-3"
                                >
                                    <div className="d-flex justify-content-between flex-wrap gap-3">
                                        <div>
                                            <h6 className="fw-bold mb-1">
                                                {item.qualification}
                                                {item.courseName ? ` - ${item.courseName}` : ""}
                                            </h6>

                                            <div>{item.schoolOrCollegeName}</div>

                                            <small className="text-secondary">
                                                {[
                                                    item.boardOrUniversity,
                                                    `${item.startYear} - ${item.endYear || "Present"}`
                                                ].filter(Boolean).join(" · ")}
                                            </small>

                                            {item.currentlyStudying && (
                                                <div className="mt-2">
                                                    <span className="badge bg-success">
                                                        Currently Studying
                                                    </span>
                                                </div>
                                            )}

                                            {item.result !== null && (
                                                <small className="d-block mt-2">
                                                    {item.resultType}: {item.result}
                                                </small>
                                            )}
                                        </div>

                                        <button
                                            type="button"
                                            className="btn btn-sm btn-outline-danger"
                                            onClick={() => removeEducation(index)}
                                            title="Remove education record"
                                        >
                                            <i className="bi bi-trash"></i>
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="d-flex justify-content-between mt-4">
                        <button
                            type="button"
                            className="btn btn-outline-secondary"
                            onClick={previousSection}
                        >
                            <i className="bi bi-arrow-left me-2"></i>
                            Previous
                        </button>

                        <button
                            type="button"
                            className="btn btn-primary"
                            onClick={nextSection}
                        >
                            Next: Profile Photo
                            <i className="bi bi-arrow-right ms-2"></i>
                        </button>
                    </div>
                </>
            )}

            {activeSection === "photo" && (
                <div className="card border-0 shadow-sm">
                    <div className="card-body p-3 p-md-5 text-center">

                        <div className="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-4">
                            <div className="text-start">
                                <h5 className="fw-bold mb-1">
                                    <i className="bi bi-camera text-primary me-2"></i>
                                    Profile Photo
                                </h5>
                                <small className="text-secondary">
                                    Optional — you can add it later from the user's profile.
                                </small>
                            </div>
                            <span className="badge bg-secondary">Optional</span>
                        </div>

                        <div className="d-flex justify-content-center mb-3">
                            {photoPreview ? (
                                <img
                                    src={photoPreview}
                                    alt="Selected profile preview"
                                    className="rounded-circle object-fit-cover border"
                                    style={{ width: "150px", height: "150px" }}
                                />
                            ) : (
                                <div
                                    className="rounded-circle bg-light border d-flex align-items-center justify-content-center"
                                    style={{ width: "150px", height: "150px" }}
                                >
                                    <i className="bi bi-person fs-1 text-secondary"></i>
                                </div>
                            )}
                        </div>

                        <p className="text-secondary mt-2">
                            {photo ? photo.name : "No photo selected. The user can upload one later."}
                        </p>

                        <div className="mx-auto" style={{ maxWidth: "420px" }}>
                            <input
                                ref={photoInputRef}
                                type="file"
                                className={inputClass}
                                accept="image/png,image/jpeg,image/webp"
                                onChange={handlePhotoChange}
                            />

                            <small className="text-secondary d-block mt-2">
                                JPG, PNG or WEBP · Maximum 5 MB
                            </small>

                            {photo && (
                                <button
                                    type="button"
                                    className="btn btn-outline-danger btn-sm mt-3"
                                    onClick={clearSelectedPhoto}
                                >
                                    <i className="bi bi-trash me-2"></i>
                                    Remove Selected Photo
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}

            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mt-4">
                <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={previousSection}
                    disabled={activeSection === "personal"}
                >
                    <i className="bi bi-arrow-left me-2"></i>
                    Previous
                </button>

                <div className="d-flex gap-2">
                    {activeSection !== "photo" && (
                        <button
                            type="button"
                            className="btn btn-outline-primary"
                            onClick={nextSection}
                        >
                            Skip / Next
                            <i className="bi bi-arrow-right ms-2"></i>
                        </button>
                    )}

                    <button
                        type="button"
                        className="btn btn-success px-4"
                        onClick={requestSaveUser}
                        disabled={loading}
                    >
                        <i className="bi bi-person-plus me-2"></i>
                        {loading ? "Saving..." : "Save User"}
                    </button>
                </div>
            </div>
        </div>
    );
}
