"use client";

import { FileItem } from "@/types/file";
import { useFileStore } from "@/store/file.store";
import { useState } from "react";
import { ActionMenu } from "./ActionMenu";
import { SortableGrid } from "./SortableGrid";
import { SortableItem } from "./SortableItem";

interface FolderGridProps {
    folders: FileItem[];
}

export function FolderGrid({ folders }: FolderGridProps) {
    const {
        setCurrentFolder,
        deleteItem,
        renameItem,
        cloneItem,
        toggleVisibility,
        reorderItems,
        isSearching
    } = useFileStore();
    const [editingId, setEditingId] = useState<string | null>(null);
    const [newName, setNewName] = useState("");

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

    return (
        <SortableGrid
            items={folders}
            onReorder={handleReorder}
            disabled={isSearching}
        >
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {folders.map((folder) => (
                    <SortableItem key={folder.id} id={folder.id}>
                        <div className="group relative bg-white rounded-lg p-4 border border-gray-200 hover:shadow-lg transition">
                            <div onClick={() => setCurrentFolder(folder.id, folder.name)} className="cursor-pointer">
                                <div className="text-5xl mb-2 text-center relative">
                                    📁
                                    {folder.isPublic && (
                                        <span className="absolute -top-1 -right-1 text-xs bg-green-500 text-white px-1.5 py-0.5 rounded-full" title="Public">
                                            🌐
                                        </span>
                                    )}
                                </div>
                                {editingId === folder.id ? (
                                    <input
                                        type="text"
                                        value={newName}
                                        onChange={(e) => setNewName(e.target.value)}
                                        onBlur={() => handleRename(folder.id)}
                                        onKeyDown={(e) => {
                                            if (e.key === "Enter") handleRename(folder.id);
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
                                    <p className="text-sm text-center truncate font-medium">
                                        {folder.name}
                                    </p>
                                )}
                            </div>

                            <div
                                className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition"
                                onClick={(e) => e.stopPropagation()}
                            >
                                <ActionMenu
                                    item={folder}
                                    onDownload={() => { }}
                                    onClone={() => handleClone(folder.id)}
                                    onRename={() => {
                                        setEditingId(folder.id);
                                        setNewName(folder.name);
                                    }}
                                    onToggleVisibility={() => handleToggleVisibility(folder.id, folder.isPublic)}
                                    onDelete={() => handleDelete(folder.id, folder.name)}
                                />
                            </div>
                        </div>
                    </SortableItem>
                ))}
            </div>
        </SortableGrid>
    );
}