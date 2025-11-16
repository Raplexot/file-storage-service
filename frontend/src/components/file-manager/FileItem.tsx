import React from "react";

interface FileItemProps {
    id: string;
    name: string;
    onClick?: (id: string) => void;
}

export const FileItem: React.FC<FileItemProps> = ({ id, name, onClick }) => {
    return (
        <div
            className="p-2 border rounded hover:bg-gray-100 cursor-pointer"
            onClick={() => onClick?.(id)}
        >
            {name}
        </div>
    );
};
