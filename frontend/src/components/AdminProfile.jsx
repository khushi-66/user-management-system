
import { useContext, useRef, useState } from "react";
import { ProfilePhoto } from "./ProfilePhoto";
import { useAdmin } from "./AdminProvider";
import { themeContext } from "./ThemeProvider";
import axiosInstance from "../api/axiosInstance";
import Modal from "./Modal";

export default function AdminProfile() {
    const {
        admin,
        updateAdmin,
        fetchNotifications,
        updateUnReadNotifications,
        fetchEducation,
        refreshAdmin
    } = useAdmin();

    const photoInputRef = useRef(null);

    // Keep the existing admin object structure.
    const profile = admin?.profile || {};
    const educationList = admin?.educations || [];

    const profileId = profile.profileId;

    const emailVerificationStatus = admin?.emailVerificationStatus;
    const phoneVerificationStatus = admin?.phoneVerificationStatus;

    const isEmailVerified = emailVerificationStatus === "VERIFIED";
    const isPhoneVerified = phoneVerificationStatus === "VERIFIED";

    const isProfileComplete = Boolean(
        admin?.name?.trim() &&
        admin?.email?.trim() &&
        admin?.phone?.trim() &&
        profile.profession?.trim()
    );

    const { darkmode } = useContext(themeContext);

    const [selectedEducationId, setSelectedEducationId] = useState(null);

    const [personalForm, setPersonalForm] = useState(() => ({
        profileId: profile.profileId || null,
        name: admin?.name || "",
        email: admin?.email || "",
        phone: admin?.phone || "",
        profession: profile.profession || "",
        bio: profile.bio || "",
        profileUrl: profile.profileUrl || "",
        dob: profile.dob ? profile.dob.split("T")[0] : "",
        age: profile.age || "",
        address: profile.address || "",
        skills: Array.isArray(profile.skills)
            ? profile.skills.join(", ")
            : profile.skills || "",
        careerInterests: Array.isArray(profile.careerInterests)
            ? profile.careerInterests.join(", ")
            : profile.careerInterests || ""
    }));

    const [showModal, setShowModal] = useState(false);
    const [modalData, setModalData] = useState({
        title: "",
        message: "",
        type: ""
    });

    const [activeSection, setActiveSection] = useState("personal");

    const [isPhoneValidated, setIsPhoneValidated] = useState(false);
    const [isPhoneOtpSent, setIsPhoneOtpSent] = useState(false);
    const [phoneOtp, setPhoneOtp] = useState(["", "", "", ""]);

    const [isEditingPersonal, setIsEditingPersonal] = useState(false);
    const [isEditingPhone, setIsEditingPhone] = useState(false);
    const [isEditingEmail, setIsEditingEmail] = useState(false);

    const [editingEducation, setEditingEducation] = useState(false);
    const [showEducationForm, setShowEducationForm] = useState(false);

    const [isEmailSent, setIsEmailSent] = useState(false);
    const [isEmailValidated, setIsEmailValidated] = useState(false);

    const [photo, setPhoto] = useState(null);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    // ---------------------------------
    // COMMON ERROR HANDLER
    // ---------------------------------

    const showError = (errorMessage) => {
        setModalData({
            title: "Validation Error",
            type: "error",
            message: errorMessage
        });

        setShowModal(true);
    };

    // ---------------------------------
    // PHONE NUMBER
    // ---------------------------------

    const cancelPhoneChange = () => {
        setPersonalForm(prev => ({
            ...prev,
            phone: admin?.phone || ""
        }));

        setIsEditingPhone(false);
        setIsPhoneValidated(false);
        setIsPhoneOtpSent(false);
        setPhoneOtp(["", "", "", ""]);
        setShowModal(false);
    };

    const handlePhoneOtpKeyDown = (e, index) => {
        if (e.key === "Backspace") {
            if (!phoneOtp[index] && index > 0) {
                document.getElementById(`phone-otp-${index - 1}`)?.focus();
            }
        }

        if (e.key === "ArrowLeft" && index > 0) {
            document.getElementById(`phone-otp-${index - 1}`)?.focus();
        }

        if (e.key === "ArrowRight" && index < 3) {
            document.getElementById(`phone-otp-${index + 1}`)?.focus();
        }
    };

    const validatePhone = () => {
        const phone = personalForm.phone.trim();

        if (!/^\d{10}$/.test(phone)) {
            showError("Please enter a valid 10-digit phone number.");
            return false;
        }

        if (phone === (admin?.phone || "")) {
            showError("Please enter a different phone number.");
            return false;
        }

        return true;
    };

    const openPhoneConfirmation = () => {
        if (!validatePhone()) return;

        setIsPhoneValidated(true);

        setModalData({
            title: "Confirm Phone Change",
            type: "info",
            message: "An OTP will be sent to your new phone number. Your phone number will be updated only after successful OTP verification. Do you want to continue?"
        });

        setShowModal(true);
    };

    const sendPhoneOTP = async () => {
        if (!isPhoneValidated) {
            showError("Please validate your phone number first.");
            return;
        }

        if (!admin?.id) {
            showError("Admin ID not found. Please log in again.");
            return;
        }

        setShowModal(false);

        try {
            setLoading(true);

            const response = await axiosInstance.get(
                "/send-otp-updatephone",
                {
                    params: {
                        phone: personalForm.phone.trim(),
                        userId: admin.id
                    }
                }
            );

            if (response.data.status === "success") {
                setIsPhoneOtpSent(true);

                setModalData({
                    title: "OTP Sent",
                    type: "success",
                    message: "OTP has been sent successfully to your new phone number."
                });

                setShowModal(true);
            } else {
                showError(response.data.message || "Unable to send OTP.");
            }
        } catch (error) {
            showError(
                error.response?.data?.message ||
                "Unable to send OTP. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    const handlePhoneOtpChange = (index, value) => {
        if (!/^\d?$/.test(value)) return;

        const updatedOtp = [...phoneOtp];
        updatedOtp[index] = value;
        setPhoneOtp(updatedOtp);

        if (value && index < 3) {
            document.getElementById(`phone-otp-${index + 1}`)?.focus();
        }
    };

    const handlePhoneOtpPaste = (e) => {
        e.preventDefault();

        const pastedText = e.clipboardData
            .getData("text")
            .replace(/\D/g, "")
            .slice(0, 4);

        if (!pastedText) return;

        const updatedOtp = ["", "", "", ""];

        pastedText.split("").forEach((digit, index) => {
            updatedOtp[index] = digit;
        });

        setPhoneOtp(updatedOtp);

        const nextIndex = Math.min(pastedText.length, 3);
        document.getElementById(`phone-otp-${nextIndex}`)?.focus();
    };

    const verifyPhoneOTP = async () => {
        const otp = phoneOtp.join("");

        if (otp.length !== 4) {
            showError("Please enter the complete 4-digit OTP.");
            return;
        }

        if (!admin?.id) {
            showError("Admin ID not found. Please log in again.");
            return;
        }

        try {
            setLoading(true);

            const response = await axiosInstance.get(
                `/verify-otp-updatePhone/${admin.id}`,
                {
                    params: {
                        phone: personalForm.phone.trim(),
                        otp
                    }
                }
            );

            if (response.data.status === "success") {
                await refreshAdmin();

                setPersonalForm(prev => ({
                    ...prev,
                    phone: personalForm.phone.trim()
                }));

                setIsPhoneValidated(false);
                setIsPhoneOtpSent(false);
                setIsEditingPhone(false);
                setPhoneOtp(["", "", "", ""]);

                await fetchNotifications();

                setModalData({
                    title: "Phone Verified",
                    type: "success",
                    message: "Your phone number has been updated and verified successfully."
                });

                setShowModal(true);
            } else {
                showError(
                    response.data.message ||
                    "Invalid OTP. Please enter the correct OTP."
                );
            }
        } catch (error) {
            showError(
                error.response?.data?.message ||
                "OTP verification failed. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    // ---------------------------------
    // EMAIL
    // ---------------------------------

    const cancelEmailChange = () => {
        setPersonalForm(prev => ({
            ...prev,
            email: admin?.email || ""
        }));

        setIsEditingEmail(false);
        setIsEmailValidated(false);
        setIsEmailSent(false);
        setShowModal(false);
    };

    const validateEmail = () => {
        const email = personalForm.email.trim();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!email) {
            showError("Please enter your email address.");
            return false;
        }

        if (!emailRegex.test(email)) {
            showError("Please enter a valid email address.");
            return false;
        }

        if (email.toLowerCase() === (admin?.email || "").toLowerCase()) {
            showError("Please enter a different email address.");
            return false;
        }

        return true;
    };

    const confirmEmailEdit = () => {
        if (!validateEmail()) return;

        setIsEditingEmail(false);
        setIsEmailValidated(true);
    };

    const openEmailConfirmation = () => {
        setModalData({
            title: "Confirm Email Change",
            type: "info",
            message: "We will send a verification link to your new email address. Your email address will be updated only after successful verification. Do you want to continue?"
        });

        setShowModal(true);
    };

    const sendVerificationmail = async () => {
        if (!isEmailValidated) {
            showError("Please validate your email address first.");
            return;
        }

        if (!admin?.id) {
            showError("Admin ID not found. Please log in again.");
            return;
        }

        setShowModal(false);
        setLoading(true);
        setMessage("");

        try {
            const email = personalForm.email.trim();

            const resp = await axiosInstance.post(
                "/send-update-email",
                {
                    email,
                    userId: admin.id
                }
            );

            if (resp.data.status === "success") {
                setIsEmailSent(true);

                if (resp.data.unReadNotifications !== undefined) {
                    updateUnReadNotifications(resp.data.unReadNotifications);
                } else {
                    await fetchNotifications();
                }

                setModalData({
                    title: "Verification Email Sent",
                    type: "success",
                    message: "A verification email has been sent to your new email address. Please check your inbox and follow the instructions to complete the email update process."
                });

                setShowModal(true);
            } else {
                showError(
                    resp.data.message ||
                    "Failed to send verification email."
                );
            }
        } catch (error) {
            showError(
                error.response?.data?.message ||
                "Failed to send verification email."
            );
        } finally {
            setLoading(false);
        }
    };

    // ---------------------------------
    // PERSONAL INFORMATION VALIDATION
    // ---------------------------------

    const validatePersonalInfo = () => {
        const name = personalForm.name.trim();
        const email = personalForm.email.trim();
        const phone = personalForm.phone.trim();
        const profession = personalForm.profession.trim();
        const bio = personalForm.bio.trim();
        const address = personalForm.address.trim();
        const dob = personalForm.dob;
        const skills = personalForm.skills.trim();
        const careerInterests = personalForm.careerInterests.trim();

        if (!name) {
            showError("Please enter your full name.");
            return false;
        }

        if (!/^[a-zA-Z\s]+$/.test(name)) {
            showError("Name should contain only letters and spaces.");
            return false;
        }

        if (!email) {
            showError("Please enter your email address.");
            return false;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            showError("Please enter a valid email address.");
            return false;
        }

        if (!/^\d{10}$/.test(phone)) {
            showError("Please enter a valid 10-digit phone number.");
            return false;
        }

        if (!profession) {
            showError("Please enter your profession.");
            return false;
        }

        if (bio.length > 500) {
            showError("Bio cannot exceed 500 characters.");
            return false;
        }

        if (dob) {
            const selectedDate = new Date(`${dob}T00:00:00`);
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            if (isNaN(selectedDate.getTime()) || selectedDate > today) {
                showError("Please enter a valid date of birth.");
                return false;
            }
        }

        if (address.length > 250) {
            showError("Address cannot exceed 250 characters.");
            return false;
        }

        if (!skills) {
            showError("Please enter at least one skill.");
            return false;
        }

        if (!careerInterests) {
            showError("Please enter at least one career interest.");
            return false;
        }

        const validateCommaSeparated = (value, fieldName) => {
            const items = value.split(",");

            if (items.some(item => !item.trim())) {
                showError(
                    `Please enter ${fieldName} correctly using commas.`
                );
                return false;
            }

            const uniqueItems = new Set(
                items.map(item => item.trim().toLowerCase())
            );

            if (uniqueItems.size !== items.length) {
                showError(`Duplicate ${fieldName} are not allowed.`);
                return false;
            }

            return true;
        };

        if (!validateCommaSeparated(skills, "skills")) return false;

        if (!validateCommaSeparated(careerInterests, "career interests")) {
            return false;
        }

        return true;
    };

    // ---------------------------------
    // PERSONAL INFORMATION FORM
    // ---------------------------------

    const handlePersonalChange = (e) => {
        const { name, value } = e.target;

        setPersonalForm(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const confirPersonalEdit = (e) => {
        e.preventDefault();

        setModalData({
            title: "Confirm Personal Information Update",
            type: "info",
            message: "Are you sure you want to save these changes to your personal information? Please review your details before proceeding."
        });

        setShowModal(true);
    };

    const savePersonalInfo = async () => {
        if (!validatePersonalInfo()) return;

        setShowModal(false);
        setLoading(true);
        setMessage("");

        try {
            const payload = {
                ...personalForm,
                dob: personalForm.dob
                    ? `${personalForm.dob}T00:00:00`
                    : null,
                skills: personalForm.skills
                    .split(",")
                    .map(s => s.trim())
                    .filter(Boolean),
                careerInterests: personalForm.careerInterests
                    .split(",")
                    .map(s => s.trim())
                    .filter(Boolean)
            };

            const resp = await axiosInstance.put(
                `/add-profile/${payload.name}`,
                payload
            );

            if (resp.data.status === "success") {
                setIsEditingPersonal(false);

                // Preserve existing admin object keys: name and profile.
                updateAdmin({
                    name: resp.data.name ?? payload.name,
                    email: resp.data.email ?? payload.email,
                    phone: resp.data.phone ?? payload.phone,
                    profile: {
                        ...(resp.data.profile || {}),
                        profileId: resp.data.profile?.profileId ?? profileId,
                        profession: resp.data.profile?.profession ?? payload.profession,
                        bio: resp.data.profile?.bio ?? payload.bio,
                        dob: resp.data.profile?.dob ?? payload.dob,
                        address: resp.data.profile?.address ?? payload.address,
                        skills: resp.data.profile?.skills ?? payload.skills,
                        careerInterests:
                            resp.data.profile?.careerInterests ??
                            payload.careerInterests
                    }
                });

                if (resp.data.unReadNotifications !== undefined) {
                    updateUnReadNotifications(resp.data.unReadNotifications);
                }

                await fetchNotifications();
                await refreshAdmin();

                setModalData({
                    title: "Personal Information Updated",
                    type: "success",
                    message: "Your personal information has been updated successfully."
                });

                setShowModal(true);
            } else {
                showError(
                    resp.data.message ||
                    "Unable to update personal information."
                );
            }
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
            profileId: profile.profileId || null,
            name: admin?.name || "",
            email: admin?.email || "",
            phone: admin?.phone || "",
            profession: profile.profession || "",
            bio: profile.bio || "",
            profileUrl: profile.profileUrl || "",
            dob: profile.dob ? profile.dob.split("T")[0] : "",
            age: profile.age || "",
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
    // PROFILE PHOTO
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
            showError("Only JPG, PNG and WEBP images are allowed.");
            e.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            showError("Image size must be less than 5 MB.");
            e.target.value = "";
            return;
        }

        setPhoto(file);
        setMessage("");
    };

    const updateAdminPhoto = (responseData) => {
        const updatedUrl = responseData?.profileUrl ?? "";

        // Preserve the existing profile key.
        updateAdmin({
            profile: {
                ...profile,
                profileUrl: updatedUrl
            }
        });

        if (responseData?.unreadNotifications !== undefined) {
            updateUnReadNotifications(responseData.unreadNotifications);
        }
    };

    const updatePhoto = async () => {
        if (!photo) {
            showError("Please select a photo first.");
            return;
        }

        if (!profileId) {
            showError("User profile ID not found.");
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

            const responseData = response.data;

            if (
                !responseData?.profileUrl ||
                typeof responseData.profileUrl !== "string"
            ) {
                throw new Error("Invalid profile photo URL received.");
            }

            updateAdminPhoto(responseData);

            setPhoto(null);

            if (photoInputRef.current) {
                photoInputRef.current.value = "";
            }

            await fetchNotifications();
            await refreshAdmin();

            setModalData({
                title: "Success",
                type: "success",
                message: "Profile photo updated successfully."
            });

            setShowModal(true);
        } catch (error) {
            console.error("Profile photo update error:", error);

            showError(
                error.response?.data?.message ||
                error.message ||
                "Profile photo update failed."
            );
        } finally {
            setLoading(false);
        }
    };

    const uploadPhoto = async () => {
        if (!photo) {
            showError("Please select a photo first.");
            return;
        }

        if (!profileId) {
            showError("User profile ID not found.");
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

            const responseData = response.data;

            if (
                !responseData?.profileUrl ||
                typeof responseData.profileUrl !== "string"
            ) {
                throw new Error("Invalid profile photo URL received.");
            }

            updateAdminPhoto(responseData);

            setPhoto(null);

            if (photoInputRef.current) {
                photoInputRef.current.value = "";
            }

            await fetchNotifications();
            await refreshAdmin();

            setModalData({
                title: "Success",
                type: "success",
                message: "Profile photo uploaded successfully."
            });

            setShowModal(true);
        } catch (error) {
            console.error("Profile photo upload error:", error);

            showError(
                error.response?.data?.message ||
                error.message ||
                "Profile photo upload failed."
            );
        } finally {
            setLoading(false);
        }
    };

    const removePhoto = () => {
        setModalData({
            title: "Remove Profile Photo",
            message: "Are you sure you want to remove your profile photo?",
            type: "info"
        });

        setShowModal(true);
    };

    const confirmRemovePhoto = async () => {
        setShowModal(false);

        if (photoInputRef.current) {
            photoInputRef.current.value = "";
        }

        setPhoto(null);

        if (!profileId) {
            showError("User profile ID not found.");
            return;
        }

        setLoading(true);
        setMessage("");

        try {
            const response = await axiosInstance.delete(
                `/remove-profile-pic/${profileId}`
            );

            if (response.data.status !== "success") {
                throw new Error(
                    response.data.message || "Unable to remove profile photo."
                );
            }

            updateAdminPhoto({
                profileUrl: null,
                unreadNotifications: response.data?.unreadNotifications
            });

            await fetchNotifications();
            await refreshAdmin();

            setModalData({
                title: "Success",
                type: "success",
                message: "Profile photo removed successfully."
            });

            setShowModal(true);
        } catch (error) {
            console.error("Remove profile photo error:", error);

            showError(
                error.response?.data?.message ||
                error.message ||
                "Unable to remove profile photo."
            );
        } finally {
            setLoading(false);
        }
    };

    // ---------------------------------
    // EDUCATION FORM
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

    const validateEducation = () => {
        const qualification = education.qualification.trim();
        const college = education.schoolOrCollegeName.trim();
        const startYear = Number(education.startYear);
        const endYear = education.endYear
            ? Number(education.endYear)
            : null;

        const result = education.result !== ""
            ? Number(education.result)
            : null;

        if (!qualification) {
            showError("Please select your qualification.");
            return false;
        }

        if (!college) {
            showError("Please enter your school or college name.");
            return false;
        }

        if (!education.startYear || !Number.isInteger(startYear)) {
            showError("Please enter a valid starting year.");
            return false;
        }

        const currentYear = new Date().getFullYear();

        if (startYear < 1950 || startYear > currentYear) {
            showError("Please enter a valid starting year.");
            return false;
        }

        if (!education.currentlyStudying && !endYear) {
            showError("Please enter your end year.");
            return false;
        }

        if (endYear !== null) {
            if (
                !Number.isInteger(endYear) ||
                endYear < startYear ||
                endYear > 2100
            ) {
                showError(
                    "End year must be valid and cannot be before start year."
                );
                return false;
            }
        }

        if (result !== null) {
            if (!Number.isFinite(result) || result < 0) {
                showError("Please enter a valid result.");
                return false;
            }

            if (education.resultType === "CGPA" && result > 10) {
                showError("CGPA cannot be greater than 10.");
                return false;
            }

            if (education.resultType === "Percentage" && result > 100) {
                showError("Percentage cannot be greater than 100.");
                return false;
            }
        }

        return true;
    };

    const handleEducationChange = (e) => {
        const {
            name,
            value,
            type,
            checked
        } = e.target;

        setEducation(prev => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value
        }));
    };

    const resetEducation = () => {
        setEducation(initialEducation);
        setSelectedEducationId(null);
        setEditingEducation(false);
        setShowEducationForm(false);
    };

    const openAddEducation = () => {
        resetEducation();
        setShowEducationForm(true);
    };

    const confirmEducationEdit = (e) => {
        e.preventDefault();

        setModalData({
            title: editingEducation
                ? "Confirm Education Update"
                : "Confirm Education Addition",
            type: "info",
            message: editingEducation
                ? "Are you sure you want to save these changes to your education details? Please review your details before proceeding."
                : "Are you sure you want to add this education record? Please review your details before proceeding."
        });

        setShowModal(true);
    };

    const confirmEducationDelete = () => {
        setModalData({
            title: "Confirm Education Deletion",
            type: "info",
            message: "Are you sure you want to delete this education record? Please review your details before proceeding."
        });

        setShowModal(true);
    };

    const saveEducation = async (e) => {
        if (e?.preventDefault) {
            e.preventDefault();
        }

        if (!validateEducation()) return;

        if (!profileId) {
            showError("User profile ID not found.");
            return;
        }

        setShowModal(false);
        setLoading(true);
        setMessage("");

        try {
            const payload = {
                qualification: education.qualification,
                schoolOrCollegeName: education.schoolOrCollegeName,
                boardOrUniversity: education.boardOrUniversity,
                courseName: education.courseName,
                stream: education.stream,
                specialization: education.specialization,
                startYear: Number(education.startYear),
                endYear: education.endYear
                    ? Number(education.endYear)
                    : null,
                resultType: education.resultType,
                result: education.result !== ""
                    ? Number(education.result)
                    : null,
                currentlyStudying: education.currentlyStudying
            };

            let resp;

            if (editingEducation) {
                if (!selectedEducationId) {
                    showError("Education record ID not found.");
                    return;
                }

                resp = await axiosInstance.post(
                    `edit-education/${selectedEducationId}`,
                    payload
                );
            } else {
                // Keep the existing profile.profileId structure.
                resp = await axiosInstance.post(
                    `save-education/${profileId}`,
                    payload
                );
            }

            if (resp.data.status === "success") {
                if (resp.data.unReadNotifications !== undefined) {
                    updateUnReadNotifications(resp.data.unReadNotifications);
                }

                await fetchEducation();
                await fetchNotifications();

                setModalData({
                    title: editingEducation
                        ? "Education Details Updated"
                        : "Education Details Added",
                    type: "success",
                    message: editingEducation
                        ? "Your education details have been updated successfully."
                        : "Your education details have been added successfully."
                });

                resetEducation();
                setShowModal(true);
            } else {
                showError(
                    resp.data.message ||
                    "Something went wrong while processing your request. Please try again."
                );
            }
        } catch (error) {
            showError(
                error.response?.data?.message ||
                "Something went wrong while processing your request. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    const editEducation = (item) => {
        setSelectedEducationId(item.educationId);

        setEducation({
            ...initialEducation,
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
        if (!id) {
            showError("Education record ID not found.");
            return;
        }

        setShowModal(false);
        setLoading(true);

        try {
            const resp = await axiosInstance.delete(
                `delete-education/${id}`
            );

            if (resp.data.status === "success") {
                await fetchEducation();
                await fetchNotifications();

                setModalData({
                    title: "Education Deleted Successfully",
                    type: "success",
                    message: "The education details have been successfully removed from your profile."
                });

                setShowModal(true);
            } else {
                showError(
                    resp.data.message ||
                    "Unable to delete education record."
                );
            }
        } catch (error) {
            showError(
                error.response?.data?.message ||
                "Unable to delete education record."
            );
        } finally {
            setLoading(false);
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
                onClose={() => {
                    if (modalData.title === "Confirm Phone Change") {
                        cancelPhoneChange();
                    } else if (modalData.title === "Confirm Email Change") {
                        cancelEmailChange();
                    } else {
                        setShowModal(false);
                    }
                }}
                title={modalData.title}
                message={modalData.message}
                type={modalData.type}
                darkmode={darkmode}
                confirmText={
                    modalData.title === "Remove Profile Photo"
                        ? "Remove Photo"
                        : modalData.title === "Confirm Personal Information Update"
                            ? "Save Changes"
                            : modalData.title === "Confirm Email Change"
                                ? "Continue"
                                : modalData.title === "Confirm Phone Change"
                                    ? "Continue"
                                    : modalData.title === "Confirm Education Update"
                                        ? "Confirm"
                                        : modalData.title === "Confirm Education Addition"
                                            ? "Confirm"
                                            : modalData.title === "Confirm Education Deletion"
                                                ? "Delete"
                                                : undefined
                }
                onConfirm={
                    modalData.title === "Remove Profile Photo"
                        ? confirmRemovePhoto
                        : modalData.title === "Confirm Personal Information Update"
                            ? savePersonalInfo
                            : modalData.title === "Confirm Email Change"
                                ? sendVerificationmail
                                : modalData.title === "Confirm Phone Change"
                                    ? sendPhoneOTP
                                    : modalData.title === "Confirm Education Update"
                                        ? saveEducation
                                        : modalData.title === "Confirm Education Addition"
                                            ? saveEducation
                                            : modalData.title === "Confirm Education Deletion"
                                                ? () => deleteEducation(selectedEducationId)
                                                : null
                }
            />

            {/* PAGE HEADING */}

            <div className="mb-4">
                <h2 className="fw-bold">My Profile</h2>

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
                            <div className="col-12 col-md-4" key={key}>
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

            {/* PERSONAL INFORMATION */}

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
                                    {isProfileComplete ? "Update" : "Add Details"}
                                </button>
                            )}
                        </div>

                        <form onSubmit={confirPersonalEdit}>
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
                                    <label className="form-label d-flex align-items-center gap-2 flex-wrap">
                                        Email Address

                                        {isEditingEmail || (isEmailValidated && !isEmailSent) ? (
                                            <span className="text-warning small fw-semibold">
                                                Verification Required
                                            </span>
                                        ) : emailVerificationStatus === "PENDING" ? (
                                            <span className="text-warning small fw-semibold">
                                                <i className="bi bi-clock-history me-1"></i>
                                                Verification Pending
                                            </span>
                                        ) : isEmailVerified ? (
                                            <span className="text-success small fw-semibold">
                                                <i className="bi bi-patch-check-fill me-1"></i>
                                                Verified
                                            </span>
                                        ) : (
                                            <span className="text-warning small fw-semibold">
                                                Verification Required
                                            </span>
                                        )}
                                    </label>

                                    <div className="d-flex gap-2 align-items-center">
                                        <input
                                            type="email"
                                            className="form-control"
                                            name="email"
                                            value={personalForm.email}
                                            onChange={handlePersonalChange}
                                            placeholder="Enter your email"
                                            readOnly={!isEditingEmail}
                                        />

                                        {!isEditingEmail && !isEmailValidated && (
                                            <button
                                                type="button"
                                                className="btn btn-outline-primary text-nowrap"
                                                onClick={() => {
                                                    setPersonalForm(prev => ({
                                                        ...prev,
                                                        email: admin?.email || ""
                                                    }));

                                                    setIsEmailValidated(false);
                                                    setIsEmailSent(false);
                                                    setIsEditingEmail(true);
                                                }}
                                            >
                                                Change Email
                                            </button>
                                        )}

                                        {isEditingEmail && (
                                            <button
                                                type="button"
                                                className="btn btn-primary btn-sm text-nowrap"
                                                onClick={confirmEmailEdit}
                                                disabled={loading}
                                            >
                                                Validate Email
                                            </button>
                                        )}

                                        {isEmailValidated && (
                                            <button
                                                type="button"
                                                className="btn btn-primary btn-sm text-nowrap"
                                                onClick={openEmailConfirmation}
                                                disabled={loading}
                                            >
                                                {loading ? "Sending..." : "Send Verification Email"}
                                            </button>
                                        )}
                                    </div>
                                </div>

                                {/* PHONE */}

                                <div className="col-12 col-md-6">
                                    <label className="form-label d-flex align-items-center gap-2 flex-wrap">
                                        Phone Number

                                        {isEditingPhone || (isPhoneValidated && !isPhoneOtpSent) ? (
                                            <span className="text-warning small fw-semibold">
                                                Verification Required
                                            </span>
                                        ) : phoneVerificationStatus === "PENDING" ? (
                                            <span className="text-warning small fw-semibold">
                                                <i className="bi bi-clock-history me-1"></i>
                                                Verification Pending
                                            </span>
                                        ) : isPhoneVerified ? (
                                            <span className="text-success small fw-semibold">
                                                <i className="bi bi-patch-check-fill me-1"></i>
                                                Verified
                                            </span>
                                        ) : (
                                            <span className="text-warning small fw-semibold">
                                                Verification Required
                                            </span>
                                        )}
                                    </label>

                                    <div className="d-flex gap-2">
                                        <input
                                            type="tel"
                                            className="form-control"
                                            name="phone"
                                            value={personalForm.phone}
                                            onChange={handlePersonalChange}
                                            placeholder="Enter your phone number"
                                            readOnly={!isEditingPhone}
                                            maxLength={10}
                                        />

                                        {!isEditingPhone && !isPhoneValidated && (
                                            <button
                                                type="button"
                                                className="btn btn-outline-primary text-nowrap"
                                                onClick={() => {
                                                    setPersonalForm(prev => ({
                                                        ...prev,
                                                        phone: admin?.phone || ""
                                                    }));

                                                    setIsEditingPhone(true);
                                                    setIsPhoneValidated(false);
                                                    setIsPhoneOtpSent(false);
                                                    setPhoneOtp(["", "", "", ""]);
                                                }}
                                            >
                                                Change Phone
                                            </button>
                                        )}

                                        {isEditingPhone && (
                                            <button
                                                type="button"
                                                className="btn btn-primary text-nowrap"
                                                onClick={openPhoneConfirmation}
                                            >
                                                Continue
                                            </button>
                                        )}

                                        {isPhoneValidated && !isPhoneOtpSent && (
                                            <button
                                                type="button"
                                                className="btn btn-primary text-nowrap"
                                                onClick={sendPhoneOTP}
                                                disabled={loading}
                                            >
                                                {loading ? "Sending..." : "Send OTP"}
                                            </button>
                                        )}
                                    </div>

                                    {isPhoneOtpSent && !isPhoneVerified && (
                                        <div className="mt-3">
                                            <label className="form-label">
                                                Enter 4-digit OTP
                                            </label>

                                            <div className="d-flex gap-2 mb-3">
                                                {phoneOtp.map((digit, index) => (
                                                    <input
                                                        key={index}
                                                        id={`phone-otp-${index}`}
                                                        type="text"
                                                        inputMode="numeric"
                                                        maxLength={1}
                                                        value={digit}
                                                        className="form-control text-center fw-bold"
                                                        style={{
                                                            width: "48px",
                                                            height: "48px",
                                                            fontSize: "20px"
                                                        }}
                                                        onChange={(e) =>
                                                            handlePhoneOtpChange(index, e.target.value)
                                                        }
                                                        onKeyDown={(e) =>
                                                            handlePhoneOtpKeyDown(e, index)
                                                        }
                                                        onPaste={handlePhoneOtpPaste}
                                                    />
                                                ))}
                                            </div>

                                            <button
                                                type="button"
                                                className="btn btn-success"
                                                onClick={verifyPhoneOTP}
                                                disabled={loading}
                                            >
                                                {loading ? "Verifying..." : "Verify OTP"}
                                            </button>
                                        </div>
                                    )}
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
                                    <label className="form-label">Bio</label>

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
                                        placeholder="Enter your full Permanent Location"
                                        readOnly={!isEditingPersonal}
                                    />
                                </div>

                                {/* SKILLS */}

                                <div className="col-12">
                                    <label className="form-label">Skills</label>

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

                                    {isEditingPersonal && (
                                        <small className="text-secondary">
                                            Separate career interests using commas.
                                        </small>
                                    )}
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
                                        {loading ? "Saving..." : "Save Changes"}
                                    </button>
                                </div>
                            )}
                        </form>
                    </div>
                </div>
            )}

            {/* EDUCATION DETAILS */}

            {activeSection === "education" && (
                <>
                    {showEducationForm && (
                        <div className="card border-0 shadow-sm mb-4">
                            <div className="card-body p-3 p-md-4">

                                <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
                                    <h5 className="fw-bold mb-0">
                                        <i className="bi bi-mortarboard text-primary me-2"></i>
                                        {editingEducation ? "Update Education" : "Add Education"}
                                    </h5>

                                    <button
                                        type="button"
                                        className="btn btn-outline-secondary btn-sm"
                                        onClick={resetEducation}
                                    >
                                        Cancel
                                    </button>
                                </div>

                                <form onSubmit={confirmEducationEdit}>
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
                                            <label className="form-label">Stream</label>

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
                                                    : "End Year"}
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
                                                    : "Add Education"}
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
                                                        : ""}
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
                                                    onClick={() => {
                                                        setSelectedEducationId(item.educationId);
                                                        confirmEducationDelete();
                                                    }}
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

            {/* PROFILE PHOTO */}

            {activeSection === "photo" && (
                <div className="card border-0 shadow-sm">
                    <div className="card-body p-3 p-md-5 text-center">

                        <h5 className="fw-bold mb-4">
                            Manage Profile Photo
                        </h5>

                        <div className="d-flex justify-content-center mb-3">
                            <ProfilePhoto
                                profileUrl={profile.profileUrl}
                                username={admin?.name}
                                size="150px"
                            />
                        </div>

                        <p className="text-secondary mt-2">
                            {profile.profileUrl
                                ? "Your profile photo"
                                : "Upload a clear profile picture."}
                        </p>

                        <div
                            className="mx-auto"
                            style={{ maxWidth: "400px" }}
                        >
                            <input
                                ref={photoInputRef}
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
                                        : "Upload Profile Photo"}
                            </button>

                            {profile.profileUrl && (
                                <button
                                    type="button"
                                    className="btn btn-outline-danger w-100"
                                    onClick={removePhoto}
                                    disabled={loading}
                                >
                                    {loading ? "Removing..." : "Remove Photo"}
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
