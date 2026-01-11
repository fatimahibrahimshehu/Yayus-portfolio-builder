"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import "bootstrap/dist/css/bootstrap.min.css";
import DashboardWelcome from "@/component/UserComponent/DashboardWelcome";
import Profile from "@/component/UserComponent/Profile";
import SkillsSection from "@/component/UserComponent/SkillsSection";
import ProjectsSection from "@/component/UserComponent/ProjectsSection";
import LinksSection from "@/component/UserComponent/LinksSection";
import ResumeGenerator from "@/component/UserComponent/ResumeGenerator";
import PortfolioBuilder from "@/component/UserComponent/PortfolioBuilder";

export default function UserDashboard() {
  const router = useRouter();
  const [activeSection, setActiveSection] = useState("dashboard");
  const [userData, setUserData] = useState({
    id: "",
    firstName: "",
    surname: "",
    email: "",
    profile: {
      bio: "",
      jobTitle: "",
      location: "",
      phone: "",
      age: "",
      gender: "",
      education: "",
    },
    skills: [],
    projects: [],
    links: [],
    resume: null,
    portfolio: null
  });
  const [loading, setLoading] = useState(true);
  const [resumeRequirementsMet, setResumeRequirementsMet] = useState(false);
  const [portfolioRequirementsMet, setPortfolioRequirementsMet] = useState(false);

  useEffect(() => {
    const checkAuthAndFetchData = async () => {
      const user = localStorage.getItem("user");
      if (!user) {
        router.replace("/user-signin");
        return;
      }

      try {
        const parsedUser = JSON.parse(user);

        // Initialize with basic user data from localStorage
        const initialUserData = {
          id: parsedUser.id || parsedUser._id || "",
          firstName: parsedUser.firstName || "",
          surname: parsedUser.surname || "",
          email: parsedUser.email || "",
          profile: {
            bio: parsedUser.profile?.bio || parsedUser.bio || "",
            jobTitle: parsedUser.profile?.jobTitle || parsedUser.jobTitle || "",
            location: parsedUser.profile?.location || parsedUser.location || "",
            phone: parsedUser.profile?.phone || parsedUser.phone || "",
            age: parsedUser.profile?.age || parsedUser.age || "",
            gender: parsedUser.profile?.gender || parsedUser.gender || "",
            education: parsedUser.profile?.education || parsedUser.education || "",
          },
          skills: parsedUser.skills || [],
          projects: parsedUser.projects || [],
          links: parsedUser.links || [],
          resume: parsedUser.resume || null,
          portfolio: parsedUser.portfolio || null
        };

        setUserData(initialUserData);

        // Try to fetch additional data from API if available
        if (parsedUser.id || parsedUser._id) {
          await fetchUserData(parsedUser.id || parsedUser._id);
        }

        setLoading(false);
      } catch (error) {
        console.error("Error parsing user data:", error);
        setLoading(false);
      }
    };

    checkAuthAndFetchData();
  }, [router]);

  // In UserDashboard component
  const fetchUserData = async (userId) => {
    try {
      if (!userId) return;
      const res = await fetch(`/api/users/${userId}`, { credentials: 'include' });
      if (!res.ok) {
        console.warn("Failed to fetch user from API:", res.status);
        return;
      }
      const payload = await res.json();
      if (!payload.success || !payload.user) return;

      const user = payload.user;
      // Normalize id field
      const normalized = {
        id: user._id ? user._id.toString() : user.id || "",
        firstName: user.firstName,
        surname: user.surname,
        email: user.email,
        profile: user.profile || {},
        skills: user.skills || [],
        projects: user.projects || [],
        links: user.links || [],
        resume: user.resume || (user.resumeId ? user.resumeId : null),
        portfolio: user.portfolio || (user.portfolioId ? user.portfolioId : null),
        // any other fields you need
      };

      setUserData(prev => ({ ...prev, ...normalized }));

      // Update localStorage with the fresh server-side user
      try {
        const stored = localStorage.getItem("user");
        if (stored) {
          const parsed = JSON.parse(stored);
          const merged = { ...parsed, ...normalized };
          localStorage.setItem("user", JSON.stringify(merged));
        } else {
          localStorage.setItem("user", JSON.stringify(normalized));
        }
      } catch (e) {
        console.warn("Could not update localStorage with server user:", e);
      }
    } catch (error) {
      console.error("Error fetching from API:", error.message);
    }
  };

  const updateUserData = async (updatedData) => {
    try {
      // Keep previous in case we need rollback
      const previous = { ...userData };

      // Optimistic UI update
      setUserData(prev => ({ ...prev, ...updatedData }));

      // Update localStorage optimistically
      try {
        const stored = localStorage.getItem("user");
        if (stored) {
          const parsed = JSON.parse(stored);
          const merged = { ...parsed, ...updatedData, profile: { ...parsed.profile, ...(updatedData.profile || {}) } };
          localStorage.setItem("user", JSON.stringify(merged));
        }
      } catch (e) {
        console.warn("Could not update localStorage:", e);
      }

      // Persist to server when we have id
      const userId = userData.id || userData._id;
      if (userId) {
        const res = await fetch(`/api/users/update`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ userId, ...updatedData })
        });

        if (!res.ok) {
          const errBody = await res.json().catch(() => ({ message: "Unknown server error" }));
          // rollback UI and localStorage if desired
          setUserData(previous);
          // restore localStorage
          try {
            localStorage.setItem("user", JSON.stringify(previous));
          } catch (e) { }
          throw new Error(errBody.message || "Failed to save user");
        }

        const result = await res.json();
        // If server returns updated user, use it to update state/localStorage
        if (result.success && result.user) {
          const serverUser = result.user;
          const normalized = {
            id: serverUser._id ? serverUser._id.toString() : serverUser.id || userId,
            ...serverUser,
            profile: serverUser.profile || (updatedData.profile || userData.profile)
          };
          setUserData(prev => ({ ...prev, ...normalized }));
          try {
            localStorage.setItem("user", JSON.stringify(normalized));
          } catch (e) { }
        }
      } else {
        console.warn("No userId available; updated only localStorage");
      }

      return true;
    } catch (error) {
      console.error("Error updating user data:", error);
      return false;
    }
  };

  // Check if requirements are met
  useEffect(() => {
    if (userData) {
      // Resume Requirements (Strict - for formal job applications)
      const checkResumeRequirements = () => {
        const hasProfile = userData?.profile?.jobTitle && userData?.profile?.location;
        const hasBio = userData?.profile?.bio && userData.profile.bio.length >= 50;
        const hasSkills = userData?.skills && userData.skills.length >= 3;
        const hasProjects = userData?.projects && userData.projects.length >= 1;

        return hasProfile && hasBio && hasSkills && hasProjects;
      };

      // Portfolio Requirements (Less strict - for creative showcase)
      const checkPortfolioRequirements = () => {
        const hasProfile = userData?.profile?.jobTitle && userData?.profile?.location;
        const hasBio = userData?.profile?.bio && userData.profile.bio.length >= 30;
        const hasProjects = userData?.projects && userData.projects.length >= 1;

        return hasProfile && hasBio && hasProjects;
      };

      setResumeRequirementsMet(checkResumeRequirements());
      setPortfolioRequirementsMet(checkPortfolioRequirements());
    }
  }, [userData]);

  // Handle logout
  const handleLogout = () => {
    localStorage.removeItem("user");
    router.replace("/user-signin");
  };

  if (loading) {
    return (
      <div className="container my-5">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-2">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  // Calculate completion percentages
  const calculateResumeProgress = () => {
    const checks = [
      userData?.profile?.jobTitle && userData?.profile?.location,
      userData?.profile?.bio && userData.profile.bio.length >= 50,
      userData?.skills && userData.skills.length >= 3,
      userData?.projects && userData.projects.length >= 1
    ];
    const completed = checks.filter(Boolean).length;
    return Math.round((completed / checks.length) * 100);
  };

  const calculatePortfolioProgress = () => {
    const checks = [
      userData?.profile?.jobTitle && userData?.profile?.location,
      userData?.profile?.bio && userData.profile.bio.length >= 30,
      userData?.projects && userData.projects.length >= 1
    ];
    const completed = checks.filter(Boolean).length;
    return Math.round((completed / checks.length) * 100);
  };

  const resumeProgress = calculateResumeProgress();
  const portfolioProgress = calculatePortfolioProgress();

  return (
    <div className="container-fluid">
      <div className="row min-vh-100">

        {/* Sidebar */}
        <aside className="col-md-3 col-lg-2 bg-primary text-white p-4">
            {/* User Info */}
            <div className="text-center mb-4">
              <div className="text-center mb-4">
                <div className="position-relative d-inline-block mb-2">
                  <div
                    className="rounded-circle bg-white d-flex align-items-center justify-content-center overflow-hidden"
                    style={{ width: "80px", height: "80px" }}
                  >
                    {userData?.profile?.profileImage ? (
                      <img
                        src={userData.profile.profileImage}
                        alt="Profile"
                        className="w-100 h-100 object-fit-cover"
                      />
                    ) : (
                      <span className="text-primary fs-3 fw-bold">
                        {userData?.firstName?.charAt(0) || "U"}{userData?.surname?.charAt(0) || "S"}
                      </span>
                    )}
                  </div>
                </div>
                <h5 className="mb-1">{userData?.firstName || "User"} {userData?.surname || ""}</h5>
                <p className="small text-light mb-0">{userData?.email || "No email"}</p>
                <div className="mt-2 d-flex flex-column gap-1">
                  <span className={`badge ${resumeRequirementsMet ? "bg-success" : "bg-warning"}`}>
                    Resume: {resumeRequirementsMet ? "Ready" : `${resumeProgress}%`}
                  </span>
                  <span className={`badge ${portfolioRequirementsMet ? "bg-info" : "bg-secondary"}`}>
                    Portfolio: {portfolioRequirementsMet ? "Ready" : `${portfolioProgress}%`}
                  </span>
                </div>
              </div>

              {/* Navigation */}
              <nav className="flex-grow-1">
                <ul className="nav flex-column gap-2">
                  <li className="nav-item">
                    <button
                      className={`nav-link text-white w-100 text-start ${activeSection === "dashboard" ? "fw-bold bg-dark bg-opacity-25" : ""}`}
                      onClick={() => setActiveSection("dashboard")}
                    >
                      📊 Dashboard
                    </button>
                  </li>
                  <li className="nav-item">
                    <button
                      className={`nav-link text-white w-100 text-start ${activeSection === "profile" ? "fw-bold bg-dark bg-opacity-25" : ""}`}
                      onClick={() => setActiveSection("profile")}
                    >
                      👤 Profile
                    </button>
                  </li>
                  <li className="nav-item">
                    <button
                      className={`nav-link text-white w-100 text-start ${activeSection === "skills" ? "fw-bold bg-dark bg-opacity-25" : ""}`}
                      onClick={() => setActiveSection("skills")}
                    >
                      🛠️ Skills
                    </button>
                  </li>
                  <li className="nav-item">
                    <button
                      className={`nav-link text-white w-100 text-start ${activeSection === "projects" ? "fw-bold bg-dark bg-opacity-25" : ""}`}
                      onClick={() => setActiveSection("projects")}
                    >
                      📁 Projects
                    </button>
                  </li>
                  <li className="nav-item">
                    <button
                      className={`nav-link text-white w-100 text-start ${activeSection === "links" ? "fw-bold bg-dark bg-opacity-25" : ""}`}
                      onClick={() => setActiveSection("links")}
                    >
                      🔗 Links
                    </button>
                  </li>

                  {/* Resume Section */}
                  <li className="nav-item mt-3">
                    <small className="text-light opacity-75">RESUME</small>
                    <button
                      className={`nav-link text-white w-100 text-start ${activeSection === "resume" ? "fw-bold bg-dark bg-opacity-25" : ""} ${!resumeRequirementsMet ? "opacity-50" : ""}`}
                      onClick={() => resumeRequirementsMet && setActiveSection("resume")}
                      disabled={!resumeRequirementsMet}
                    >
                      📄 Generate Resume
                    </button>
                    {!resumeRequirementsMet && (
                      <small className="text-warning d-block mt-1">
                        Complete resume requirements
                      </small>
                    )}
                  </li>

                  {/* Portfolio Section */}
                  <li className="nav-item">
                    <small className="text-light opacity-75">PORTFOLIO</small>
                    <button
                      className={`nav-link text-white w-100 text-start ${activeSection === "portfolio" ? "fw-bold bg-dark bg-opacity-25" : ""} ${!portfolioRequirementsMet ? "opacity-50" : ""}`}
                      onClick={() => portfolioRequirementsMet && setActiveSection("portfolio")}
                      disabled={!portfolioRequirementsMet}
                    >
                      🎨 Build Portfolio
                    </button>
                    {!portfolioRequirementsMet && (
                      <small className="text-info d-block mt-1">
                        Complete portfolio requirements
                      </small>
                    )}
                  </li>
                </ul>
              </nav>

              {/* Logout Button */}
              <div className="mt-auto">
                <button
                  className="btn btn-outline-light w-100"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </div>
            </div>
        </aside>

        {/* Main Content */}
        <main className="col-md-9 col-lg-10 p-4 bg-light">
          <div className="container-fluid">
            {/* Header */}
            <div className="d-flex justify-content-between align-items-center mb-4">
              <div>
                <h2 className="mb-0">
                  {activeSection === "dashboard" && "Dashboard"}
                  {activeSection === "profile" && "Profile"}
                  {activeSection === "skills" && "Skills"}
                  {activeSection === "projects" && "Projects"}
                  {activeSection === "links" && "Links"}
                  {activeSection === "resume" && "Resume Generator"}
                  {activeSection === "portfolio" && "Portfolio Builder"}
                </h2>
                <p className="text-muted mb-0 small">
                  {activeSection === "dashboard" && "Overview and progress tracking"}
                  {activeSection === "profile" && "Complete your personal information"}
                  {activeSection === "skills" && "Add your technical and professional skills"}
                  {activeSection === "projects" && "Showcase your work and experience"}
                  {activeSection === "links" && "Add social and professional links"}
                  {activeSection === "resume" && "Create and download your professional resume"}
                  {activeSection === "portfolio" && "Build your creative portfolio website"}
                </p>
              </div>
              <div className="d-flex gap-2">
                <div className={`badge ${resumeRequirementsMet ? "bg-success" : "bg-warning"}`}>
                  Resume: {resumeRequirementsMet ? "Ready" : `${resumeProgress}%`}
                </div>
                <div className={`badge ${portfolioRequirementsMet ? "bg-info" : "bg-secondary"}`}>
                  Portfolio: {portfolioRequirementsMet ? "Ready" : `${portfolioProgress}%`}
                </div>
              </div>
            </div>

            {/* Requirements Alert */}
            {!resumeRequirementsMet && activeSection === "resume" && (
              <div className="alert alert-warning mb-4">
                <strong>⚠️ Complete resume requirements to unlock resume generation:</strong>
                <ul className="mb-0 mt-2">
                  {(!userData?.profile?.jobTitle || !userData?.profile?.location) && (
                    <li>Add your job title and location in Profile section</li>
                  )}
                  {(!userData?.profile?.bio || userData.profile.bio.length < 50) && (
                    <li>Write a bio with at least 50 characters in Profile section</li>
                  )}
                  {(!userData?.skills || userData.skills.length < 3) && (
                    <li>Add at least 3 skills in Skills section</li>
                  )}
                  {(!userData?.projects || userData.projects.length < 1) && (
                    <li>Add at least 1 project in Projects section</li>
                  )}
                </ul>
              </div>
            )}

            {!portfolioRequirementsMet && activeSection === "portfolio" && (
              <div className="alert alert-info mb-4">
                <strong>ℹ️ Complete portfolio requirements to build your portfolio:</strong>
                <ul className="mb-0 mt-2">
                  {(!userData?.profile?.jobTitle || !userData?.profile?.location) && (
                    <li>Add your job title and location in Profile section</li>
                  )}
                  {(!userData?.profile?.bio || userData.profile.bio.length < 30) && (
                    <li>Write a bio with at least 30 characters in Profile section</li>
                  )}
                  {(!userData?.projects || userData.projects.length < 1) && (
                    <li>Add at least 1 project in Projects section</li>
                  )}
                </ul>
              </div>
            )}

            {/* Content Sections */}
            <div className="row">
              <div className="col-12">
                {activeSection === "dashboard" && (
                  <>
                    <DashboardWelcome
                      userData={userData}
                      resumeProgress={resumeProgress}
                      portfolioProgress={portfolioProgress}
                      resumeRequirementsMet={resumeRequirementsMet}
                      portfolioRequirementsMet={portfolioRequirementsMet}
                    />

                    {/* Feature Cards */}
                    <div className="row mt-4">
                      {/* Resume Card */}
                      <div className="col-md-6 mb-4">
                        <div className={`card h-100 ${resumeRequirementsMet ? "border-success" : "border-warning"}`}>
                          <div className="card-header">
                            <h5 className="mb-0">
                              <span className="me-2">📄</span>
                              Resume Generator
                            </h5>
                          </div>
                          <div className="card-body">
                            <p className="card-text">
                              <strong>For Job Applications</strong><br />
                              Create professional, ATS-friendly resumes for formal employment.
                            </p>
                            {userData?.resume && (
                              <div className="alert alert-success py-2 mb-3">
                                <small>
                                  <strong>✅ Resume created:</strong> {userData.resume.title}
                                  <br />
                                  <small>Last updated: {new Date(userData.resume.updatedAt || userData.resume.lastGenerated).toLocaleDateString()}</small>
                                </small>
                              </div>
                            )}
                            <div className="mb-3">
                              <strong>Requirements:</strong>
                              <ul className="small mb-3">
                                <li>Job title & location</li>
                                <li>Bio (50+ characters)</li>
                                <li>3+ skills</li>
                                <li>1+ project</li>
                              </ul>
                            </div>
                            <button
                              className={`btn w-100 ${resumeRequirementsMet ? "btn-success" : "btn-outline-warning"}`}
                              onClick={() => resumeRequirementsMet ? setActiveSection("resume") : null}
                              disabled={!resumeRequirementsMet}
                            >
                              {resumeRequirementsMet ? (userData?.resume ? "Update Resume" : "Generate Resume") : `Complete ${resumeProgress}%`}
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Portfolio Card */}
                      <div className="col-md-6 mb-4">
                        <div className={`card h-100 ${portfolioRequirementsMet ? "border-info" : "border-secondary"}`}>
                          <div className="card-header">
                            <h5 className="mb-0">
                              <span className="me-2">🎨</span>
                              Portfolio Builder
                            </h5>
                          </div>
                          <div className="card-body">
                            <p className="card-text">
                              <strong>For Showcasing Work</strong><br />
                              Build a creative portfolio website to attract clients and showcase projects.
                            </p>
                            {userData?.portfolio && (
                              <div className="alert alert-info py-2 mb-3">
                                <small>
                                  <strong>🎨 Portfolio created:</strong> {userData.portfolio.title}
                                  <br />
                                  <small>Status: {userData.portfolio.isPublished ? 'Published' : 'Draft'}</small>
                                </small>
                              </div>
                            )}
                            <div className="mb-3">
                              <strong>Requirements:</strong>
                              <ul className="small mb-3">
                                <li>Job title & location</li>
                                <li>Bio (30+ characters)</li>
                                <li>1+ project</li>
                              </ul>
                            </div>
                            <button
                              className={`btn w-100 ${portfolioRequirementsMet ? "btn-info" : "btn-outline-secondary"}`}
                              onClick={() => portfolioRequirementsMet ? setActiveSection("portfolio") : null}
                              disabled={!portfolioRequirementsMet}
                            >
                              {portfolioRequirementsMet ? (userData?.portfolio ? "View Portfolio" : "Build Portfolio") : `Complete ${portfolioProgress}%`}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {activeSection === "profile" && (
                  <Profile
                    userData={userData}
                    setUserData={setUserData}
                    updateUserData={updateUserData}
                  />
                )}

                {activeSection === "skills" && (
                  <SkillsSection
                    skills={userData?.skills || []}
                    setUserData={setUserData}
                    updateUserData={updateUserData}
                  />
                )}

                {activeSection === "projects" && (
                  <ProjectsSection
                    projects={userData?.projects || []}
                    setUserData={setUserData}
                    updateUserData={updateUserData}
                  />
                )}

                {activeSection === "links" && (
                  <LinksSection
                    links={userData?.links || []}
                    setUserData={setUserData}
                    updateUserData={updateUserData}
                  />
                )}

                {activeSection === "resume" && (
                  <ResumeGenerator
                    userData={userData}
                    requirementsMet={resumeRequirementsMet}
                  />
                )}

                {activeSection === "portfolio" && (
                  <PortfolioBuilder
                    userData={userData}
                    requirementsMet={portfolioRequirementsMet}
                  />
                )}
              </div>
            </div>

            {/* Completion Messages */}
            {resumeRequirementsMet && activeSection === "profile" && (
              <div className="alert alert-success mt-4">
                <div className="d-flex align-items-center">
                  <div className="me-3">
                    <span className="display-6">✅</span>
                  </div>
                  <div>
                    <h5 className="mb-1">Resume Requirements Complete!</h5>
                    <p className="mb-0">
                      You can now generate your professional resume.
                      <button
                        className="btn btn-sm btn-outline-success ms-2"
                        onClick={() => setActiveSection("resume")}
                      >
                        Go to Resume Generator
                      </button>
                    </p>
                  </div>
                </div>
              </div>
            )}

            {portfolioRequirementsMet && activeSection === "profile" && !resumeRequirementsMet && (
              <div className="alert alert-info mt-4">
                <div className="d-flex align-items-center">
                  <div className="me-3">
                    <span className="display-6">🎨</span>
                  </div>
                  <div>
                    <h5 className="mb-1">Portfolio Requirements Complete!</h5>
                    <p className="mb-0">
                      You can now build your creative portfolio.
                      <button
                        className="btn btn-sm btn-outline-info ms-2"
                        onClick={() => setActiveSection("portfolio")}
                      >
                        Go to Portfolio Builder
                      </button>
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}