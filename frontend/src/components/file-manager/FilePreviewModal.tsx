"use client";

import { FileItem } from "@/types/file";
import { useState, useEffect } from "react";
import { downloadFile } from "@/lib/api/files";

interface FilePreviewModalProps {
    file: FileItem;
    onClose: () => void;
}

export function FilePreviewModal({ file, onClose }: FilePreviewModalProps) {
    const [fileUrl, setFileUrl] = useState<string>("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadFile = async () => {
            try {
                setLoading(true);
                const response = await downloadFile(file.id);
                const blob = new Blob([response.data], { type: file.mimeType || 'application/octet-stream' });
                const url = URL.createObjectURL(blob);
                setFileUrl(url);
                setLoading(false);
            } catch (err) {
                console.error("Failed to load file:", err);
                setError("Failed to load file");
                setLoading(false);
            }
        };

        loadFile();

        return () => {
            if (fileUrl) {
                URL.revokeObjectURL(fileUrl);
            }
        };
    }, [file.id]);

    const renderPreview = () => {
        if (loading) {
            return <div className="text-center py-8 text-gray-500">Loading...</div>;
        }

        if (error) {
            return <div className="text-center py-8 text-red-500">{error}</div>;
        }

        if (!file.mimeType) return <p>Cannot preview this file</p>;

        if (file.mimeType.startsWith("image/")) {
            return (
                <img
                    src={fileUrl}
                    alt={file.name}
                    className="max-w-full max-h-[70vh] object-contain mx-auto"
                />
            );
        }

        if (file.mimeType.startsWith("video/")) {
            return (
                <video
                    src={fileUrl}
                    controls
                    className="max-w-full max-h-[70vh] mx-auto"
                >
                    Your browser does not support video playback.
                </video>
            );
        }

        if (file.mimeType.startsWith("audio/")) {
            return (
                <div className="flex flex-col items-center gap-4">
                    <div className="text-6xl">🎵</div>
                    <audio src={fileUrl} controls className="w-full max-w-md">
                        Your browser does not support audio playback.
                    </audio>
                </div>
            );
        }

        if (file.mimeType === "application/pdf") {
            return (
                <iframe
                    src={fileUrl}
                    className="w-full h-[70vh]"
                    title={file.name}
                />
            );
        }

        return <p>Preview not available for this file type</p>;
    };

    return (
        <div
            className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4"
            onClick={onClose}
        >
            <div
                className="bg-white rounded-lg max-w-5xl w-full max-h-[90vh] overflow-auto"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between z-10">
                    <h3 className="text-lg font-semibold truncate">{file.name}</h3>
                    <button
                        onClick={onClose}
                        className="text-gray-500 hover:text-gray-700 text-2xl font-bold leading-none"
                    >
                        ×
                    </button>
                </div>

                <div className="p-6">
                    {renderPreview()}
                </div>

                <div className="sticky bottom-0 bg-gray-50 px-6 py-4 border-t">
                    <div className="text-sm text-gray-600">
                        <p>Size: {formatFileSize(file.size)}</p>
                        <p>Type: {file.mimeType}</p>
                        <p>Created: {new Date(file.createdAt).toLocaleString()}</p>
                    </div>
                </div>
            </div>
        </div>
    );
}

function formatFileSize(bytes?: number) {
    if (!bytes) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + " " + sizes[i];
}