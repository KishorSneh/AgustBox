import React, { useState } from 'react';
import { ReadingItem, ReadingCategory, ReadingStatus } from '../types';
import { PlusIcon, TrashIcon, BookOpenIcon } from './icons';

interface ReadingListProps {
    items: ReadingItem[];
    onAddItem: (item: Omit<ReadingItem, 'id' | 'createdAt'>) => void;
    onDeleteItem: (id: string) => void;
    onUpdateItemStatus: (id: string, status: ReadingStatus) => void;
}

const categories: { key: ReadingCategory, label: string }[] = [
    { key: 'manga', label: 'Manga' },
    { key: 'manhwa', label: 'Manhwa' },
    { key: 'manhua', label: 'Manhua' },
    { key: 'book', label: 'Books' },
];

const statuses: ReadingStatus[] = ['plan-to-read', 'reading', 'completed', 'on-hold', 'dropped'];
const statusLabels: Record<ReadingStatus, string> = {
    'plan-to-read': 'Plan to Read',
    'reading': 'Reading',
    'completed': 'Completed',
    'on-hold': 'On Hold',
    'dropped': 'Dropped',
};

const FormInput: React.FC<React.InputHTMLAttributes<HTMLInputElement | HTMLSelectElement>> = ({ className, ...props }) => (
    <input
        {...props}
        className={`block w-full px-3 py-2 bg-surface dark:bg-dark-surface border border-secondary/50 dark:border-dark-secondary rounded-md shadow-sm placeholder-text-secondary dark:placeholder-dark-text-secondary focus:outline-none focus:ring-primary dark:focus:ring-dark-primary focus:border-primary dark:focus:border-dark-primary sm:text-sm ${className}`}
    />
);

const FormSelect: React.FC<React.SelectHTMLAttributes<HTMLSelectElement>> = ({ className, children, ...props }) => (
    <select
        {...props}
        className={`block w-full px-3 py-2 bg-surface dark:bg-dark-surface border border-secondary/50 dark:border-dark-secondary rounded-md shadow-sm focus:outline-none focus:ring-primary dark:focus:ring-dark-primary focus:border-primary dark:focus:border-dark-primary sm:text-sm ${className}`}
    >
        {children}
    </select>
);


export const ReadingList: React.FC<ReadingListProps> = ({ items, onAddItem, onDeleteItem, onUpdateItemStatus }) => {
    const [activeCategory, setActiveCategory] = useState<ReadingCategory>('manga');
    const [title, setTitle] = useState('');
    const [author, setAuthor] = useState('');
    const [status, setStatus] = useState<ReadingStatus>('plan-to-read');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (title.trim()) {
            onAddItem({ title, author, category: activeCategory, status });
            setTitle('');
            setAuthor('');
            setStatus('plan-to-read');
        }
    };
    
    const filteredItems = items.filter(item => item.category === activeCategory);

    return (
        <div className="max-w-4xl mx-auto bg-surface dark:bg-dark-surface p-6 rounded-xl shadow-lg">
            <h2 className="text-2xl font-bold mb-4 text-text-main dark:text-dark-text-main flex items-center gap-2"><BookOpenIcon /> Reading List</h2>
            
            <div className="border-b border-secondary/20 dark:border-dark-secondary mb-4">
                <nav className="-mb-px flex space-x-4" aria-label="Tabs">
                    {categories.map(cat => (
                        <button
                            key={cat.key}
                            onClick={() => setActiveCategory(cat.key)}
                            className={`${
                                activeCategory === cat.key
                                    ? 'border-primary dark:border-dark-primary text-primary dark:text-dark-primary'
                                    : 'border-transparent text-text-secondary hover:text-text-main hover:border-text-secondary/50 dark:text-dark-text-secondary dark:hover:text-dark-text-main dark:hover:border-dark-text-secondary/50'
                            } whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm transition-colors`}
                        >
                            {cat.label}
                        </button>
                    ))}
                </nav>
            </div>
            
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6 p-4 bg-background dark:bg-dark-background rounded-lg">
                <div className="md:col-span-2">
                    <FormInput type="text" value={title} onChange={e => setTitle(e.target.value)} placeholder="Title" required />
                </div>
                <div>
                    <FormInput type="text" value={author} onChange={e => setAuthor(e.target.value)} placeholder="Author/Artist" />
                </div>
                <div className="md:col-span-1">
                    <button type="submit" className="w-full inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-surface dark:text-dark-background bg-primary hover:bg-primary-hover dark:bg-dark-primary dark:hover:bg-dark-primary-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary dark:focus:ring-dark-primary">
                        <PlusIcon /> <span className="ml-2">Add Item</span>
                    </button>
                </div>
            </form>

            <div className="space-y-3">
                {filteredItems.length > 0 ? (
                    filteredItems.map(item => (
                        <div key={item.id} className="flex items-center justify-between p-3 bg-background dark:bg-dark-background rounded-lg">
                            <div className="flex-1 min-w-0">
                                <p className="font-medium text-text-main dark:text-dark-text-main truncate">{item.title}</p>
                                {item.author && <p className="text-sm text-text-secondary dark:text-dark-text-secondary truncate">{item.author}</p>}
                            </div>
                            <div className="flex items-center ml-4">
                                <FormSelect 
                                    value={item.status} 
                                    onChange={(e) => onUpdateItemStatus(item.id, e.target.value as ReadingStatus)}
                                    className="text-sm py-1"
                                >
                                    {statuses.map(s => <option key={s} value={s}>{statusLabels[s]}</option>)}
                                </FormSelect>
                                <button onClick={() => onDeleteItem(item.id)} className="ml-4 p-1 rounded-full text-text-secondary/70 hover:text-danger dark:hover:text-dark-danger"><TrashIcon /></button>
                            </div>
                        </div>
                    ))
                ) : (
                    <p className="text-center text-text-secondary dark:text-dark-text-secondary py-4">No items in this list yet.</p>
                )}
            </div>
        </div>
    );
};