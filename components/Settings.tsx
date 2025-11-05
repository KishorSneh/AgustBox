import React, { useState, useMemo, useRef } from 'react';
import { XMarkIcon, SearchIcon, MoonIcon, SunIcon, ArrowUpOnSquareIcon, ArrowDownOnSquareIcon, InformationCircleIcon } from './icons';

interface SettingsProps {
    onClose: () => void;
    theme: 'light' | 'dark';
    toggleTheme: () => void;
    onImport: (event: React.ChangeEvent<HTMLInputElement>) => void;
    onExport: () => void;
}

const AppearanceSettings: React.FC<{ theme: 'light' | 'dark', toggleTheme: () => void }> = ({ theme, toggleTheme }) => (
    <div className="flex items-center justify-between">
        <p>Theme</p>
        <button onClick={toggleTheme} className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-md bg-accent/50 dark:bg-dark-accent hover:bg-accent dark:hover:bg-dark-secondary">
            {theme === 'light' ? <><MoonIcon /> Dark</> : <><SunIcon /> Light</>}
        </button>
    </div>
);

const DataManagementSettings: React.FC<{ onImport: (event: React.ChangeEvent<HTMLInputElement>) => void, onExport: () => void }> = ({ onImport, onExport }) => {
    const importInputRef = useRef<HTMLInputElement>(null);
    return (
        <div className="space-y-3">
             <input type="file" ref={importInputRef} onChange={onImport} className="hidden" accept="application/json" />
            <button onClick={() => importInputRef.current?.click()} className="w-full flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium rounded-md bg-accent/50 dark:bg-dark-accent hover:bg-accent dark:hover:bg-dark-secondary">
                <ArrowUpOnSquareIcon className="h-5 w-5" /> Import Data
            </button>
            <button onClick={onExport} className="w-full flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium rounded-md bg-accent/50 dark:bg-dark-accent hover:bg-accent dark:hover:bg-dark-secondary">
                <ArrowDownOnSquareIcon className="h-5 w-5" /> Export Data
            </button>
        </div>
    );
}

const AboutSettings: React.FC = () => (
    <div className="text-sm text-text-secondary dark:text-dark-text-secondary space-y-2">
        <p><strong className="text-text-main dark:text-dark-text-main">AgustBox</strong> - Your Personal Management Hub</p>
        <p>Version 1.1.0</p>
        <p>An application to effortlessly manage your knowledge, finances, tasks, and media consumption.</p>
        <p>Developed by: <strong>Sneh</strong></p>
    </div>
);


export const Settings: React.FC<SettingsProps> = ({ onClose, theme, toggleTheme, onImport, onExport }) => {
    const [searchQuery, setSearchQuery] = useState('');

    const settingsSections = useMemo(() => [
        {
            id: 'appearance',
            title: 'Appearance',
            description: 'Customize the look and feel.',
            keywords: 'theme dark light mode color',
            icon: theme === 'dark' ? <MoonIcon /> : <SunIcon />,
            content: <AppearanceSettings theme={theme} toggleTheme={toggleTheme} />
        },
        {
            id: 'data',
            title: 'Data Management',
            description: 'Import or export your data.',
            keywords: 'import export backup save load json',
            icon: <ArrowDownOnSquareIcon />,
            content: <DataManagementSettings onImport={onImport} onExport={onExport} />
        },
        {
            id: 'about',
            title: 'About AgustBox',
            description: 'Application information.',
            keywords: 'about version info sneh',
            icon: <InformationCircleIcon />,
            content: <AboutSettings />
        }
    ], [theme, toggleTheme, onImport, onExport]);
    
    const filteredSections = useMemo(() => {
        const query = searchQuery.toLowerCase().trim();
        if (!query) return settingsSections;
        return settingsSections.filter(section => 
            section.title.toLowerCase().includes(query) ||
            section.description.toLowerCase().includes(query) ||
            section.keywords.toLowerCase().includes(query)
        );
    }, [searchQuery, settingsSections]);


    return (
        <div className="fixed inset-0 bg-dark-background/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-surface dark:bg-dark-surface rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] flex flex-col">
                <div className="p-4 border-b border-secondary/20 dark:border-dark-secondary flex justify-between items-center flex-shrink-0">
                    <h2 className="text-xl font-bold text-text-main dark:text-dark-text-main">Settings</h2>
                    <button
                        onClick={onClose}
                        className="p-1 rounded-full text-text-secondary dark:text-dark-text-secondary hover:bg-accent/50 dark:hover:bg-dark-accent transition-colors"
                        aria-label="Close settings modal"
                    >
                        <XMarkIcon />
                    </button>
                </div>
                <div className="p-4 flex-shrink-0">
                     <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-text-secondary dark:text-dark-text-secondary">
                            <SearchIcon />
                        </div>
                        <input
                            type="search"
                            placeholder="Search settings..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="block w-full pl-10 pr-3 py-2 border border-secondary/50 dark:border-dark-secondary rounded-md leading-5 bg-surface dark:bg-dark-surface placeholder-text-secondary dark:placeholder-dark-text-secondary focus:outline-none focus:ring-1 focus:ring-primary dark:focus:ring-dark-primary focus:border-primary dark:focus:border-dark-primary sm:text-sm"
                        />
                    </div>
                </div>
                <div className="overflow-y-auto p-6 pt-2">
                   <div className="space-y-6">
                        {filteredSections.map(section => (
                            <div key={section.id}>
                                <h3 className="text-lg font-semibold mb-3 text-text-main dark:text-dark-text-main">{section.title}</h3>
                                <div className="p-4 bg-background dark:bg-dark-background rounded-lg">
                                    {section.content}
                                </div>
                            </div>
                        ))}
                        {filteredSections.length === 0 && (
                            <p className="text-center text-text-secondary dark:text-dark-text-secondary py-8">No settings found for "{searchQuery}"</p>
                        )}
                   </div>
                </div>
            </div>
        </div>
    )
}