"use client";

import { useAuthStore } from "@/store/auth.store";

export function Header() {
    const { user, logout } = useAuthStore();

    return (
        <header className="bg-white shadow-sm border-b">
            <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
                <h1 className="text-2xl font-bold text-black">File Storage Service</h1>

                <div className="flex items-center gap-4">
                    <span className="text-sm text-black">{user?.email}</span>
                    <button
                        onClick={logout}
                        className="px-4 py-2 text-sm bg-red-500 text-white rounded-lg hover:bg-red-600 transition"
                    >
                        Logout
                    </button>
                </div>
            </div>
        </header>
    );
}