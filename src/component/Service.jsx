"use client";

export default function Services() {
    return (
        <>
            {/* Page Header */}
            <div className="text-center mb-5">
                <h2 className="fw-bold text-warning">Our Services</h2>
                <p className="text-muted mt-2">
                    Tools designed to help you build, manage, and showcase your professional profile
                </p>
            </div>

            <div className="row g-4">
                {/* Service 1 */}
                <div className="col-md-6 col-lg-4">
                    <div className="card h-100 shadow-sm border-0">
                        <div className="card-body text-center">
                            <i className="bi bi-file-earmark-person fs-1 text-warning mb-3"></i>
                            <h5 className="card-title">Resume Generator</h5>
                            <p className="card-text text-muted">
                                Create professional, ATS-friendly resumes using structured
                                profile data, skills, and project experience.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Service 2 */}
                <div className="col-md-6 col-lg-4">
                    <div className="card h-100 shadow-sm border-0">
                        <div className="card-body text-center">
                            <i className="bi bi-palette fs-1 text-warning mb-3"></i>
                            <h5 className="card-title">Portfolio Builder</h5>
                            <p className="card-text text-muted">
                                Build modern, responsive portfolio websites that showcase
                                your work, skills, and achievements.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Service 3 */}
                <div className="col-md-6 col-lg-4">
                    <div className="card h-100 shadow-sm border-0">
                        <div className="card-body text-center">
                            <i className="bi bi-person-lines-fill fs-1 text-warning mb-3"></i>
                            <h5 className="card-title">Profile Management</h5>
                            <p className="card-text text-muted">
                                Manage your personal details, bio, education, and contact
                                information in one centralized dashboard.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Service 4 */}
                <div className="col-md-6 col-lg-4">
                    <div className="card h-100 shadow-sm border-0">
                        <div className="card-body text-center">
                            <i className="bi bi-kanban fs-1 text-warning mb-3"></i>
                            <h5 className="card-title">Project Showcase</h5>
                            <p className="card-text text-muted">
                                Organize and display your projects with descriptions,
                                technologies used, and live or repository links.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Service 5 */}
                <div className="col-md-6 col-lg-4">
                    <div className="card h-100 shadow-sm border-0">
                        <div className="card-body text-center">
                            <i className="bi bi-stars fs-1 text-warning mb-3"></i>
                            <h5 className="card-title">Skills & Expertise Tracking</h5>
                            <p className="card-text text-muted">
                                Highlight your technical and professional skills to clearly
                                communicate your strengths to recruiters and clients.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Service 6 */}
                <div className="col-md-6 col-lg-4">
                    <div className="card h-100 shadow-sm border-0">
                        <div className="card-body text-center">
                            <i className="bi bi-shield-check fs-1 text-warning mb-3"></i>
                            <h5 className="card-title">Secure Admin Management</h5>
                            <p className="card-text text-muted">
                                Administrative tools for monitoring users, managing templates,
                                and maintaining platform quality.
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Call to Action */}
            <div className="text-center mt-5">
                <h5 className="text-light mb-3">
                    Ready to build your professional presence?
                </h5>
                <p className="text-muted mb-4">
                    Get started today and transform your skills into opportunities.
                </p>
                <a href="/user-signin" className="btn btn-warning px-4">
                    Get Started
                </a>
            </div>
        </>
    );
}
