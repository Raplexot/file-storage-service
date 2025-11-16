"use client";

import { useCallback, ReactNode } from "react";
import { useDropzone } from "react-dropzone";
import { useFileStore } from "@/store/file.store";

interface DropZoneProps {
    children: ReactNode;
}

export function DropZone({ children }: DropZoneProps) {
    const { uploadFile, currentFolderId, isLoading } = useFileStore();

    const onDrop = useCallback(
        async (acceptedFiles: File[]) => {
            for (const file of acceptedFiles) {
                try {
                    await uploadFile(file, currentFolderId);
                } catch (error) {
                    console.error(`Failed to upload ${file.name}:`, error);
                }
            }
        },
        [uploadFile, currentFolderId]
    );

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        noClick: true,
        noKeyboard: true,
    });

    return (
        <div {...getRootProps()} className="min-h-screen">
            <input {...getInputProps()} id="dropzone-input" />

            {isDragActive && (
                <div className="fixed inset-0 bg-blue-500 bg-opacity-20 backdrop-blur-sm flex items-center justify-center pointer-events-none z-50">
                    <div className="bg-white rounded-2xl p-12 shadow-2xl border-4 border-dashed border-blue-500 animate-pulse">
                        <div className="text-center">
                            <div className="text-6xl mb-4">📤</div>
                            <p className="text-2xl font-semibold text-gray-800 mb-2">
                                Drop files here
                            </p>
                            <p className="text-gray-600">
                                {isLoading ? "Uploading..." : "Release to upload"}
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {children}
        </div>
    );
}