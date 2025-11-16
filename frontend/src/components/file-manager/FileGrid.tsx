"use client";

import { FileItem } from "@/types/file";
import { useFileStore } from "@/store/file.store";
import { useState } from "react";
import { downloadFile } from "@/lib/api/files";
import { FilePreviewModal } from "./FilePreviewModal";
import { ActionMenu } from "./ActionMenu";
import { SortableGrid } from "./SortableGrid";
import { SortableItem } from "./SortableItem";

interface FileGridProps {
    files: FileItem[];
}

export function FileGrid({ files }: FileGridProps) {
    const {
        deleteItem,
        renameItem,
        cloneItem,
        toggleVisibility,
        reorderItems,
        isSearching
    } = useFileStore();
    const [editingId, setEditingId] = useState<string | null>(null);
    const [newName, setNewName] = useState("");
    const [previewFile, setPreviewFile] = useState<FileItem | null>(null);

    const getFileIcon = (mimeType?: string) => {
        if (!mimeType) return "📄";
        if (mimeType.startsWith("image/")) return "🖼️";
        if (mimeType.startsWith("video/")) return "🎥";
        if (mimeType.startsWith("audio/")) return "🎵";
        if (mimeType.includes("pdf")) return "📕";
        if (mimeType.includes("zip") || mimeType.includes("rar")) return "📦";
        if (mimeType.includes("word") || mimeType.includes("document")) return "📝";
        if (mimeType.includes("excel") || mimeType.includes("sheet")) return "📊";
        return "📄";
    };

    const formatFileSize = (bytes?: number) => {
        if (!bytes) return "0 B";
        const k = 1024;
        const sizes = ["B", "KB", "MB", "GB"];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return Math.round(bytes / Math.pow(k, i) * 100) / 100 + " " + sizes[i];
    };

    const handleRename = async (id: string) => {
        if (!newName.trim()) return;
        try {
            await renameItem(id, newName);
            setEditingId(null);
            setNewName("");
        } catch (error) {
            console.error("Rename failed:", error);
        }
    };

    const handleDelete = async (id: string, name: string) => {
        if (confirm(`Are you sure you want to delete "${name}"?`)) {
            try {
                await deleteItem(id);
            } catch (error) {
                console.error("Delete failed:", error);
            }
        }
    };

    const handleDownload = async (file: FileItem) => {
        try {
            const response = await downloadFile(file.id);
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', file.name);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error("Download failed:", error);
        }
    };

    const handleView = (file: FileItem) => {
        setPreviewFile(file);
    };

    const handleClone = async (id: string) => {
        try {
            await cloneItem(id);
        } catch (error) {
            console.error("Clone failed:", error);
        }
    };

    const handleToggleVisibility = async (id: string, currentState: boolean) => {
        try {
            await toggleVisibility(id, !currentState);
        } catch (error) {
            console.error("Toggle visibility failed:", error);
        }
    };

    const handleReorder = async (newOrder: string[]) => {
        try {
            await reorderItems(newOrder);
        } catch (error) {
            console.error("Reorder failed:", error);
        }
    };

    const isPreviewable = (mimeType?: string) => {
        if (!mimeType) return false;
        return (
            mimeType.startsWith("image/") ||
            mimeType.startsWith("video/") ||
            mimeType.startsWith("audio/") ||
            mimeType === "application/pdf"
        );
    };

    return (
        <>
            <SortableGrid
                items={files}
                onReorder={handleReorder}
                disabled={isSearching}
            >
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                    {files.map((file) => (
                        <SortableItem key={file.id} id={file.id}>
                            <div className="group relative bg-white rounded-lg p-4 border border-gray-200 hover:shadow-lg transition">
                                <div
                                    className="cursor-pointer"
                                    onClick={() => isPreviewable(file.mimeType) ? handleView(file) : handleDownload(file)}
                                >
                                    <div className="text-5xl mb-2 text-center relative">
                                        {getFileIcon(file.mimeType)}
                                        {file.isPublic && (
                                            <span className="absolute -top-1 -right-1 text-xs bg-green-500 text-white px-1.5 py-0.5 rounded-full" title="Public">
                                                🌐
                                            </span>
                                        )}
                                    </div>

                                    {editingId === file.id ? (
                                        <input
                                            type="text"
                                            value={newName}
                                            onChange={(e) => setNewName(e.target.value)}
                                            onBlur={() => handleRename(file.id)}
                                            onKeyDown={(e) => {
                                                if (e.key === "Enter") handleRename(file.id);
                                                if (e.key === "Escape") {
                                                    setEditingId(null);
                                                    setNewName("");
                                                }
                                            }}
                                            className="w-full px-2 py-1 text-sm border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            autoFocus
                                            onClick={(e) => e.stopPropagation()}
                                        />
                                    ) : (
                                        <>
                                            <p className="text-sm text-center truncate font-medium">
                                                {file.name}
                                            </p>
                                            <p className="text-xs text-center text-gray-500 mt-1">
                                                {formatFileSize(file.size)}
                                            </p>
                                        </>
                                    )}
                                </div>

                                <div
                                    className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition"
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    <ActionMenu
                                        item={file}
                                        onView={isPreviewable(file.mimeType) ? () => handleView(file) : undefined}
                                        onDownload={() => handleDownload(file)}
                                        onClone={() => handleClone(file.id)}
                                        onRename={() => {
                                            setEditingId(file.id);
                                            setNewName(file.name);
                                        }}
                                        onToggleVisibility={() => handleToggleVisibility(file.id, file.isPublic)}
                                        onDelete={() => handleDelete(file.id, file.name)}
                                        isPreviewable={isPreviewable(file.mimeType)}
                                    />
                                </div>
                            </div>
                        </SortableItem>
                    ))}
                </div>
            </SortableGrid>

            {previewFile && (
                <FilePreviewModal
                    file={previewFile}
                    onClose={() => setPreviewFile(null)}
                />
            )}
        </>
    );
}