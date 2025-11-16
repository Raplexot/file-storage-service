"use client";

import { useState } from "react";
import { LoginForm } from "@/components/auth/LoginForm";

export default function LoginPage() {
    const [mode, setMode] = useState<"login" | "signup">("login");

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="p-8 rounded-xl shadow-md bg-white w-full max-w-sm text-center">
                <h1 className="text-2xl font-semibold mb-6">
                    {mode === "login" ? "Login" : "Sign Up"}
                </h1>

                <LoginForm mode={mode} />

                <div className="mt-4 text-sm text-black">
                    {mode === "login" ? (
                        <>
                            Don&apos;t have an account?{" "}
                            <button
                                className="text-blue-600 underline"
                                onClick={() => setMode("signup")}
                            >
                                Sign Up
                            </button>
                        </>
                    ) : (
                        <>
                            Already have an account?{" "}
                            <button
                                className="text-blue-600 underline"
                                onClick={() => setMode("login")}
                            >
                                Login
                            </button>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}