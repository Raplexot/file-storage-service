"use client";

interface FolderListProps {
    search: string;
    selectedFolderId: string | null;
    onSelect: (id: string) => void;
}

const dummyFolders = [
    { id: "1", name: "Documents" },
    { id: "2", name: "Images" },
    { id: "3", name: "Projects" },
];

export function FolderList({ search, selectedFolderId, onSelect }: FolderListProps) {
    const filtered = dummyFolders.filter(f =>
        f.name.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="flex gap-4 overflow-x-auto pb-2">
            {filtered.map(folder => (
                <button
                    key={folder.id}
                    onClick={() => onSelect(folder.id)}
                    className={`px-4 py-2 rounded-lg shadow 
            ${selectedFolderId === folder.id ? "bg-blue-600 text-white" : "bg-white"}
          `}
                >
                    {folder.name}
                </button>
            ))}
        </div>
    );
}
