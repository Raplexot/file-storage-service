"use client";

import { useEffect } from "react";
import { useFileStore } from "@/store/file.store";
import { Header } from "@/components/layout/Header";
import { Breadcrumbs } from "@/components/file-manager/Breadcrumbs";
import { SearchBar } from "@/components/file-manager/SearchBar";
import { ActionButtons } from "@/components/file-manager/ActionButtons";
import { FolderGrid } from "@/components/file-manager/FolderGrid";
import { FileGrid } from "@/components/file-manager/FileGrid";
import { DropZone } from "@/components/file-manager/DropZone";

export default function FilesPage() {
    const {
        fetchFiles,
        folders,
        files,
        isLoading,
        error,
        isSearching,
        searchQuery
    } = useFileStore();

    useEffect(() => {
        fetchFiles(null);
    }, [fetchFiles]);

    const hasItems = folders.length > 0 || files.length > 0;

    return (
        <DropZone>
            <div className="min-h-screen bg-gray-50">
                <Header />

                <main className="max-w-7xl mx-auto px-4 py-8">
                    {!isSearching && (
                        <div className="flex items-center justify-between mb-6">
                            <Breadcrumbs />
                        </div>
                    )}

                    <div className="flex flex-col items-center gap-4 mb-8">
                        <SearchBar />
                        {!isSearching && <ActionButtons />}
                    </div>

                    {!isSearching && hasItems && (
                        <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-700 flex items-center gap-2">
                            <span>💡</span>
                            <span>Tip: Drag and drop files anywhere to upload, or drag items to reorder them</span>
                        </div>
                    )}

                    {error && (
                        <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-600 rounded-lg">
                            {error}
                        </div>
                    )}

                    {isLoading ? (
                        <div className="text-center py-12 text-gray-500">
                            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
                            <p>Loading...</p>
                        </div>
                    ) : (
                        <>
                            {isSearching && (
                                <div className="mb-4 text-sm text-gray-600">
                                    Found {folders.length + files.length} result(s) for "{searchQuery}"
                                </div>
                            )}

                            {folders.length > 0 && (
                                <section className="mb-8">
                                    <h2 className="text-lg font-semibold mb-4 text-gray-700">
                                        FOLDERS {isSearching && `(${folders.length})`}
                                    </h2>
                                    <FolderGrid folders={folders} />
                                </section>
                            )}

                            {files.length > 0 && (
                                <section>
                                    <h2 className="text-lg font-semibold mb-4 text-gray-700">
                                        FILES {isSearching && `(${files.length})`}
                                    </h2>
                                    <FileGrid files={files} />
                                </section>
                            )}

                            {folders.length === 0 && files.length === 0 && (
                                <div className="text-center py-12 text-gray-500">
                                    {isSearching ? (
                                        <>
                                            <p className="text-xl mb-2">No results found</p>
                                            <p>Try searching with different keywords</p>
                                        </>
                                    ) : (
                                        <>
                                            <div className="text-6xl mb-4">📂</div>
                                            <p className="text-xl mb-2">No files or folders yet</p>
                                            <p className="text-gray-500 mb-4">
                                                Drag and drop files here or click Upload File to get started
                                            </p>
                                            <div className="inline-block p-8 border-4 border-dashed border-gray-300 rounded-2xl">
                                                <div className="text-4xl mb-2">⬇️</div>
                                                <p className="text-sm text-gray-600">Drop files anywhere on this page</p>
                                            </div>
                                        </>
                                    )}
                                </div>
                            )}
                        </>
                    )}
                </main>
            </div>
        </DropZone>
    );
}