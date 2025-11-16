"use client";

import { useState, useRef, useEffect } from "react";
import { FileItem } from "@/types/file";

interface ActionMenuProps {
    item: FileItem;
    onView?: () => void;
    onDownload: () => void;
    onClone: () => void;
    onRename: () => void;
    onToggleVisibility: () => void;
    onDelete: () => void;
    isPreviewable?: boolean;
}

export function ActionMenu({
    item,
    onView,
    onDownload,
    onClone,
    onRename,
    onToggleVisibility,
    onDelete,
    isPreviewable = false,
}: ActionMenuProps) {
    const [isOpen, setIsOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        if (isOpen) {
            document.addEventListener("mousedown", handleClickOutside);
        }

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [isOpen]);

    const handleAction = (action: () => void) => {
        action();
        setIsOpen(false);
    };

    return (
        <div ref={menuRef} className="relative">
            <button
                onClick={(e) => {
                    e.stopPropagation();
                    setIsOpen(!isOpen);
                }}
                className="p-2 bg-white rounded-full shadow-md hover:bg-gray-100 transition"
                title="Options"
            >
                <svg
                    className="w-5 h-5 text-gray-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"
                    />
                </svg>
            </button>

            {isOpen && (
                <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50">
                    <div className="px-3 py-2 text-xs text-gray-500 border-b">
                        {item.name.length > 20 ? item.name.substring(0, 20) + "..." : item.name}
                    </div>

                    {isPreviewable && onView && (
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                handleAction(onView);
                            }}
                            className="w-full px-4 py-2 text-left hover:bg-gray-100 flex items-center gap-3 text-sm"
                        >
                            <span>👁️</span>
                            <span>View</span>
                        </button>
                    )}

                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            handleAction(onDownload);
                        }}
                        className="w-full px-4 py-2 text-left hover:bg-gray-100 flex items-center gap-3 text-sm"
                    >
                        <span>⬇️</span>
                        <span>Download</span>
                    </button>

                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            handleAction(onToggleVisibility);
                        }}
                        className="w-full px-4 py-2 text-left hover:bg-gray-100 flex items-center gap-3 text-sm"
                    >
                        <span>{item.isPublic ? "🔓" : "🔒"}</span>
                        <span>Make {item.isPublic ? "Private" : "Public"}</span>
                    </button>

                    <div className="border-t my-1"></div>

                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            handleAction(onClone);
                        }}
                        className="w-full px-4 py-2 text-left hover:bg-gray-100 flex items-center gap-3 text-sm"
                    >
                        <span>📋</span>
                        <span>Clone</span>
                    </button>

                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            handleAction(onRename);
                        }}
                        className="w-full px-4 py-2 text-left hover:bg-gray-100 flex items-center gap-3 text-sm"
                    >
                        <span>✏️</span>
                        <span>Rename</span>
                    </button>

                    <div className="border-t my-1"></div>

                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            handleAction(onDelete);
                        }}
                        className="w-full px-4 py-2 text-left hover:bg-red-50 text-red-600 flex items-center gap-3 text-sm"
                    >
                        <span>🗑️</span>
                        <span>Delete</span>
                    </button>
                </div>
            )}
        </div>
    );
}