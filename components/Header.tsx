import React from 'react';
import { ItemType, View } from '../types';
import { SunIcon, MoonIcon, SearchIcon, TextIcon, LinkIcon, ImageIcon, GearIcon, MenuIcon } from './icons';

interface HeaderProps {
    theme: 'light' | 'dark';
    toggleTheme: () => void;
    currentView: View;
    setCurrentView: (view: View) => void;
    searchQuery: string;
    setSearchQuery: (query: string) => void;
    activeFilter: ItemType | 'all';
    setActiveFilter: (filter: ItemType | 'all') => void;
    onOpenSettings: () => void;
    onToggleSidebar: () => void;
}

const NavButton: React.FC<{
    label: string;
    view: View;
    currentView: View;
    onClick: (view: View) => void;
    className?: string;
}> = ({ label, view, currentView, onClick, className }) => (
    <button onClick={() => onClick(view)} className={`px-3 py-1 text-sm font-semibold rounded-md transition-colors ${currentView === view ? 'bg-surface dark:bg-dark-secondary shadow-sm text-text-main dark:text-dark-text-main' : 'text-text-secondary dark:text-dark-text-secondary'} ${className}`}>
        {label}
    </button>
);


const FilterButton: React.FC<{
    label: string;
    value: ItemType | 'all';
    active: boolean;
    onClick: () => void;
    icon?: React.ReactNode;
}> = ({ label, value, active, onClick, icon }) => (
    <button
        onClick={onClick}
        className={`px-3 py-1.5 text-sm font-medium rounded-md flex items-center gap-2 transition-colors duration-200 ${
            active
                ? 'bg-primary dark:bg-dark-primary text-surface dark:text-dark-background'
                : 'bg-accent/50 dark:bg-dark-accent text-text-secondary dark:text-dark-text-secondary hover:bg-accent dark:hover:bg-dark-secondary'
        }`}
    >
        {icon}
        {label}
    </button>
);

export const Header: React.FC<HeaderProps> = ({ theme, toggleTheme, currentView, setCurrentView, searchQuery, setSearchQuery, activeFilter, setActiveFilter, onOpenSettings, onToggleSidebar }) => {
    
    const navViews: { label: string; view: View }[] = [
        { label: 'Knowledge', view: 'knowledge' },
        { label: 'Daily Tasks', view: 'daily_tasks' },
        { label: 'Goals', view: 'goals' },
        { label: 'Finance', view: 'finance' },
        { label: 'Reading List', view: 'reading' },
        { label: 'Watch List', view: 'watchlist' },
    ];
    
    return (
        <header className="sticky top-0 bg-surface/80 dark:bg-dark-surface/80 backdrop-blur-md z-20 shadow-sm">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    <div className="flex items-center space-x-4">
                        {currentView === 'knowledge' && (
                           <button onClick={onToggleSidebar} className="md:hidden p-2 rounded-full text-text-secondary dark:text-dark-text-secondary hover:bg-accent/50 dark:hover:bg-dark-accent transition-colors">
                                <MenuIcon />
                           </button>
                        )}
                        <h1 className="text-2xl font-bold text-primary dark:text-dark-primary">AgustBox</h1>
                         <div className="hidden lg:flex items-center bg-background dark:bg-dark-background p-1 rounded-lg">
                            {navViews.map(item => (
                                <NavButton key={item.view} {...item} currentView={currentView} onClick={setCurrentView} />
                            ))}
                        </div>
                    </div>
                    {currentView === 'knowledge' && (
                        <div className="flex-1 flex justify-center px-2 lg:ml-6 lg:justify-end">
                            <div className="max-w-lg w-full lg:max-w-xs">
                                <label htmlFor="search" className="sr-only">Search</label>
                                <div className="relative text-text-secondary dark:text-dark-text-secondary">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <SearchIcon />
                                    </div>
                                    <input
                                        id="search"
                                        name="search"
                                        className="block w-full pl-10 pr-3 py-2 border border-secondary/50 dark:border-dark-secondary rounded-md leading-5 bg-surface dark:bg-dark-surface placeholder-text-secondary dark:placeholder-dark-text-secondary focus:outline-none focus:ring-1 focus:ring-primary dark:focus:ring-dark-primary focus:border-primary dark:focus:border-dark-primary sm:text-sm text-text-main dark:text-dark-text-main"
                                        placeholder="Search..."
                                        type="search"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                    />
                                </div>
                            </div>
                        </div>
                    )}
                    <div className="flex items-center ml-4 space-x-2">
                         <button onClick={onOpenSettings} title="Settings" className="p-2 rounded-full text-text-secondary dark:text-dark-text-secondary hover:bg-accent/50 dark:hover:bg-dark-accent transition-colors">
                            <GearIcon />
                        </button>
                        <button onClick={toggleTheme} className="p-2 rounded-full text-text-secondary dark:text-dark-text-secondary hover:bg-accent/50 dark:hover:bg-dark-accent transition-colors">
                            {theme === 'light' ? <MoonIcon /> : <SunIcon />}
                        </button>
                    </div>
                </div>

                <div className="flex lg:hidden items-center justify-start bg-background dark:bg-dark-background p-1 rounded-lg mb-4 overflow-x-auto">
                    {navViews.map(item => (
                        <NavButton key={item.view} {...item} currentView={currentView} onClick={setCurrentView} className="flex-shrink-0" />
                    ))}
                </div>

                {currentView === 'knowledge' && (
                    <div className="pb-4 flex items-center space-x-2 overflow-x-auto">
                        <FilterButton label="All" value="all" active={activeFilter === 'all'} onClick={() => setActiveFilter('all')} />
                        <FilterButton label="Text" value="text" active={activeFilter === 'text'} onClick={() => setActiveFilter('text')} icon={<TextIcon />} />
                        <FilterButton label="Links" value="link" active={activeFilter === 'link'} onClick={() => setActiveFilter('link')} icon={<LinkIcon />} />
                        <FilterButton label="Images" value="image" active={activeFilter === 'image'} onClick={() => setActiveFilter('image')} icon={<ImageIcon />} />
                    </div>
                )}
            </div>
        </header>
    );
};