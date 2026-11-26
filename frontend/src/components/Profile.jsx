


import { useContext, useRef, useState } from "react";
import axiosInstance from "../api/axiosInstance";
import Modal from "./Modal";
import { themeContext } from "./ThemeProvider";
import { ProfilePhoto } from "./ProfilePhoto";
import { useUser } from "./UserProvider";

export default function Profile() {
const photoInputRef = useRef(null);
    const { fetchNotifications,
        user,
        updateUser,
        updateUnReadNotifications
    } = useUser();

    const { darkmode } = useContext(themeContext);

    const profile = user?.profile || {};
    const profileId = profile.profileId;
    const educationList = user?.educations || [];

    const [showModal, setShowModal] = useState(false);

    const [modalData, setModalData] = useState({
        title: "",
        message: "",
        type: ""
    });

    const [activeSection, setActiveSection] = useState("personal");

    const [isEditingPersonal, setIsEditingPersonal] = useState(false);

    const [editingEducation, setEditingEducation] = useState(false);
    const [showEducationForm, setShowEducationForm] = useState(false);

    const [photo, setPhoto] = useState(null);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    // ---------------------------------
    // PERSONAL INFORMATION STATE
    // ---------------------------------

    const [personalForm, setPersonalForm] = useState(() => ({
        name: user?.name || "",
        email: user?.email || "",
        phone: user?.phone || "",
        profession: profile.profession || "",
        bio: profile.bio || "",
        dob: profile.dob || "",
        address: profile.address || "",
        skills: Array.isArray(profile.skills)
            ? profile.skills.join(", ")
            : profile.skills || "",
        careerInterests: Array.isArray(profile.careerInterests)
            ? profile.careerInterests.join(", ")
            : profile.careerInterests || ""
    }));

    // ---------------------------------
    // EDUCATION STATE
    // ---------------------------------

    const initialEducation = {
        educationId: null,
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

    const [education, setEducation] = useState(initialEducation);

    // ---------------------------------
    // PROFILE COMPLETENESS
    // ---------------------------------

    const isProfileComplete = Boolean(
        user?.name?.trim() &&
        user?.email?.trim() &&
        user?.phone?.trim() &&
        profile.profession?.trim()
    );

    // ---------------------------------
    // UPDATE USER PHOTO THROUGH CONTEXT
    // ---------------------------------

    const updateUserPhoto = (responseData) => {

        const updatedUrl = responseData?.profileUrl ?? "";

        // Update profile photo in UserContext
        // updateUser also updates localStorage
        updateUser({
            profile: {
                profileUrl: updatedUrl
            }
        });

        // Update unread notification count
        if (responseData?.unreadNotifications !== undefined) {

            updateUnReadNotifications(
                responseData.unreadNotifications
            );
        }
    };

    // ---------------------------------
    // PERSONAL INFORMATION
    // ---------------------------------

    const handlePersonalChange = (e) => {

        const { name, value } = e.target;

        setPersonalForm(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const savePersonalInfo = async (e) => {

        e.preventDefault();

        setLoading(true);
        setMessage("");

        try {

            const payload = {
                ...personalForm,

                skills: personalForm.skills
                    .split(",")
                    .map(s => s.trim())
                    .filter(Boolean),

                careerInterests: personalForm.careerInterests
                    .split(",")
                    .map(s => s.trim())
                    .filter(Boolean)
            };

            /*
             * IMPORTANT:
             * Personal information API is not connected yet.
             * This currently updates UserContext/localStorage only.
             *
             * When your backend API is ready:
             *
             * await axiosInstance.put("/personal-info", payload);
             */

            updateUser({
                name: payload.name,
                email: payload.email,
                phone: payload.phone,
                profile: {
                    profession: payload.profession,
                    bio: payload.bio,
                    dob: payload.dob,
                    address: payload.address,
                    skills: payload.skills,
                    careerInterests: payload.careerInterests
                }
            });

            setIsEditingPersonal(false);

            setMessage(
                "Personal information updated locally. Backend API is not connected yet."
            );

        } catch (error) {

            console.error("Personal information error:", error);

            setMessage(
                error.response?.data?.message ||
                "Unable to save personal information."
            );

        } finally {
            setLoading(false);
        }
    };

    const cancelPersonalEdit = () => {

        setPersonalForm({
            name: user?.name || "",
            email: user?.email || "",
            phone: user?.phone || "",
            profession: profile.profession || "",
            bio: profile.bio || "",
            dob: profile.dob || "",
            address: profile.address || "",
            skills: Array.isArray(profile.skills)
                ? profile.skills.join(", ")
                : profile.skills || "",
            careerInterests: Array.isArray(profile.careerInterests)
                ? profile.careerInterests.join(", ")
                : profile.careerInterests || ""
        });

        setIsEditingPersonal(false);
    };

    // ---------------------------------
    // PROFILE PHOTO VALIDATION
    // ---------------------------------

    const handlePhotoChange = (e) => {

        const file = e.target.files?.[0];

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.type)) {

            setMessage(
                "Only JPG, PNG and WEBP images are allowed."
            );

            e.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {

            setMessage(
                "Image size must be less than 5 MB."
            );

            e.target.value = "";
            return;
        }

        setPhoto(file);
        setMessage("");
    };

    // ---------------------------------
    // UPDATE PROFILE PHOTO
    // ---------------------------------

    const updatePhoto = async () => {

        if (!photo) {
            setMessage("Please select a photo first.");
            return;
        }

        if (!profileId) {
            setMessage("User profile ID not found.");
            return;
        }

        const formData = new FormData();

        formData.append("photo", photo);
        formData.append("profileId", profileId);

        setLoading(true);
        setMessage("");

        try {

            const response = await axiosInstance.post(
                "/update-profile-pic",
                formData
            );
            fetchNotifications(); // Fetch notifications after updating the photo
            console.log("UPDATE PHOTO RESPONSE:", response.data);

            const responseData = response.data;

            if (
                !responseData?.profileUrl ||
                typeof responseData.profileUrl !== "string"
            ) {
                throw new Error("Invalid profile photo URL received.");
            }

            updateUserPhoto(responseData);

            setPhoto(null);

            setMessage("Profile photo updated successfully.");

        } catch (error) {

            console.error("Profile photo update error:", error);

            setMessage(
                error.response?.data?.message ||
                error.message ||
                "Profile photo update failed."
            );

        } finally {
            setLoading(false);
        }
    };

    // ---------------------------------
    // UPLOAD PROFILE PHOTO
    // ---------------------------------

    const uploadPhoto = async () => {

        if (!photo) {
            setMessage("Please select a photo first.");
            return;
        }

        if (!profileId) {
            setMessage("User profile ID not found.");
            return;
        }

        const formData = new FormData();

        formData.append("photo", photo);
        formData.append("profileId", profileId);

        setLoading(true);
        setMessage("");

        try {

            const response = await axiosInstance.post(
                "/upload-profile-pic",
                formData
            );
         fetchNotifications(); // Fetch notifications after uploading the photo
            console.log("UPLOAD PHOTO RESPONSE:", response.data);

            const responseData = response.data;

            // Backend should return an object containing profileUrl
            if (
                !responseData?.profileUrl ||
                typeof responseData.profileUrl !== "string"
            ) {
                throw new Error("Invalid profile photo URL received.");
            }

            updateUserPhoto(responseData);

            setPhoto(null);

            setMessage("Profile photo uploaded successfully.");

        } catch (error) {

            console.error("Profile photo upload error:", error);

            setMessage(
                error.response?.data?.message ||
                error.message ||
                "Profile photo upload failed."
            );

        } finally {
            setLoading(false);
        }
    };

    // ---------------------------------
    // REMOVE PROFILE PHOTO
    // ---------------------------------

    const removePhoto = () => {

        setModalData({
            title: "Remove Profile Photo",
            message: "Are you sure you want to remove your profile photo?",
            type: "warning"
        });

        setShowModal(true);
    };

    const confirmRemovePhoto = async () => {
 console.log("Confirm button clicked");
   if (photoInputRef.current) {
            photoInputRef.current.value = "";
        }
  setPhoto(null); // Clear the photo state
        if (!profileId) {
            setMessage("User profile ID not found.");
            return;
        }

        setLoading(true);
        setMessage("");
console.log("Removing profile photo for profileId:", profileId);
        try {

            const response = await axiosInstance.delete(
                `/remove-profile-pic/${profileId}`
            );
fetchNotifications(); // Fetch notifications after removing the photo
            console.log("REMOVE PHOTO RESPONSE:", response.data);

            updateUserPhoto({
                profileUrl:null ,
                unreadNotifications: response.data?.unreadNotifications
            });

            setPhoto(null);

            setMessage("Profile photo removed successfully.");

        } catch (error) {

            console.error("Remove profile photo error:", error);

            setMessage(
                error.response?.data?.message ||
                "Unable to remove profile photo."
            );

        } finally {
            setLoading(false);
        }
    };

    const handleOk = async () => {

        setShowModal(false);

        await confirmRemovePhoto();
    };

    // ---------------------------------
    // EDUCATION FORM
    // ---------------------------------

    const handleEducationChange = (e) => {

        const {
            name,
            value,
            type,
            checked
        } = e.target;

        setEducation(prev => ({
            ...prev,
            [name]: type === "checkbox"
                ? checked
                : value
        }));
    };

    const resetEducation = () => {

        setEducation(initialEducation);

        setEditingEducation(false);
        setShowEducationForm(false);
    };

    const openAddEducation = () => {

        resetEducation();
        setShowEducationForm(true);
    };

    const saveEducation = async (e) => {

        e.preventDefault();

        setLoading(true);
        setMessage("");

        try {

            const payload = {
                ...education,

                startYear: Number(education.startYear),

                endYear: education.endYear
                    ? Number(education.endYear)
                    : null,

                result: education.result !== ""
                    ? Number(education.result)
                    : null
            };

            if (editingEducation) {

                /*
                 * Connect your education update API here.
                 *
                 * await axiosInstance.put(
                 *     `/api/profile/education/${education.educationId}`,
                 *     payload
                 * );
                 */

                setMessage(
                    "Education API is not connected yet."
                );

            } else {

                /*
                 * Connect your education add API here.
                 *
                 * await axiosInstance.post(
                 *     "/api/profile/education",
                 *     payload
                 * );
                 */

                setMessage(
                    "Education API is not connected yet."
                );
            }

            resetEducation();

        } catch (error) {

            setMessage(
                error.response?.data?.message ||
                "Unable to save education details."
            );

        } finally {
            setLoading(false);
        }
    };

    const editEducation = (item) => {

        setEducation({
            ...item,

            startYear: item.startYear || "",
            endYear: item.endYear || "",
            result: item.result ?? ""
        });

        setEditingEducation(true);
        setShowEducationForm(true);
        setActiveSection("education");

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    const deleteEducation = async (id) => {

        if (!window.confirm("Delete this education record?")) {
            return;
        }

        try {

            /*
             * Connect your education delete API here.
             *
             * await axiosInstance.delete(
             *     `/api/profile/education/${id}`
             * );
             */

            setMessage("Education API is not connected yet.");

        } catch (error) {

            setMessage(
                error.response?.data?.message ||
                "Unable to delete education record."
            );
        }
    };

    // ---------------------------------
    // JSX
    // ---------------------------------

    return (

        <div className="container py-4 py-md-5">

            {/* MODAL */}

            <Modal
                show={showModal}
                onClose={() => setShowModal(false)}
                title={modalData.title}
                message={modalData.message}
                type={modalData.type}
                darkmode={darkmode}
                onConfirm={handleOk}
            />

            {/* PAGE HEADING */}

            <div className="mb-4">

                <h2 className="fw-bold">
                    My Profile
                </h2>

                <p className="text-secondary mb-0">
                    Manage your profile photo, personal information
                    and educational qualifications.
                </p>

            </div>

            {/* NAVIGATION TABS */}

            <div className="card border-0 shadow-sm mb-4">

                <div className="card-body p-2">

                    <div className="row g-2">

                        {[
                            ["personal", "Personal Information", "bi-person"],
                            ["education", "Education Details", "bi-mortarboard"],
                            ["photo", "Profile Photo", "bi-camera"]
                        ].map(([key, label, icon]) => (

                            <div
                                className="col-12 col-md-4"
                                key={key}
                            >

                                <button
                                    type="button"
                                    onClick={() => {
                                        setActiveSection(key);
                                        setMessage("");
                                    }}
                                    className={`btn w-100 py-2 ${
                                        activeSection === key
                                            ? "btn-primary"
                                            : "btn-light"
                                    }`}
                                >

                                    <i className={`bi ${icon} me-2`}></i>

                                    {label}

                                </button>

                            </div>

                        ))}

                    </div>

                </div>

            </div>

            {/* MESSAGE */}

            {message && (

                <div className="alert alert-info alert-dismissible">

                    {message}

                    <button
                        type="button"
                        className="btn-close"
                        onClick={() => setMessage("")}
                    ></button>

                </div>

            )}

            {/* ================================= */}
            {/* PERSONAL INFORMATION */}
            {/* ================================= */}

            {activeSection === "personal" && (

                <div className="card border-0 shadow-sm">

                    <div className="card-body p-3 p-md-4">

                        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">

                            <div>

                                <h5 className="fw-bold mb-1">

                                    <i className="bi bi-person-circle text-primary me-2"></i>

                                    Personal Information

                                </h5>

                                <small className="text-secondary">
                                    Manage your personal and professional details.
                                </small>

                            </div>

                            {!isEditingPersonal && (

                                <button
                                    type="button"
                                    className="btn btn-outline-primary"
                                    onClick={() => setIsEditingPersonal(true)}
                                >

                                    <i className="bi bi-pencil me-2"></i>

                                    {isProfileComplete
                                        ? "Update"
                                        : "Add Details"
                                    }

                                </button>

                            )}

                        </div>

                        <form onSubmit={savePersonalInfo}>

                            <div className="row g-3">

                                {/* NAME */}

                                <div className="col-12 col-md-6">

                                    <label className="form-label">
                                        Full Name
                                    </label>

                                    <input
                                        type="text"
                                        className="form-control"
                                        name="name"
                                        value={personalForm.name}
                                        onChange={handlePersonalChange}
                                        placeholder="Enter your full name"
                                        readOnly={!isEditingPersonal}
                                    />

                                </div>

                                {/* EMAIL */}

                                <div className="col-12 col-md-6">

                                    <label className="form-label">
                                        Email Address
                                    </label>

                                    <input
                                        type="email"
                                        className="form-control"
                                        name="email"
                                        value={personalForm.email}
                                        onChange={handlePersonalChange}
                                        placeholder="Enter your email"
                                        readOnly={!isEditingPersonal}
                                    />

                                </div>

                                {/* PHONE */}

                                <div className="col-12 col-md-6">

                                    <label className="form-label">
                                        Phone Number
                                    </label>

                                    <input
                                        type="tel"
                                        className="form-control"
                                        name="phone"
                                        value={personalForm.phone}
                                        onChange={handlePersonalChange}
                                        placeholder="Enter your phone number"
                                        readOnly={!isEditingPersonal}
                                    />

                                </div>

                                {/* PROFESSION */}

                                <div className="col-12 col-md-6">

                                    <label className="form-label">
                                        Profession
                                    </label>

                                    <input
                                        type="text"
                                        className="form-control"
                                        name="profession"
                                        value={personalForm.profession}
                                        onChange={handlePersonalChange}
                                        placeholder="e.g. Software Developer"
                                        readOnly={!isEditingPersonal}
                                    />

                                </div>

                                {/* BIO */}

                                <div className="col-12">

                                    <label className="form-label">
                                        Bio
                                    </label>

                                    <textarea
                                        className="form-control"
                                        name="bio"
                                        rows="3"
                                        value={personalForm.bio}
                                        onChange={handlePersonalChange}
                                        placeholder="Tell us about yourself"
                                        readOnly={!isEditingPersonal}
                                    />

                                </div>

                                {/* DOB */}

                                <div className="col-12 col-md-6">

                                    <label className="form-label">
                                        Date of Birth
                                    </label>

                                    <input
                                        type="date"
                                        className="form-control"
                                        name="dob"
                                        value={personalForm.dob || ""}
                                        onChange={handlePersonalChange}
                                        readOnly={!isEditingPersonal}
                                    />

                                </div>

                                {/* ADDRESS */}

                                <div className="col-12 col-md-6">

                                    <label className="form-label">
                                        Location / Address
                                    </label>

                                    <input
                                        className="form-control"
                                        name="address"
                                        value={personalForm.address}
                                        onChange={handlePersonalChange}
                                        placeholder="Enter your location"
                                        readOnly={!isEditingPersonal}
                                    />

                                </div>

                                {/* SKILLS */}

                                <div className="col-12">

                                    <label className="form-label">
                                        Skills
                                    </label>

                                    <input
                                        className="form-control"
                                        name="skills"
                                        value={personalForm.skills}
                                        onChange={handlePersonalChange}
                                        placeholder="Java, Spring Boot, React, MySQL"
                                        readOnly={!isEditingPersonal}
                                    />

                                    {isEditingPersonal && (

                                        <small className="text-secondary">
                                            Separate skills using commas.
                                        </small>

                                    )}

                                </div>

                                {/* CAREER INTERESTS */}

                                <div className="col-12">

                                    <label className="form-label">
                                        Career Interests
                                    </label>

                                    <input
                                        className="form-control"
                                        name="careerInterests"
                                        value={personalForm.careerInterests}
                                        onChange={handlePersonalChange}
                                        placeholder="Java Developer, Full Stack Developer"
                                        readOnly={!isEditingPersonal}
                                    />

                                </div>

                            </div>

                            {/* SAVE AND CANCEL */}

                            {isEditingPersonal && (

                                <div className="d-flex justify-content-end gap-2 mt-4">

                                    <button
                                        type="button"
                                        className="btn btn-outline-secondary"
                                        onClick={cancelPersonalEdit}
                                        disabled={loading}
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        className="btn btn-primary px-4"
                                        disabled={loading}
                                    >

                                        {loading
                                            ? "Saving..."
                                            : "Save Changes"
                                        }

                                    </button>

                                </div>

                            )}

                        </form>

                    </div>

                </div>

            )}

            {/* ================================= */}
            {/* EDUCATION DETAILS */}
            {/* ================================= */}

            {activeSection === "education" && (

                <>

                    {showEducationForm && (

                        <div className="card border-0 shadow-sm mb-4">

                            <div className="card-body p-3 p-md-4">

                                <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">

                                    <h5 className="fw-bold mb-0">

                                        <i className="bi bi-mortarboard text-primary me-2"></i>

                                        {editingEducation
                                            ? "Update Education"
                                            : "Add Education"
                                        }

                                    </h5>

                                    <button
                                        type="button"
                                        className="btn btn-outline-secondary btn-sm"
                                        onClick={resetEducation}
                                    >
                                        Cancel
                                    </button>

                                </div>

                                <form onSubmit={saveEducation}>

                                    <div className="row g-3">

                                        <div className="col-12 col-md-6">

                                            <label className="form-label">
                                                Qualification *
                                            </label>

                                            <select
                                                className="form-select"
                                                name="qualification"
                                                value={education.qualification}
                                                onChange={handleEducationChange}
                                                required
                                            >

                                                <option value="">
                                                    Select Qualification
                                                </option>

                                                <option value="10th">10th</option>
                                                <option value="12th">12th</option>
                                                <option value="Diploma">Diploma</option>
                                                <option value="Graduation">Graduation</option>
                                                <option value="Post Graduation">Post Graduation</option>
                                                <option value="Other">Other</option>

                                            </select>

                                        </div>

                                        <div className="col-12 col-md-6">

                                            <label className="form-label">
                                                School / College Name *
                                            </label>

                                            <input
                                                className="form-control"
                                                name="schoolOrCollegeName"
                                                value={education.schoolOrCollegeName}
                                                onChange={handleEducationChange}
                                                required
                                            />

                                        </div>

                                        <div className="col-12 col-md-6">

                                            <label className="form-label">
                                                Board / University
                                            </label>

                                            <input
                                                className="form-control"
                                                name="boardOrUniversity"
                                                value={education.boardOrUniversity}
                                                onChange={handleEducationChange}
                                            />

                                        </div>

                                        <div className="col-12 col-md-6">

                                            <label className="form-label">
                                                Course Name
                                            </label>

                                            <input
                                                className="form-control"
                                                name="courseName"
                                                value={education.courseName}
                                                onChange={handleEducationChange}
                                                placeholder="e.g. B.Tech"
                                            />

                                        </div>

                                        <div className="col-12 col-md-6">

                                            <label className="form-label">
                                                Stream
                                            </label>

                                            <input
                                                className="form-control"
                                                name="stream"
                                                value={education.stream}
                                                onChange={handleEducationChange}
                                                placeholder="e.g. Science"
                                            />

                                        </div>

                                        <div className="col-12 col-md-6">

                                            <label className="form-label">
                                                Specialization
                                            </label>

                                            <input
                                                className="form-control"
                                                name="specialization"
                                                value={education.specialization}
                                                onChange={handleEducationChange}
                                                placeholder="e.g. Computer Science"
                                            />

                                        </div>

                                        <div className="col-6 col-md-3">

                                            <label className="form-label">
                                                Start Year *
                                            </label>

                                            <input
                                                type="number"
                                                className="form-control"
                                                name="startYear"
                                                min="1950"
                                                max="2100"
                                                value={education.startYear}
                                                onChange={handleEducationChange}
                                                required
                                            />

                                        </div>

                                        <div className="col-6 col-md-3">

                                            <label className="form-label">
                                                {education.currentlyStudying
                                                    ? "Expected End Year"
                                                    : "End Year"
                                                }
                                            </label>

                                            <input
                                                type="number"
                                                className="form-control"
                                                name="endYear"
                                                min="1950"
                                                max="2100"
                                                value={education.endYear}
                                                onChange={handleEducationChange}
                                            />

                                        </div>

                                        <div className="col-6 col-md-3">

                                            <label className="form-label">
                                                Result Type
                                            </label>

                                            <select
                                                className="form-select"
                                                name="resultType"
                                                value={education.resultType}
                                                onChange={handleEducationChange}
                                            >

                                                <option value="CGPA">CGPA</option>
                                                <option value="Percentage">Percentage</option>

                                            </select>

                                        </div>

                                        <div className="col-6 col-md-3">

                                            <label className="form-label">
                                                Result
                                            </label>

                                            <input
                                                type="number"
                                                step="0.01"
                                                className="form-control"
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
                                                    id="currentlyStudying"
                                                    checked={education.currentlyStudying}
                                                    onChange={handleEducationChange}
                                                />

                                                <label
                                                    className="form-check-label"
                                                    htmlFor="currentlyStudying"
                                                >
                                                    I am currently studying here
                                                </label>

                                            </div>

                                        </div>

                                    </div>

                                    <div className="d-flex justify-content-end mt-4">

                                        <button
                                            type="submit"
                                            className="btn btn-primary px-4"
                                            disabled={loading}
                                        >

                                            {loading
                                                ? "Saving..."
                                                : editingEducation
                                                    ? "Update Education"
                                                    : "Add Education"
                                            }

                                        </button>

                                    </div>

                                </form>

                            </div>

                        </div>

                    )}

                    {/* EDUCATION RECORDS */}

                    <div className="card border-0 shadow-sm">

                        <div className="card-body p-3 p-md-4">

                            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">

                                <h5 className="fw-bold mb-0">
                                    Your Education
                                </h5>

                                {educationList.length > 0 && !showEducationForm && (

                                    <button
                                        type="button"
                                        className="btn btn-primary btn-sm"
                                        onClick={openAddEducation}
                                    >

                                        <i className="bi bi-plus-lg me-2"></i>

                                        Add Another Education

                                    </button>

                                )}

                            </div>

                            {educationList.length === 0 ? (

                                <div className="text-center py-4">

                                    <i className="bi bi-mortarboard fs-1 text-secondary"></i>

                                    <p className="text-secondary mt-2">
                                        No education details added yet.
                                    </p>

                                    {!showEducationForm && (

                                        <button
                                            type="button"
                                            className="btn btn-primary"
                                            onClick={openAddEducation}
                                        >

                                            <i className="bi bi-plus-lg me-2"></i>

                                            Add Education

                                        </button>

                                    )}

                                </div>

                            ) : (

                                educationList.map(item => (

                                    <div
                                        key={item.educationId}
                                        className="border rounded-3 p-3 mb-3"
                                    >

                                        <div className="d-flex justify-content-between flex-wrap gap-3">

                                            <div>

                                                <h6 className="fw-bold mb-1">

                                                    {item.qualification}

                                                    {item.courseName
                                                        ? ` - ${item.courseName}`
                                                        : ""
                                                    }

                                                </h6>

                                                <div>
                                                    {item.schoolOrCollegeName}
                                                </div>

                                                <small className="text-secondary">

                                                    {item.boardOrUniversity}

                                                    {" · "}

                                                    {item.startYear}

                                                    {" - "}

                                                    {item.endYear || "Present"}

                                                </small>

                                                {item.currentlyStudying && (

                                                    <div className="mt-2">

                                                        <span className="badge bg-success">
                                                            Currently Studying
                                                        </span>

                                                    </div>

                                                )}

                                                {item.result !== null &&
                                                    item.result !== undefined && (

                                                        <small className="d-block mt-2">

                                                            {item.resultType}: {item.result}

                                                        </small>

                                                    )}

                                            </div>

                                            <div className="d-flex gap-2 align-items-start">

                                                <button
                                                    type="button"
                                                    className="btn btn-sm btn-outline-primary"
                                                    onClick={() => editEducation(item)}
                                                    title="Update Education"
                                                >

                                                    <i className="bi bi-pencil"></i>

                                                </button>

                                                <button
                                                    type="button"
                                                    className="btn btn-sm btn-outline-danger"
                                                    onClick={() => deleteEducation(item.educationId)}
                                                    title="Delete Education"
                                                >

                                                    <i className="bi bi-trash"></i>

                                                </button>

                                            </div>

                                        </div>

                                    </div>

                                ))

                            )}

                        </div>

                    </div>

                </>

            )}

            {/* ================================= */}
            {/* PROFILE PHOTO */}
            {/* ================================= */}

            {activeSection === "photo" && (

                <div className="card border-0 shadow-sm">

                    <div className="card-body p-3 p-md-5 text-center">

                        <h5 className="fw-bold mb-4">
                            Manage Profile Photo
                        </h5>

                        <div className="d-flex justify-content-center mb-3">

                            <ProfilePhoto
                                profileUrl={profile.profileUrl}
                                username={user?.name}
                                size="150px"
                            />

                        </div>

                        <p className="text-secondary mt-2">
                            {profile.profileUrl
                                ? "Your profile photo"
                                : "Upload a clear profile picture."
                            }
                        </p>

                        <div
                            className="mx-auto"
                            style={{ maxWidth: "400px" }}
                        >

                            <input ref={photoInputRef}
                                type="file"
                                className="form-control mb-3"
                                accept="image/png,image/jpeg,image/webp"
                                onChange={handlePhotoChange}
                                disabled={loading}
                            />

                            <small className="text-secondary d-block mb-3">
                                JPG, PNG or WEBP · Maximum 5 MB
                            </small>

                            <button
                                type="button"
                                className="btn btn-primary w-100 mb-2"
                                onClick={
                                    profile.profileUrl
                                        ? updatePhoto
                                        : uploadPhoto
                                }
                                disabled={loading || !photo}
                            >

                                {loading
                                    ? "Uploading..."
                                    : profile.profileUrl
                                        ? "Update Photo"
                                        : "Upload Profile Photo"
                                }

                            </button>

                            {profile.profileUrl && (

                                <button
                                    type="button"
                                    className="btn btn-outline-danger w-100"
                                    onClick={removePhoto}
                                    disabled={loading}
                                >
                                   {loading
                                    ? "Removing..."
                                    : 
                                         "Remove Photo"
                                }
                                    

                                </button>

                            )}

                        </div>

                    </div>

                </div>

            )}

        </div>

    );
}
