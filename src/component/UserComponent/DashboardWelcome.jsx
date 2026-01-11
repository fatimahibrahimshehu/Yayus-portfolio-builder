"use client";

import React, { useState, useEffect } from "react";

export default function DashboardWelcome({ userData }) {
    const [requirements, setRequirements] = useState({
        profileComplete: false,
        skillsAdded: false,
        projectsAdded: false,
        bioAdded: false,
        contactAdded: false
    });

    const [progress, setProgress] = useState(0);

    useEffect(() => {
        // Check what requirements are met
        const checks = {
            profileComplete: userData?.profile?.jobTitle && userData?.profile?.location,
            skillsAdded: userData?.skills && userData.skills.length >= 3,
            projectsAdded: userData?.projects && userData.projects.length >= 1,
            bioAdded: userData?.profile?.bio && userData.profile.bio.length >= 50,
            contactAdded: userData?.profile?.phone || userData?.email
        };

        setRequirements(checks);

        // Calculate progress percentage
        const total = Object.keys(checks).length;
        const completed = Object.values(checks).filter(Boolean).length;
        setProgress(Math.round((completed / total) * 100));
    }, [userData]);

    const getStatusIcon = (isComplete) => {
        return isComplete ? "✅" : "⭕";
    };

    return (
        <div className="container my-4">
            <div className="card shadow-sm">
                <div className="card-body">
                    <h4 className="card-title mb-3">
                        Welcome to Your Dashboard, {userData?.firstName} 👋
                    </h4>

                    <p className="card-text text-muted">
                        Complete these requirements to unlock your portfolio and resume creation.
                    </p>

                    {/* Progress Bar */}
                    <div className="mb-4">
                        <div className="d-flex justify-content-between mb-2">
                            <span className="small">Profile Completion</span>
                            <span className="small fw-bold">{progress}%</span>
                        </div>
                        <div className="progress" style={{ height: "10px" }}>
                            <div
                                className="progress-bar bg-success"
                                role="progressbar"
                                style={{ width: `${progress}%` }}
                                aria-valuenow={progress}
                                aria-valuemin="0"
                                aria-valuemax="100"
                            ></div>
                        </div>
                    </div>

                    {/* Requirements Checklist */}
                    <div className="requirements-checklist">
                        <h6 className="mb-3">Requirements Checklist:</h6>

                        <div className="row">
                            <div className="col-md-6">
                                <div className="d-flex align-items-center mb-3">
                                    <span className="me-2 fs-5">{getStatusIcon(requirements.profileComplete)}</span>
                                    <div>
                                        <strong>Basic Profile</strong>
                                        <p className="small text-muted mb-0">Add your job title and location</p>
                                    </div>
                                </div>

                                <div className="d-flex align-items-center mb-3">
                                    <span className="me-2 fs-5">{getStatusIcon(requirements.bioAdded)}</span>
                                    <div>
                                        <strong>Professional Bio</strong>
                                        <p className="small text-muted mb-0">Write a bio (at least 50 characters)</p>
                                    </div>
                                </div>

                                <div className="d-flex align-items-center mb-3">
                                    <span className="me-2 fs-5">{getStatusIcon(requirements.contactAdded)}</span>
                                    <div>
                                        <strong>Contact Information</strong>
                                        <p className="small text-muted mb-0">Add phone or verify email</p>
                                    </div>
                                </div>
                            </div>

                            <div className="col-md-6">
                                <div className="d-flex align-items-center mb-3">
                                    <span className="me-2 fs-5">{getStatusIcon(requirements.skillsAdded)}</span>
                                    <div>
                                        <strong>Skills</strong>
                                        <p className="small text-muted mb-0">Add at least 3 skills</p>
                                    </div>
                                </div>

                                <div className="d-flex align-items-center mb-3">
                                    <span className="me-2 fs-5">{getStatusIcon(requirements.projectsAdded)}</span>
                                    <div>
                                        <strong>Projects</strong>
                                        <p className="small text-muted mb-0">Add at least 1 project</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Completion Message */}
                        {progress === 100 ? (
                            <div className="alert alert-success mt-3">
                                <strong>🎉 All requirements completed!</strong>
                                <p className="mb-0">You can now create your portfolio and generate resumes.</p>
                            </div>
                        ) : (
                            <div className="alert alert-warning mt-3">
                                <strong>⚠️ Complete {100 - progress}% more to unlock all features</strong>
                                <p className="mb-0">Finish the checklist above to access resume generation.</p>
                            </div>
                        )}
                    </div>

                    {/* Quick Stats */}
                    <div className="row mt-4 pt-3 border-top">
                        <div className="col-md-3 text-center">
                            <div className="display-6 fw-bold text-primary">{userData?.skills?.length || 0}</div>
                            <small className="text-muted">Skills Added</small>
                        </div>
                        <div className="col-md-3 text-center">
                            <div className="display-6 fw-bold text-success">{userData?.projects?.length || 0}</div>
                            <small className="text-muted">Projects</small>
                        </div>
                        <div className="col-md-3 text-center">
                            <div className="display-6 fw-bold text-warning">{progress}%</div>
                            <small className="text-muted">Profile Complete</small>
                        </div>
                        <div className="col-md-3 text-center">
                            <div className="display-6 fw-bold text-info">{userData?.links?.length || 0}</div>
                            <small className="text-muted">Social Links</small>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}