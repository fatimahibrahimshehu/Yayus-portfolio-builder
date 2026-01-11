"use client";

import React, { useState, useEffect, useRef } from "react";

export default function Profile({ userData, setUserData, updateUserData }) {
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        bio: "",
        jobTitle: "",
        location: "",
        phone: "",
        age: "",
        gender: "",
        education: "",
    });
    const [profileImage, setProfileImage] = useState(null);
    const [imagePreview, setImagePreview] = useState("");
    const [isUploading, setIsUploading] = useState(false);
    const [errors, setErrors] = useState({});
    const [isSaving, setIsSaving] = useState(false);
    const fileInputRef = useRef(null);

    // Initialize form data from userData
    useEffect(() => {
        if (userData?.profile) {
            setFormData({
                bio: userData.profile.bio || "",
                jobTitle: userData.profile.jobTitle || "",
                location: userData.profile.location || "",
                phone: userData.profile.phone || "",
                age: userData.profile.age || "",
                gender: userData.profile.gender || "",
                education: userData.profile.education || "",
            });
            
            // Set profile image preview if exists
            if (userData.profile.profileImage) {
                setImagePreview(userData.profile.profileImage);
            }
        }
    }, [userData]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        // Clear error when user starts typing
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: "" }));
        }
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Validate file type
        const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
        if (!validTypes.includes(file.type)) {
            alert("Please upload a valid image file (JPEG, PNG, GIF, WebP)");
            return;
        }

        // Validate file size (max 5MB)
        if (file.size > 5 * 1024 * 1024) {
            alert("Image size should be less than 5MB");
            return;
        }

        setProfileImage(file);
        
        // Create preview
        const reader = new FileReader();
        reader.onloadend = () => {
            setImagePreview(reader.result);
        };
        reader.readAsDataURL(file);
    };

    const uploadProfileImage = async (file) => {
        setIsUploading(true);
        try {
            // Create FormData
            const formData = new FormData();
            formData.append('profileImage', file);
            formData.append('userId', userData.id);

            // Upload to API endpoint
            const response = await fetch('/api/users/upload-profile-image', {
                method: 'POST',
                body: formData,
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Upload failed');
            }

            const data = await response.json();
            return data.imageUrl; // Return the uploaded image URL
        } catch (error) {
            console.error('Error uploading image:', error);
            alert(`Upload failed: ${error.message}`);
            throw error;
        } finally {
            setIsUploading(false);
        }
    };

    const handleRemoveImage = () => {
        setProfileImage(null);
        setImagePreview("");
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const validateForm = () => {
        const newErrors = {};

        if (!formData.jobTitle?.trim()) {
            newErrors.jobTitle = "Job title is required";
        }

        if (!formData.location?.trim()) {
            newErrors.location = "Location is required";
        }

        if (!formData.bio?.trim() || formData.bio.length < 50) {
            newErrors.bio = "Bio must be at least 50 characters";
        }

        if (formData.phone && !/^[\+]?[1-9][\d]{0,15}$/.test(formData.phone.replace(/\D/g, ''))) {
            newErrors.phone = "Please enter a valid phone number";
        }

        if (formData.age && (isNaN(formData.age) || formData.age < 1 || formData.age > 150)) {
            newErrors.age = "Please enter a valid age (1-150)";
        }

        return newErrors;
    };

    const handleSave = async () => {
        const validationErrors = validateForm();

        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }

        setIsSaving(true);

        try {
            let profileImageUrl = imagePreview;

            // Upload new image if selected (and it's a new file, not already a URL)
            if (profileImage && typeof profileImage === 'object') {
                try {
                    const uploadedUrl = await uploadProfileImage(profileImage);
                    profileImageUrl = uploadedUrl;
                } catch (uploadError) {
                    // If image upload fails, still save other profile data
                    console.warn("Image upload failed, but saving other profile data");
                }
            }

            // Prepare data with profile image
            const updatedProfile = {
                ...formData,
                profileImage: profileImageUrl
            };

            // Save to database using the updateUserData prop
            const success = await updateUserData({
                profile: updatedProfile
            });

            if (success) {
                // Update local state
                setUserData(prev => ({
                    ...prev,
                    profile: updatedProfile
                }));
                setIsEditing(false);
                setErrors({});
                alert("Profile updated successfully!");
            } else {
                alert("Failed to update profile. Please try again.");
            }
        } catch (error) {
            console.error("Error saving profile:", error);
            alert("Failed to save profile. Please try again.");
        } finally {
            setIsSaving(false);
        }
    };

    const isComplete = () => {
        return formData.jobTitle && formData.location && formData.bio && formData.bio.length >= 50;
    };

    // Show loading if userData is null
    if (!userData) {
        return (
            <div className="card shadow-sm">
                <div className="card-body text-center">
                    <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Loading...</span>
                    </div>
                    <p className="mt-2">Loading profile...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="card shadow-sm">
            <div className="card-header d-flex justify-content-between align-items-center">
                <div>
                    <h5 className="mb-0">Profile Information</h5>
                    <small className="text-muted">Required for resume generation</small>
                </div>
                <button
                    className={`btn ${isEditing ? "btn-danger" : "btn-primary"}`}
                    onClick={() => {
                        if (isEditing) {
                            // Reset form on cancel
                            setFormData({
                                bio: userData?.profile?.bio || "",
                                jobTitle: userData?.profile?.jobTitle || "",
                                location: userData?.profile?.location || "",
                                phone: userData?.profile?.phone || "",
                                age: userData?.profile?.age || "",
                                gender: userData?.profile?.gender || "",
                                education: userData?.profile?.education || "",
                            });
                            setProfileImage(null);
                            setImagePreview(userData?.profile?.profileImage || "");
                            setErrors({});
                        }
                        setIsEditing(!isEditing);
                    }}
                    disabled={isSaving || isUploading}
                >
                    {isEditing ? "Cancel" : "Edit Profile"}
                </button>
            </div>
            <div className="card-body">
                {isEditing ? (
                    <form>
                        {/* Profile Photo Upload Section */}
                        <div className="row mb-4">
                            <div className="col-md-3">
                                <div className="text-center">
                                    <div className="position-relative d-inline-block">
                                        <div 
                                            className="rounded-circle bg-light border d-flex align-items-center justify-content-center overflow-hidden"
                                            style={{ width: "150px", height: "150px" }}
                                        >
                                            {imagePreview ? (
                                                <img 
                                                    src={imagePreview} 
                                                    alt="Profile preview" 
                                                    className="w-100 h-100 object-fit-cover"
                                                />
                                            ) : (
                                                <div className="text-secondary">
                                                    <i className="bi bi-person display-4"></i>
                                                    <small className="d-block mt-1">No photo</small>
                                                </div>
                                            )}
                                        </div>
                                        {isUploading && (
                                            <div className="position-absolute top-0 start-0 w-100 h-100 bg-dark bg-opacity-50 d-flex align-items-center justify-content-center rounded-circle">
                                                <div className="spinner-border spinner-border-sm text-white" role="status">
                                                    <span className="visually-hidden">Uploading...</span>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                            <div className="col-md-9">
                                <label className="form-label fw-bold">Profile Photo</label>
                                <p className="text-muted small">
                                    Upload a professional photo. Recommended: Square image, 500x500 pixels, less than 5MB.
                                </p>
                                <div className="d-flex gap-2">
                                    <div>
                                        <input
                                            type="file"
                                            ref={fileInputRef}
                                            accept="image/*"
                                            onChange={handleImageChange}
                                            className="form-control"
                                            style={{ display: 'none' }}
                                            id="profileImageInput"
                                        />
                                        <label htmlFor="profileImageInput" className="btn btn-outline-primary">
                                            <i className="bi bi-cloud-upload me-2"></i>
                                            Choose Photo
                                        </label>
                                    </div>
                                    {imagePreview && (
                                        <button
                                            type="button"
                                            className="btn btn-outline-danger"
                                            onClick={handleRemoveImage}
                                            disabled={isUploading}
                                        >
                                            <i className="bi bi-trash me-2"></i>
                                            Remove
                                        </button>
                                    )}
                                </div>
                                {profileImage && (
                                    <small className="text-muted d-block mt-2">
                                        Selected: {profileImage.name} ({(profileImage.size / 1024).toFixed(1)} KB)
                                    </small>
                                )}
                            </div>
                        </div>

                        <div className="row">
                            <div className="col-md-6 mb-3">
                                <label className="form-label">
                                    Job Title *
                                    {!formData.jobTitle && <span className="text-danger ms-1">(Required)</span>}
                                </label>
                                <input
                                    type="text"
                                    className={`form-control ${errors.jobTitle ? "is-invalid" : ""}`}
                                    name="jobTitle"
                                    value={formData.jobTitle}
                                    onChange={handleChange}
                                    placeholder="e.g., Full Stack Developer"
                                    required
                                />
                                {errors.jobTitle && <div className="invalid-feedback">{errors.jobTitle}</div>}
                                <small className="text-muted">This will appear on your portfolio and resume</small>
                            </div>

                            <div className="col-md-6 mb-3">
                                <label className="form-label">
                                    Location *
                                    {!formData.location && <span className="text-danger ms-1">(Required)</span>}
                                </label>
                                <input
                                    type="text"
                                    className={`form-control ${errors.location ? "is-invalid" : ""}`}
                                    name="location"
                                    value={formData.location}
                                    onChange={handleChange}
                                    placeholder="e.g., Lagos, Nigeria"
                                    required
                                />
                                {errors.location && <div className="invalid-feedback">{errors.location}</div>}
                            </div>
                        </div>

                        <div className="mb-3">
                            <label className="form-label">
                                Bio/About Me *
                                {(!formData.bio || formData.bio.length < 50) && (
                                    <span className="text-danger ms-1">({formData.bio.length}/50 characters)</span>
                                )}
                            </label>
                            <textarea
                                className={`form-control ${errors.bio ? "is-invalid" : ""}`}
                                name="bio"
                                rows="4"
                                value={formData.bio}
                                onChange={handleChange}
                                placeholder="Tell us about yourself, your experience, and what you do..."
                                required
                            />
                            {errors.bio ? (
                                <div className="invalid-feedback">{errors.bio}</div>
                            ) : (
                                <small className="text-muted">
                                    {formData.bio.length}/50 characters (minimum 50 required)
                                </small>
                            )}
                        </div>

                        <div className="row">
                            <div className="col-md-4 mb-3">
                                <label className="form-label">Phone Number (Optional)</label>
                                <input
                                    type="tel"
                                    className={`form-control ${errors.phone ? "is-invalid" : ""}`}
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    placeholder="+234 123 456 7890"
                                />
                                {errors.phone && <div className="invalid-feedback">{errors.phone}</div>}
                                <small className="text-muted">For contact purposes</small>
                            </div>

                            <div className="col-md-4 mb-3">
                                <label className="form-label">Age (Optional)</label>
                                <input
                                    type="number"
                                    className={`form-control ${errors.age ? "is-invalid" : ""}`}
                                    name="age"
                                    value={formData.age}
                                    onChange={handleChange}
                                    placeholder="e.g., 25"
                                    min="1"
                                    max="150"
                                />
                                {errors.age && <div className="invalid-feedback">{errors.age}</div>}
                            </div>

                            <div className="col-md-4 mb-3">
                                <label className="form-label">Gender (Optional)</label>
                                <select
                                    className="form-control"
                                    name="gender"
                                    value={formData.gender}
                                    onChange={handleChange}
                                >
                                    <option value="">Select Gender</option>
                                    <option value="male">Male</option>
                                    <option value="female">Female</option>
                                    <option value="other">Other</option>
                                    <option value="prefer-not-to-say">Prefer not to say</option>
                                </select>
                            </div>
                        </div>

                        <div className="mb-3">
                            <label className="form-label">Education (Optional)</label>
                            <textarea
                                className="form-control"
                                name="education"
                                rows="3"
                                value={formData.education}
                                onChange={handleChange}
                                placeholder="e.g., B.Sc Computer Science, University of Lagos (2018-2022)"
                            />
                            <small className="text-muted">List your educational background</small>
                        </div>

                        <div className="d-flex justify-content-between align-items-center mt-4">
                            <div>
                                {isComplete() ? (
                                    <span className="text-success">✅ All required fields completed</span>
                                ) : (
                                    <span className="text-warning">⚠️ Complete all required fields</span>
                                )}
                            </div>
                            <button
                                type="button"
                                className="btn btn-success"
                                onClick={handleSave}
                                disabled={isSaving || isUploading}
                            >
                                {isSaving ? (
                                    <>
                                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                        Saving...
                                    </>
                                ) : isUploading ? (
                                    <>
                                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                        Uploading Image...
                                    </>
                                ) : (
                                    "Save Changes"
                                )}
                            </button>
                        </div>
                    </form>
                ) : (
                    <div>
                        {/* Display View Mode */}
                        <div className="row mb-4">
                            <div className="col-md-3">
                                <div className="text-center">
                                    <div className="position-relative d-inline-block">
                                        <div 
                                            className="rounded-circle bg-light border d-inline-flex align-items-center justify-content-center overflow-hidden mb-3"
                                            style={{ width: "150px", height: "150px" }}
                                        >
                                            {userData?.profile?.profileImage ? (
                                                <img 
                                                    src={userData.profile.profileImage} 
                                                    alt="Profile" 
                                                    className="w-100 h-100 object-fit-cover"
                                                />
                                            ) : (
                                                <div className="text-secondary">
                                                    <i className="bi bi-person display-4"></i>
                                                    <small className="d-block mt-1">No photo</small>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="col-md-9">
                                <div className="mb-3">
                                    {isComplete() ? (
                                        <span className="badge bg-success">Profile Complete ✅</span>
                                    ) : (
                                        <span className="badge bg-warning">Profile Incomplete ⚠️</span>
                                    )}
                                </div>
                                
                                <div className="mb-4">
                                    <h6>About Me</h6>
                                    {userData?.profile?.bio ? (
                                        <>
                                            <p className="text-muted">{userData.profile.bio}</p>
                                            <small className="text-muted">{userData.profile.bio.length} characters</small>
                                        </>
                                    ) : (
                                        <p className="text-danger fst-italic">No bio added yet. This is required for resume generation.</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="row">
                            <div className="col-md-6 mb-3">
                                <h6>Job Title</h6>
                                {userData?.profile?.jobTitle ? (
                                    <p className="text-muted">{userData.profile.jobTitle}</p>
                                ) : (
                                    <p className="text-danger fst-italic">Required for resume</p>
                                )}
                            </div>
                            <div className="col-md-6 mb-3">
                                <h6>Location</h6>
                                {userData?.profile?.location ? (
                                    <p className="text-muted">{userData.profile.location}</p>
                                ) : (
                                    <p className="text-danger fst-italic">Required for resume</p>
                                )}
                            </div>
                            <div className="col-md-4 mb-3">
                                <h6>Phone</h6>
                                <p className="text-muted">{userData?.profile?.phone || "Not provided"}</p>
                            </div>
                            <div className="col-md-4 mb-3">
                                <h6>Age</h6>
                                <p className="text-muted">{userData?.profile?.age || "Not provided"}</p>
                            </div>
                            <div className="col-md-4 mb-3">
                                <h6>Gender</h6>
                                <p className="text-muted">{userData?.profile?.gender || "Not provided"}</p>
                            </div>
                            <div className="col-md-12 mb-3">
                                <h6>Education</h6>
                                <p className="text-muted">{userData?.profile?.education || "Not provided"}</p>
                            </div>
                            <div className="col-md-12 mb-3">
                                <h6>Email</h6>
                                <p className="text-muted">{userData?.email}</p>
                            </div>
                        </div>

                        {/* Missing Requirements Alert */}
                        {!isComplete() && (
                            <div className="alert alert-warning mt-3">
                                <strong>Complete your profile to unlock resume generation:</strong>
                                <ul className="mb-0">
                                    {!userData?.profile?.jobTitle && <li>Add your job title</li>}
                                    {!userData?.profile?.location && <li>Add your location</li>}
                                    {(!userData?.profile?.bio || userData.profile.bio.length < 50) && (
                                        <li>Write a bio (at least 50 characters)</li>
                                    )}
                                </ul>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}