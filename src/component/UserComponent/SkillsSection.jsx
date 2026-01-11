"use client";

import React, { useState } from "react";

export default function SkillsSection({ skills, setUserData, updateUserData }) {
    const [newSkill, setNewSkill] = useState("");
    const [isEditing, setIsEditing] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const handleAddSkill = async () => {
        if (newSkill.trim() === "" || isLoading) return;

        const updatedSkills = [...skills, newSkill.trim()];
        
        // Update local state immediately
        setUserData(prev => ({ ...prev, skills: updatedSkills }));
        setNewSkill("");
        
        // Save to database via parent function
        await updateUserData({ skills: updatedSkills });
    };

    const handleRemoveSkill = async (index) => {
        if (isLoading) return;
        
        const updatedSkills = skills.filter((_, i) => i !== index);
        
        // Update local state immediately
        setUserData(prev => ({ ...prev, skills: updatedSkills }));
        
        // Save to database via parent function
        await updateUserData({ skills: updatedSkills });
    };

    const handleKeyPress = (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
            handleAddSkill();
        }
    };

    return (
        <div className="card shadow-sm">
            <div className="card-header d-flex justify-content-between align-items-center">
                <h5 className="mb-0">Skills & Expertise</h5>
                <div className="d-flex gap-2">
                    {isLoading && (
                        <div className="spinner-border spinner-border-sm text-primary" role="status">
                            <span className="visually-hidden">Saving...</span>
                        </div>
                    )}
                    <button
                        className="btn btn-primary"
                        onClick={() => setIsEditing(!isEditing)}
                        disabled={isLoading}
                    >
                        {isEditing ? "View Mode" : "Edit Skills"}
                    </button>
                </div>
            </div>
            <div className="card-body">
                {isEditing ? (
                    <div>
                        <div className="input-group mb-3">
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Add a skill (e.g., React, Python, UI/UX)"
                                value={newSkill}
                                onChange={(e) => setNewSkill(e.target.value)}
                                onKeyPress={handleKeyPress}
                                disabled={isLoading}
                            />
                            <button
                                className="btn btn-success"
                                onClick={handleAddSkill}
                                disabled={isLoading}
                            >
                                {isLoading ? "Saving..." : "Add Skill"}
                            </button>
                        </div>
                        <p className="text-muted small mb-3">Press Enter or click Add to include skill</p>

                        <div className="mb-4">
                            <h6>Your Skills ({skills.length})</h6>
                            {skills.length === 0 ? (
                                <p className="text-muted">No skills added yet.</p>
                            ) : (
                                <div className="d-flex flex-wrap gap-2 mt-2">
                                    {skills.map((skill, index) => (
                                        <div key={index} className="badge bg-primary p-2 d-flex align-items-center">
                                            {skill}
                                            <button
                                                className="btn-close btn-close-white ms-2"
                                                style={{ fontSize: "0.5rem" }}
                                                onClick={() => handleRemoveSkill(index)}
                                                disabled={isLoading}
                                                aria-label="Remove skill"
                                            ></button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                ) : (
                    <div>
                        <h6>Your Skills ({skills.length})</h6>
                        {skills.length === 0 ? (
                            <p className="text-muted">No skills added yet. Click "Edit Skills" to add some.</p>
                        ) : (
                            <div className="d-flex flex-wrap gap-2 mt-3">
                                {skills.map((skill, index) => (
                                    <span key={index} className="badge bg-primary p-2">
                                        {skill}
                                    </span>
                                ))}
                            </div>
                        )}
                        <div className="mt-4">
                            <p className="text-muted">
                                <strong>Tip:</strong> Add relevant skills to improve your resume and portfolio visibility.
                            </p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}