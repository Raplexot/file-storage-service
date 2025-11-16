"use client";

import { useState } from "react";
import { useFileStore } from "@/store/file.store";

export function ActionButtons() {
    const { createFolder, uploadFile, currentFolderId, isLoading } = useFileStore();
    const [showFolderModal, setShowFolderModal] = useState(false);
    const [folderName, setFolderName] = useState("");

    const handleCreateFolder = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!folderName.trim()) return;

        try {
            await createFolder(folderName, currentFolderId);
            setFolderName("");
            setShowFolderModal(false);
        } catch (error) {
            console.error("Create folder failed:", error);
        }
    };

    const handleUploadClick = () => {
        const input = document.getElementById("dropzone-input") as HTMLInputElement;
        if (input) {
            input.click();
        }
    };

    return (
        <>
            <div className="flex gap-4">
                <button
                    onClick={handleUploadClick}
                    disabled={isLoading}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <span>📤</span>
                    <span>{isLoading ? "Uploading..." : "Upload File"}</span>
                </button>

                <button
                    onClick={() => setShowFolderModal(true)}
                    className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition flex items-center gap-2"
                >
                    <span>📁</span>
                    <span>New Folder</span>
                </button>
            </div>

            {showFolderModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 w-full max-w-md">
                        <h3 className="text-xl font-semibold mb-4">Create New Folder</h3>
                        <form onSubmit={handleCreateFolder}>
                            <input
                                type="text"
                                placeholder="Folder name"
                                value={folderName}
                                onChange={(e) => setFolderName(e.target.value)}
                                className="w-full px-4 py-2 border rounded-lg mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                autoFocus
                            />
                            <div className="flex gap-3 justify-end">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowFolderModal(false);
                                        setFolderName("");
                                    }}
                                    className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                                >
                                    Create
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}