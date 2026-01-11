"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast, { Toaster } from "react-hot-toast";

export default function AdminLoginPage() {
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
            const res = await fetch("/api/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
            });

            const contentType = res.headers.get("content-type") || "";

            if (contentType.includes("application/json")) {
                const data = await res.json();
                if (!res.ok) {
                    toast.error(data.message || "Login failed");
                    setLoading(false);
                    return;
                }

                // store admin object in localStorage so existing dashboard guard works
                localStorage.setItem("admin", JSON.stringify(data.admin));
                localStorage.setItem("admin_info", JSON.stringify(data.admin));

                toast.success("Logged in");
                router.replace("/admin-dashboard");
            } else {
                // response not JSON — read text for debugging (likely HTML error page)
                const text = await res.text();
                console.error("Non-JSON response from /api/admin/login:", text);
                toast.error("Login error (see console).");
            }
        } catch (err) {
            console.error("Login error:", err);
            toast.error("Login error");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container d-flex justify-content-center align-items-center min-vh-100">
            <Toaster position="top-right" />
            <div
                className="card shadow p-4"
                style={{ maxWidth: "420px", width: "100%" }}
            >
                <h3 className="text-center mb-4">Admin Sign In</h3>

                <form onSubmit={handleSubmit}>
                    {/* Email */}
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

                    {/* Password */}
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

                    {/* Button */}
                    <button
                        type="submit"
                        className="btn btn-warning w-100"
                        disabled={loading}
                    >
                        {loading ? "Signing in..." : "Sign In"}
                    </button>
                </form>
            </div>
        </div>
    );
}