
import React, { useState, useMemo, useEffect } from 'react';
import { Folder } from '../types';
import { FolderIcon, FolderPlusIcon, ChevronRightIcon, XMarkIcon, TrashIcon, SearchIcon } from './icons';

interface FolderSidebarProps {
    folders: Folder[];
    onAddFolder: (name: string) => void;
    onDeleteFolder: (id: string) => void;
    currentFolderId: string | null;
    onSelectFolder: (id: string | null) => void;
    onClose: () => void;
}

interface FolderItemProps {
    folder: Folder;
    allFolders: Folder[];
    level: number;
    onDeleteFolder: (id: string) => void;
    currentFolderId: string | null;
    onSelectFolder: (id: string | null) => void;
    expandedFolders: Record<string, boolean>;
    onToggleExpand: (folderId: string) => void;
}

const FolderItem: React.FC<FolderItemProps> = ({ 
    folder, 
    allFolders, 
    level, 
    onDeleteFolder,
    currentFolderId, 
    onSelectFolder,
    expandedFolders,
    onToggleExpand
}) => {
    const isExpanded = !!expandedFolders[folder.id];
    const children = allFolders.filter(f => f.parentId === folder.id);

    return (
        <div>
            <div 
                className={`flex items-center justify-between p-2 rounded-md cursor-pointer group ${currentFolderId === folder.id ? 'bg-primary/20 text-primary dark:bg-dark-primary/20 dark:text-dark-primary' : 'hover:bg-accent/50 dark:hover:bg-dark-accent'}`}
                style={{ paddingLeft: `${level * 16 + 8}px` }}
                onClick={() => onSelectFolder(folder.id)}
            >
                <div className="flex items-center gap-2 truncate min-w-0">
                    <button 
                        onClick={(e) => { e.stopPropagation(); onToggleExpand(folder.id); }} 
                        className={`p-0.5 rounded-full ${children.length === 0 ? 'invisible' : ''} hover:bg-secondary/50 dark:hover:bg-dark-secondary`}
                        aria-label={isExpanded ? 'Collapse folder' : 'Expand folder'}
                    >
                      <ChevronRightIcon className={`h-4 w-4 transition-transform ${isExpanded ? 'rotate-90' : 'rotate-0'}`} />
                    </button>
                    <FolderIcon className="h-5 w-5 flex-shrink-0" />
                    <span className="truncate text-sm font-medium">{folder.name}</span>
                </div>
                <button onClick={(e) => { e.stopPropagation(); onDeleteFolder(folder.id); }} className="opacity-0 group-hover:opacity-100 p-1 rounded-full text-text-secondary dark:text-dark-text-secondary hover:bg-danger-bg hover:text-danger dark:hover:bg-dark-danger-bg dark:hover:text-dark-danger flex-shrink-0">
                    <TrashIcon />
                </button>
            </div>
            
            {isExpanded && (
                <div className="pl-4">
                    {children.map(child => (
                        <FolderItem 
                            key={child.id}
                            folder={child}
                            allFolders={allFolders}
                            level={level + 1}
                            onDeleteFolder={onDeleteFolder}
                            currentFolderId={currentFolderId}
                            onSelectFolder={onSelectFolder}
                            expandedFolders={expandedFolders}
                            onToggleExpand={onToggleExpand}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

export const FolderSidebar: React.FC<FolderSidebarProps> = ({ folders, onAddFolder, onDeleteFolder, currentFolderId, onSelectFolder, onClose }) => {
    const [isAddingRoot, setIsAddingRoot] = useState(false);
    const [newFolderName, setNewFolderName] = useState('');
    const [expandedFolders, setExpandedFolders] = useState<Record<string, boolean>>({});
    const [folderSearchQuery, setFolderSearchQuery] = useState("");

    const filteredFolders = useMemo(() => {
        const query = folderSearchQuery.toLowerCase().trim();
        if (!query) return folders;

        const matchingFolderIds = new Set<string>();
        folders.forEach(folder => {
            if (folder.name.toLowerCase().includes(query)) {
                matchingFolderIds.add(folder.id);
            }
        });

        const visibleFolderIds = new Set<string>(matchingFolderIds);
        matchingFolderIds.forEach(id => {
            let current = folders.find(f => f.id === id);
            while (current && current.parentId) {
                visibleFolderIds.add(current.parentId);
                current = folders.find(f => f.id === current.parentId);
            }
        });

        return folders.filter(f => visibleFolderIds.has(f.id));
    }, [folders, folderSearchQuery]);
    
    useEffect(() => {
        if (folderSearchQuery.trim()) {
            const newExpanded: Record<string, boolean> = {};
            filteredFolders.forEach(folder => {
                if (folder.parentId !== null) {
                    newExpanded[folder.parentId] = true;
                }
            });
            setExpandedFolders(newExpanded);
        }
    }, [folderSearchQuery, filteredFolders]);


    const toggleFolderExpansion = (folderId: string) => {
        setExpandedFolders(prev => ({
            ...prev,
            [folderId]: !prev[folderId]
        }));
    };

    const rootFolders = filteredFolders.filter(f => f.parentId === null);

    const handleAddNewFolder = (e: React.FormEvent) => {
        e.preventDefault();
        onAddFolder(newFolderName);
        setNewFolderName('');
        setIsAddingRoot(false);
    }
    
    return (
        <aside className="w-64 lg:w-72 h-full bg-surface dark:bg-dark-surface border-r border-accent/30 dark:border-dark-accent p-4 flex-shrink-0 flex flex-col">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-bold">Folders</h2>
                <div className="flex items-center">
                    <button onClick={() => setIsAddingRoot(true)} className="p-1 rounded-full hover:bg-accent/50 dark:hover:bg-dark-accent">
                        <FolderPlusIcon />
                    </button>
                    <button onClick={onClose} className="p-1 rounded-full hover:bg-accent/50 dark:hover:bg-dark-accent md:hidden ml-2">
                        <XMarkIcon />
                    </button>
                </div>
            </div>
            
            <div className="relative mb-4">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-text-secondary dark:text-dark-text-secondary">
                    <SearchIcon />
                </div>
                <input
                    type="search"
                    placeholder="Search folders..."
                    value={folderSearchQuery}
                    onChange={(e) => setFolderSearchQuery(e.target.value)}
                    className="block w-full pl-10 pr-3 py-2 border border-secondary/50 dark:border-dark-secondary rounded-md leading-5 bg-surface dark:bg-dark-surface placeholder-text-secondary dark:placeholder-dark-text-secondary focus:outline-none focus:ring-1 focus:ring-primary dark:focus:ring-dark-primary focus:border-primary dark:focus:border-dark-primary sm:text-sm"
                />
            </div>

            {isAddingRoot && (
                 <form onSubmit={handleAddNewFolder} className="flex gap-2 mb-4">
                    <input
                        type="text"
                        value={newFolderName}
                        onChange={(e) => setNewFolderName(e.target.value)}
                        placeholder={currentFolderId ? "New subfolder name..." : "New folder name..."}
                        autoFocus
                        onBlur={() => setIsAddingRoot(false)}
                        className="block w-full px-3 py-2 bg-surface dark:bg-dark-surface border border-secondary/50 dark:border-dark-secondary rounded-md shadow-sm placeholder-text-secondary dark:placeholder-dark-text-secondary focus:outline-none focus:ring-primary dark:focus:ring-dark-primary focus:border-primary dark:focus:border-dark-primary sm:text-sm"
                    />
                </form>
            )}

            <nav className="space-y-1 overflow-y-auto flex-grow">
                 <div 
                    className={`flex items-center gap-2 p-2 rounded-md cursor-pointer ${currentFolderId === null ? 'bg-primary/20 text-primary dark:bg-dark-primary/20 dark:text-dark-primary' : 'hover:bg-accent/50 dark:hover:bg-dark-accent'}`}
                    onClick={() => onSelectFolder(null)}
                >
                    <FolderIcon className="h-5 w-5" />
                    <span className="text-sm font-medium">Home</span>
                </div>
                {rootFolders.map(folder => (
                    <FolderItem 
                        key={folder.id}
                        folder={folder}
                        allFolders={filteredFolders}
                        level={0}
                        onDeleteFolder={onDeleteFolder}
                        currentFolderId={currentFolderId}
                        onSelectFolder={onSelectFolder}
                        expandedFolders={expandedFolders}
                        onToggleExpand={toggleFolderExpansion}
                    />
                ))}
            </nav>
        </aside>
    );
};