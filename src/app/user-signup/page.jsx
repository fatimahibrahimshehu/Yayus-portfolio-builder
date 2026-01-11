// src/app/sign-up/page.jsx or wherever your component is
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast, { Toaster } from "react-hot-toast";

export default function SignUp() {
    const router = useRouter();
    const [formData, setFormData] = useState({
        firstName: "",
        surname: "",
        email: "",
        password: ""
    });
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Validation
        if (!formData.firstName || !formData.surname || !formData.email || !formData.password) {
            toast.error("Please fill in all fields");
            return;
        }

        setLoading(true);

        try {
            console.log("Sending signup request...");

            const res = await fetch("/api/users/signup", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(formData),
            });

            console.log("Response status:", res.status);

            // First check if response is OK
            if (!res.ok) {
                // Try to get error message from response
                const errorText = await res.text();
                console.error("Error response:", errorText);

                let errorMessage = "Sign up failed";
                try {
                    const errorJson = JSON.parse(errorText);
                    errorMessage = errorJson.message || errorMessage;
                } catch (e) {
                    // If not JSON, use the text
                    errorMessage = errorText || errorMessage;
                }

                toast.error(errorMessage);
                setLoading(false);
                return;
            }

            // If response is OK, parse JSON
            const data = await res.json();
            console.log("Success response:", data);

            toast.success(data.message || "Account created successfully");

            // Wait a moment before redirecting
            setTimeout(() => {
                router.push("/user-signin");
            }, 1500);

        } catch (err) {
            console.error("Sign up fetch error:", err);
            toast.error("Network error. Please check your connection.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container d-flex justify-content-center align-items-center min-vh-100">
            <Toaster position="top-right" />
            <div className="card shadow p-4" style={{ maxWidth: "500px", width: "100%" }}>
                <h3 className="text-center mb-4">Create Account</h3>

                <form onSubmit={handleSubmit}>
                    <div className="row">
                        <div className="col-md-6 mb-3">
                            <label className="form-label">First Name</label>
                            <input
                                type="text"
                                className="form-control"
                                name="firstName"
                                placeholder="First name"
                                value={formData.firstName}
                                onChange={handleChange}
                                disabled={loading}
                            />
                        </div>

                        <div className="col-md-6 mb-3">
                            <label className="form-label">Surname</label>
                            <input
                                type="text"
                                className="form-control"
                                name="surname"
                                placeholder="Surname"
                                value={formData.surname}
                                onChange={handleChange}
                                disabled={loading}
                            />
                        </div>
                    </div>

                    <div className="mb-3">
                        <label className="form-label">Email Address</label>
                        <input
                            type="email"
                            className="form-control"
                            name="email"
                            placeholder="Email"
                            value={formData.email}
                            onChange={handleChange}
                            disabled={loading}
                        />
                    </div>

                    <div className="mb-3">
                        <label className="form-label">Password</label>
                        <input
                            type="password"
                            className="form-control"
                            name="password"
                            placeholder="Password"
                            value={formData.password}
                            onChange={handleChange}
                            disabled={loading}
                        />
                    </div>

                    <button
                        type="submit"
                        className="btn btn-warning w-100 mt-3"
                        disabled={loading}
                    >
                        {loading ? (
                            <>
                                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                Signing up...
                            </>
                        ) : "Sign Up"}
                    </button>
                </form>

                <p className="text-center mt-3 mb-0">
                    Already have an account? <a href="/user-signin">Sign In</a>
                </p>
            </div>
        </div>
    );
}