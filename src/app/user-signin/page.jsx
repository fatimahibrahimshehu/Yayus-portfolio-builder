"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast, { Toaster } from "react-hot-toast";

export default function SignIn() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!email || !password) {
            toast.error("Please provide email and password");
            return;
        }

        setLoading(true);
        try {
            const res = await fetch("/api/users/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
            });

            const data = await res.json();

            if (!res.ok) {
                toast.error(data.message || "Sign in failed");
                setLoading(false);
                return;
            }

            // store user object in localStorage
            localStorage.setItem("user", JSON.stringify(data.user));
            localStorage.setItem("user_info", JSON.stringify(data.user));

            toast.success("Signed in successfully");
            router.replace("/user-dashboard");
        } catch (err) {
            console.error("Sign in error:", err);
            toast.error("Sign in error");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container d-flex justify-content-center align-items-center min-vh-100">
            <Toaster position="top-right" />
            <div className="card shadow p-4" style={{ maxWidth: "420px", width: "100%" }}>
                <h3 className="text-center mb-4">Sign In</h3>

                <form onSubmit={handleSubmit}>
                    <div className="mb-3">
                        <label className="form-label">Email Address</label>
                        <input
                            type="email"
                            required
                            className="form-control"
                            placeholder="Enter email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>

                    <div className="mb-3">
                        <label className="form-label">Password</label>
                        <input
                            type="password"
                            required
                            className="form-control"
                            placeholder="Enter password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>

                    <button type="submit" className="btn btn-warning w-100" disabled={loading}>
                        {loading ? "Signing in..." : "Sign In"}
                    </button>
                </form>

                <p className="text-center mt-3 mb-0">
                    Don’t have an account? <a href="/user-signup">Sign up</a>
                </p>
            </div>
        </div>
    );
}
