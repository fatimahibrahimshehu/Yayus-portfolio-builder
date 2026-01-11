"use client";

import React, { useState, useEffect } from "react";
import jsPDF from "jspdf";

export default function ResumeGenerator({ userData, requirementsMet }) {
    const [selectedTemplate, setSelectedTemplate] = useState(null);
    const [isGenerating, setIsGenerating] = useState(false);
    const [resumeData, setResumeData] = useState(userData?.resume || null);
    const [isSaving, setIsSaving] = useState(false);
    const [templates, setTemplates] = useState([]);
    const [loadingTemplates, setLoadingTemplates] = useState(true);

    // Fetch templates from database
    useEffect(() => {
        const fetchTemplates = async () => {
            try {
                const response = await fetch('/api/admin/templates/resume');
                const data = await response.json();
                
                if (data.success && data.templates) {
                    // Filter only active templates
                    const activeTemplates = data.templates.filter(template => template.isActive);
                    setTemplates(activeTemplates);
                    
                    // Set default template if available
                    if (activeTemplates.length > 0) {
                        setSelectedTemplate(activeTemplates[0]._id);
                    }
                    
                    // If user has existing resume, match the template
                    if (userData?.resume?.template) {
                        const matchingTemplate = activeTemplates.find(
                            t => t.name.toLowerCase() === userData.resume.template.toLowerCase()
                        );
                        if (matchingTemplate) {
                            setSelectedTemplate(matchingTemplate._id);
                        }
                    }
                }
            } catch (error) {
                console.error("Error fetching templates:", error);
                // Fallback to default templates
                const defaultTemplates = [
                    { _id: "modern", name: "Modern", description: "Clean and professional design" },
                    { _id: "classic", name: "Classic", description: "Traditional resume format" },
                    { _id: "creative", name: "Creative", description: "Modern with creative elements" },
                    { _id: "minimal", name: "Minimal", description: "Simple and focused" },
                    { _id: "professional", name: "Professional", description: "Corporate style" },
                ];
                setTemplates(defaultTemplates);
                setSelectedTemplate("modern");
            } finally {
                setLoadingTemplates(false);
            }
        };
        
        fetchTemplates();
    }, [userData]);

    useEffect(() => {
        if (userData?.resume) {
            setResumeData(userData.resume);
        }
    }, [userData]);

    const generateResume = async () => {
        if (!requirementsMet) {
            alert("Please complete all profile requirements first");
            return;
        }

        if (!selectedTemplate) {
            alert("Please select a template first");
            return;
        }

        setIsGenerating(true);

        try {
            const selectedTemplateData = templates.find(t => t._id === selectedTemplate);
            
            const response = await fetch('/api/resumes', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    userId: userData.id,
                    title: `${userData.firstName} ${userData.surname}'s Resume`,
                    template: selectedTemplateData?.name || "modern",
                    templateId: selectedTemplate, // Store template ID for reference
                    profileImage: userData.profile.profileImage || "", // Include profile image
                    sections: {
                        personalInfo: {
                            fullName: `${userData.firstName} ${userData.surname}`,
                            jobTitle: userData.profile.jobTitle,
                            email: userData.email,
                            phone: userData.profile.phone,
                            location: userData.profile.location,
                            summary: userData.profile.bio
                        },
                        skills: [{ category: "Technical", items: userData.skills }],
                        projects: userData.projects.map(p => ({
                            title: p.title || p.name,
                            description: p.description,
                            technologies: p.technologies || p.tech,
                            year: p.year || new Date().getFullYear()
                        }))
                    }
                })
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();

            if (data.success) {
                setResumeData(data.resume);

                // Update localStorage
                const user = localStorage.getItem("user");
                if (user) {
                    const parsedUser = JSON.parse(user);
                    parsedUser.resume = data.resume;
                    localStorage.setItem("user", JSON.stringify(parsedUser));
                }

                alert("Resume generated successfully! You can now download it.");
            } else {
                alert(data.message || "Failed to generate resume");
            }
        } catch (error) {
            console.error("Error generating resume:", error);
            alert("Failed to generate resume. Please try again.");
        } finally {
            setIsGenerating(false);
        }
    };

    const updateResume = async () => {
        if (!resumeData) {
            alert("No resume to update. Please generate a resume first.");
            return;
        }

        if (!selectedTemplate) {
            alert("Please select a template first");
            return;
        }

        setIsSaving(true);

        try {
            const selectedTemplateData = templates.find(t => t._id === selectedTemplate);
            
            const response = await fetch(`/api/resumes/${resumeData._id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    template: selectedTemplateData?.name || "modern",
                    templateId: selectedTemplate,
                    profileImage: userData.profile.profileImage || "", // Update with current profile image
                    sections: {
                        personalInfo: {
                            fullName: `${userData.firstName} ${userData.surname}`,
                            jobTitle: userData.profile.jobTitle,
                            email: userData.email,
                            phone: userData.profile.phone,
                            location: userData.profile.location,
                            summary: userData.profile.bio
                        },
                        skills: [{ category: "Technical", items: userData.skills }],
                        projects: userData.projects.map(p => ({
                            title: p.title || p.name,
                            description: p.description,
                            technologies: p.technologies || p.tech,
                            year: p.year || new Date().getFullYear()
                        }))
                    }
                })
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();

            if (data.success) {
                setResumeData(data.resume);

                // Update localStorage
                const user = localStorage.getItem("user");
                if (user) {
                    const parsedUser = JSON.parse(user);
                    parsedUser.resume = data.resume;
                    localStorage.setItem("user", JSON.stringify(parsedUser));
                }

                alert("Resume updated successfully!");
            } else {
                alert(data.message || "Failed to update resume");
            }
        } catch (error) {
            console.error("Error updating resume:", error);
            alert("Failed to update resume. Please try again.");
        } finally {
            setIsSaving(false);
        }
    };

    const downloadPDF = async () => {
        if (!requirementsMet) {
            alert("Please complete all requirements first.");
            return;
        }

        if (!selectedTemplate) {
            alert("Please select a template first");
            return;
        }

        setIsGenerating(true);

        try {
            const selectedTemplateData = templates.find(t => t._id === selectedTemplate);
            const colors = selectedTemplateData?.colors || {
                primary: "#0d6efd",
                secondary: "#6c757d",
                background: "#ffffff",
                text: "#212529"
            };

            const doc = new jsPDF('p', 'mm', 'a4');
            const margin = 20;
            let yPosition = margin;

            // Add profile image to PDF if available
            if (userData?.profile?.profileImage) {
                try {
                    // Try to add image (this will only work if image is accessible)
                    const imgWidth = 25;
                    const imgHeight = 25;
                    const imgX = 210 - margin - imgWidth; // Right aligned
                    const imgY = margin;
                    
                    // Add circular profile image
                    doc.setFillColor(255, 255, 255);
                    doc.circle(imgX + imgWidth/2, imgY + imgHeight/2, imgWidth/2, 'F');
                    
                    // Note: In a real implementation, you'd need to properly load and add the image
                    // doc.addImage(userData.profile.profileImage, 'JPEG', imgX, imgY, imgWidth, imgHeight);
                    
                    // For now, we'll add a placeholder with initials
                    doc.setFillColor(hexToRgb(colors.primary).r, hexToRgb(colors.primary).g, hexToRgb(colors.primary).b);
                    doc.circle(imgX + imgWidth/2, imgY + imgHeight/2, imgWidth/2, 'F');
                    doc.setTextColor(255, 255, 255);
                    doc.setFontSize(10);
                    doc.setFont("helvetica", "bold");
                    const initials = `${userData.firstName?.charAt(0) || "U"}${userData.surname?.charAt(0) || "S"}`;
                    doc.text(initials, imgX + imgWidth/2, imgY + imgHeight/2 + 1, { align: "center" });
                    
                } catch (imageError) {
                    console.warn("Could not add profile image to PDF:", imageError);
                }
            }

            // Add header with template colors
            if (selectedTemplateData?.category === "modern") {
                const primaryColor = hexToRgb(colors.primary);
                doc.setFillColor(primaryColor.r, primaryColor.g, primaryColor.b);
                doc.rect(0, 0, 210, 40, 'F');
                doc.setTextColor(255, 255, 255);
                doc.setFontSize(24);
                doc.setFont("helvetica", "bold");
                doc.text(`${userData.firstName} ${userData.surname}`, margin, 25);
                yPosition = 45;
            } else {
                doc.setFontSize(22);
                doc.setFont("helvetica", "bold");
                doc.setTextColor(hexToRgb(colors.text).r, hexToRgb(colors.text).g, hexToRgb(colors.text).b);
                doc.text(`${userData.firstName} ${userData.surname}`, margin, yPosition);
                yPosition += 10;
            }

            // Job title and contact info
            doc.setFontSize(selectedTemplateData?.category === "modern" ? 14 : 12);
            doc.setFont("helvetica", "normal");
            doc.text(userData?.profile?.jobTitle || "Professional", margin, yPosition);
            yPosition += 7;

            // Contact info
            doc.setFontSize(10);
            const contactInfo = [
                userData.email,
                userData?.profile?.phone,
                userData?.profile?.location
            ].filter(Boolean).join(" | ");

            const secondaryColor = hexToRgb(colors.secondary);
            doc.setTextColor(secondaryColor.r, secondaryColor.g, secondaryColor.b);
            doc.text(contactInfo, margin, yPosition);
            yPosition += 15;

            // Reset text color for content
            const textColor = hexToRgb(colors.text);
            doc.setTextColor(textColor.r, textColor.g, textColor.b);

            // Summary/Bio section
            if (userData?.profile?.bio) {
                doc.setFontSize(12);
                doc.setFont("helvetica", "bold");
                doc.text("Summary", margin, yPosition);
                yPosition += 7;

                doc.setFontSize(10);
                doc.setFont("helvetica", "normal");
                const bioLines = doc.splitTextToSize(userData.profile.bio, 170);
                doc.text(bioLines, margin, yPosition);
                yPosition += (bioLines.length * 5) + 10;
            }

            // Skills section
            if (userData?.skills && userData.skills.length > 0) {
                doc.setFontSize(12);
                doc.setFont("helvetica", "bold");
                doc.text("Skills", margin, yPosition);
                yPosition += 7;

                doc.setFontSize(10);
                doc.setFont("helvetica", "normal");

                const skillsText = userData.skills.join(", ");
                const skillsLines = doc.splitTextToSize(skillsText, 170);
                doc.text(skillsLines, margin, yPosition);
                yPosition += (skillsLines.length * 5) + 10;
            }

            // Projects section
            if (userData?.projects && userData.projects.length > 0) {
                doc.setFontSize(12);
                doc.setFont("helvetica", "bold");
                doc.text("Projects", margin, yPosition);
                yPosition += 7;

                doc.setFontSize(10);
                doc.setFont("helvetica", "normal");

                userData.projects.forEach((project, index) => {
                    if (yPosition > 270) {
                        doc.addPage();
                        yPosition = margin;
                    }

                    doc.setFont("helvetica", "bold");
                    doc.text(project.title || project.name, margin, yPosition);
                    yPosition += 5;

                    doc.setFont("helvetica", "normal");
                    const descLines = doc.splitTextToSize(project.description, 170);
                    doc.text(descLines, margin, yPosition);
                    yPosition += (descLines.length * 5) + 3;

                    if (project.technologies || project.tech) {
                        const tech = project.technologies || project.tech;
                        const techText = `Technologies: ${tech.join(", ")}`;
                        doc.text(techText, margin, yPosition);
                        yPosition += 5;
                    }

                    yPosition += 8;
                });
            }

            // Footer
            doc.setFontSize(8);
            doc.setTextColor(150, 150, 150);
            doc.text(`Generated on ${new Date().toLocaleDateString()} | Portfolio Builder Pro`, margin, 285);

            // Save PDF
            const fileName = `${userData.firstName}_${userData.surname}_Resume_${selectedTemplateData?.name || "resume"}.pdf`;
            doc.save(fileName);

            // Log download to backend
            if (resumeData?._id) {
                try {
                    await fetch(`/api/resumes/${resumeData._id}/download`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json'
                        }
                    });
                } catch (error) {
                    console.error("Error logging download:", error);
                }
            }

        } catch (error) {
            console.error("Error generating PDF:", error);
            alert("Failed to generate PDF. Please try again.");
        } finally {
            setIsGenerating(false);
        }
    };

    // Helper function to convert hex to RGB
    const hexToRgb = (hex) => {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : { r: 0, g: 0, b: 0 };
    };

    const handleShare = () => {
        if (resumeData?.shareUrl) {
            const shareUrl = `${window.location.origin}/resume/${resumeData.shareUrl}`;
            navigator.clipboard.writeText(shareUrl)
                .then(() => alert("Resume link copied to clipboard!"))
                .catch(err => console.error("Failed to copy:", err));
        } else {
            alert("Generate a resume first to get a shareable link.");
        }
    };

    const RequirementsChecklist = () => (
        <div className="alert alert-warning">
            <h6>📋 Requirements Checklist</h6>
            <ul className="mb-2">
                <li className={userData?.profile?.jobTitle && userData?.profile?.location ? "text-success" : "text-danger"}>
                    {userData?.profile?.jobTitle && userData?.profile?.location ? "✅" : "❌"}
                    Job title & location
                </li>
                <li className={userData?.profile?.bio && userData.profile.bio.length >= 50 ? "text-success" : "text-danger"}>
                    {userData?.profile?.bio && userData.profile.bio.length >= 50 ? "✅" : "❌"}
                    Bio (50+ characters)
                </li>
                <li className={userData?.skills && userData.skills.length >= 3 ? "text-success" : "text-danger"}>
                    {userData?.skills && userData.skills.length >= 3 ? "✅" : "❌"}
                    At least 3 skills
                </li>
                <li className={userData?.projects && userData.projects.length >= 1 ? "text-success" : "text-danger"}>
                    {userData?.projects && userData.projects.length >= 1 ? "✅" : "❌"}
                    At least 1 project
                </li>
            </ul>
            <p className="mb-0">
                <strong>Complete all requirements to generate your resume.</strong>
            </p>
        </div>
    );

    return (
        <div className="card shadow-sm">
            <div className="card-header d-flex justify-content-between align-items-center">
                {requirementsMet && (
                    <span className="badge bg-success">Requirements Met ✅</span>
                )}
            </div>
            <div className="card-body">
                {resumeData && (
                    <div className="alert alert-success mb-4">
                        <div className="d-flex justify-content-between align-items-center">
                            <div>
                                <strong>✅ Resume Generated</strong>
                                <p className="mb-0 small">
                                    Template: {resumeData.template} |
                                    Created: {new Date(resumeData.createdAt).toLocaleDateString()} |
                                    Downloads: {resumeData.downloadCount || 0}
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {!requirementsMet && <RequirementsChecklist />}

                <div className="mb-4">
                    <h6>Preview</h6>
                    <div className="border rounded p-4 bg-white" id="resume-preview">
                        <div className="row">
                            <div className="col-md-8">
                                <h3>{userData?.firstName || "User"} {userData?.surname || ""}</h3>
                                <p className="text-muted mb-2">{userData?.profile?.jobTitle || "Add your job title"}</p>
                                <p className="small text-muted">
                                    {[
                                        userData?.profile?.location || "Add location",
                                        userData?.email,
                                        userData?.profile?.phone || ""
                                    ].filter(Boolean).join(" | ")}
                                </p>
                            </div>
                            <div className="col-md-4 text-end">
                                <div 
                                    className="rounded-circle d-flex align-items-center justify-content-center overflow-hidden mx-auto"
                                    style={{ 
                                        width: "80px", 
                                        height: "80px",
                                        backgroundColor: userData?.profile?.profileImage ? 'transparent' : '#0d6efd',
                                        border: '2px solid #0d6efd'
                                    }}
                                >
                                    {userData?.profile?.profileImage ? (
                                        <img 
                                            src={userData.profile.profileImage} 
                                            alt={`${userData.firstName} ${userData.surname}`}
                                            className="w-100 h-100 object-fit-cover"
                                            onError={(e) => {
                                                e.target.onerror = null;
                                                e.target.style.display = 'none';
                                                e.target.parentElement.innerHTML = `
                                                    <span class="text-white fs-4 fw-bold">
                                                        ${userData?.firstName?.charAt(0) || "U"}${userData?.surname?.charAt(0) || "S"}
                                                    </span>
                                                `;
                                            }}
                                        />
                                    ) : (
                                        <span className="text-white fs-4 fw-bold">
                                            {userData?.firstName?.charAt(0) || "U"}{userData?.surname?.charAt(0) || "S"}
                                        </span>
                                    )}
                                </div>
                                {userData?.profile?.profileImage && (
                                    <small className="text-muted mt-2 d-block">
                                        Your profile photo
                                    </small>
                                )}
                            </div>
                        </div>

                        <hr />

                        {userData?.profile?.bio && (
                            <div className="mb-3">
                                <h6>Profile</h6>
                                <p className="small">{userData.profile.bio}</p>
                            </div>
                        )}

                        <div className="row">
                            {userData?.skills && userData.skills.length > 0 && (
                                <div className="col-md-4">
                                    <h6>Skills</h6>
                                    <ul className="list-unstyled">
                                        {userData.skills.slice(0, 5).map((skill, index) => (
                                            <li key={index} className="mb-1">• {skill}</li>
                                        ))}
                                        {userData.skills.length > 5 && (
                                            <li className="text-muted">+{userData.skills.length - 5} more</li>
                                        )}
                                    </ul>
                                </div>
                            )}

                            {userData?.projects && userData.projects.length > 0 && (
                                <div className="col-md-8">
                                    <h6>Projects</h6>
                                    {userData.projects.slice(0, 2).map((project, index) => (
                                        <div key={index} className="mb-2">
                                            <strong>{project.title || project.name}</strong>
                                            <p className="small mb-1">{project.description}</p>
                                            {(project.technologies || project.tech) && (
                                                <div className="small text-muted">
                                                    Tech: {(project.technologies || project.tech).join(", ")}
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                    {userData.projects.length > 2 && (
                                        <div className="text-muted small">
                                            +{userData.projects.length - 2} more projects
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="mb-4">
                    <h6>Choose a Template</h6>
                    {loadingTemplates ? (
                        <div className="text-center p-4">
                            <div className="spinner-border text-primary" role="status">
                                <span className="visually-hidden">Loading templates...</span>
                            </div>
                        </div>
                    ) : templates.length === 0 ? (
                        <div className="alert alert-warning">
                            No templates available. Please contact administrator.
                        </div>
                    ) : (
                        <div className="row">
                            {templates.map(template => (
                                <div key={template._id} className="col-md-2 mb-3">
                                    <div
                                        className={`card ${selectedTemplate === template._id ? "border-primary border-2" : "border-light"}`}
                                        style={{ cursor: "pointer", opacity: requirementsMet ? 1 : 0.5 }}
                                        onClick={() => requirementsMet && setSelectedTemplate(template._id)}
                                    >
                                        <div className="card-body text-center">
                                            <div className="bg-light p-3 mb-2 rounded">
                                                <div 
                                                    className="bg-white border p-2 mx-auto" 
                                                    style={{ width: "60px", height: "80px" }}
                                                >
                                                    <div 
                                                        className="bg-primary" 
                                                        style={{ 
                                                            height: "10px", 
                                                            marginBottom: "5px",
                                                            backgroundColor: template.colors?.primary || "#0d6efd"
                                                        }}
                                                    ></div>
                                                    <div 
                                                        className="bg-secondary" 
                                                        style={{ 
                                                            height: "5px", 
                                                            marginBottom: "3px", 
                                                            width: "80%",
                                                            backgroundColor: template.colors?.secondary || "#6c757d"
                                                        }}
                                                    ></div>
                                                    <div 
                                                        className="bg-secondary" 
                                                        style={{ 
                                                            height: "5px", 
                                                            marginBottom: "3px", 
                                                            width: "60%",
                                                            backgroundColor: template.colors?.text || "#212529"
                                                        }}
                                                    ></div>
                                                </div>
                                            </div>
                                            <h6 className="mb-1">{template.name}</h6>
                                            <p className="small text-muted mb-0">{template.description}</p>
                                            <small className="text-muted">{template.category}</small>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="d-flex flex-wrap gap-3">
                    {!resumeData ? (
                        <button
                            className="btn btn-primary btn-lg"
                            onClick={generateResume}
                            disabled={isGenerating || !requirementsMet || !selectedTemplate}
                        >
                            {isGenerating ? (
                                <>
                                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                    Generating Resume...
                                </>
                            ) : (
                                "Generate Resume"
                            )}
                        </button>
                    ) : (
                        <button
                            className="btn btn-primary btn-lg"
                            onClick={updateResume}
                            disabled={isSaving || !requirementsMet || !selectedTemplate}
                        >
                            {isSaving ? (
                                <>
                                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                    Updating Resume...
                                </>
                            ) : (
                                "Update Resume"
                            )}
                        </button>
                    )}

                    <button
                        className="btn btn-success btn-lg"
                        onClick={downloadPDF}
                        disabled={isGenerating || !requirementsMet || !selectedTemplate}
                    >
                        📥 Download PDF
                    </button>

                    {resumeData && (
                        <button
                            className="btn btn-info btn-lg"
                            onClick={handleShare}
                        >
                            🔗 Share Link
                        </button>
                    )}
                </div>

                <div className="mt-4">
                    <div className="alert alert-info">
                        <h6>💡 Tips for a Great Resume:</h6>
                        <ul className="mb-0">
                            <li>Upload a professional profile photo (recommended)</li>
                            <li>Ensure your profile information is complete and accurate</li>
                            <li>Add at least 3-5 relevant skills for your industry</li>
                            <li>Include detailed project descriptions with technologies used</li>
                            <li>Choose a template that matches your industry (Creative for designers, Professional for corporate)</li>
                            <li>Keep your resume updated as you gain new skills and experience</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
}