"use client";

import { useFileStore } from "@/store/file.store";

export function Breadcrumbs() {
    const { breadcrumbs, setCurrentFolder } = useFileStore();

    return (
        <nav className="flex items-center gap-2 text-sm">
            {breadcrumbs.map((crumb, index) => (
                <div key={crumb.id || 'home'} className="flex items-center gap-2">
                    <button
                        onClick={() => setCurrentFolder(crumb.id, crumb.name)}
                        className={`hover:text-blue-600 transition ${index === breadcrumbs.length - 1
                                ? "text-gray-900 font-semibold"
                                : "text-gray-600"
                            }`}
                    >
                        {crumb.name}
                    </button>
                    {index < breadcrumbs.length - 1 && (
                        <span className="text-gray-400">›</span>
                    )}
                </div>
            ))}
        </nav>
    );
}