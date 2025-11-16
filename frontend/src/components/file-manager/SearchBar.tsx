"use client";

import { useState, useEffect } from "react";
import { useFileStore } from "@/store/file.store";

export function SearchBar() {
    const { searchItems, clearSearch, searchQuery, isSearching } = useFileStore();
    const [query, setQuery] = useState("");

    useEffect(() => {
        const timer = setTimeout(() => {
            if (query.trim()) {
                searchItems(query);
            } else if (isSearching) {
                clearSearch();
            }
        }, 300);

        return () => clearTimeout(timer);
    }, [query]);

    const handleClear = () => {
        setQuery("");
        clearSearch();
    };

    return (
        <div className="w-full max-w-2xl relative">
            <div className="relative">
                <input
                    type="text"
                    placeholder="Search folders and files..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    className="w-full px-4 py-3 pl-12 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-xl">
                    🔍
                </span>
                {query && (
                    <button
                        onClick={handleClear}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xl font-bold"
                        title="Clear search"
                    >
                        ×
                    </button>
                )}
            </div>
            {isSearching && (
                <div className="absolute top-full mt-2 left-0 right-0 bg-blue-50 border border-blue-200 rounded-lg px-4 py-2 text-sm text-blue-700">
                    Searching for: "{searchQuery}"
                    <button
                        onClick={handleClear}
                        className="ml-2 text-blue-600 hover:text-blue-800 underline"
                    >
                        Clear
                    </button>
                </div>
            )}
        </div>
    );
}