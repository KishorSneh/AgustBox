
import React, { useState, useRef, ChangeEvent } from 'react';
import { ItemType } from '../types';
import { TextIcon, LinkIcon, ImageIcon, SpinnerIcon } from './icons';

interface AddItemFormProps {
    onAddItem: (itemData: { title: string; type: ItemType; content: string; imageFile?: File }) => void;
    isLoading: boolean;
    error: string | null;
}

const TypeButton: React.FC<{
    label: string;
    type: ItemType;
    active: boolean;
    onClick: () => void;
    icon: React.ReactNode;
}> = ({ label, type, active, onClick, icon }) => (
    <button
        type="button"
        onClick={onClick}
        className={`flex-1 p-3 text-sm font-medium rounded-lg flex flex-col items-center gap-2 transition-all duration-200 border-2 ${
            active
                ? 'bg-primary/10 border-primary text-primary dark:bg-dark-primary/10 dark:border-dark-primary dark:text-dark-primary'
                : 'bg-background dark:bg-dark-background border-transparent text-text-secondary dark:text-dark-text-secondary hover:bg-accent/50 dark:hover:bg-dark-accent'
        }`}
    >
        {icon}
        <span>{label}</span>
    </button>
);


export const AddItemForm: React.FC<AddItemFormProps> = ({ onAddItem, isLoading, error }) => {
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [type, setType] = useState<ItemType>('text');
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleTypeChange = (newType: ItemType) => {
        setType(newType);
        setContent('');
        setImageFile(null);
        setImagePreview(null);
    };

    const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setImageFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if ((type === 'image' && !imageFile) || (type !== 'image' && !content.trim())) {
            return;
        }
        onAddItem({ title: title.trim() || (type === 'link' ? content : `Note ${new Date().toLocaleDateString()}`), type, content, imageFile: imageFile || undefined });
    };
    
    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="flex gap-2">
                <TypeButton label="Text" type="text" active={type === 'text'} onClick={() => handleTypeChange('text')} icon={<TextIcon />} />
                <TypeButton label="Link" type="link" active={type === 'link'} onClick={() => handleTypeChange('link')} icon={<LinkIcon />} />
                <TypeButton label="Image" type="image" active={type === 'image'} onClick={() => handleTypeChange('image')} icon={<ImageIcon />} />
            </div>

            <div>
                <label htmlFor="title" className="block text-sm font-medium text-text-secondary dark:text-dark-text-secondary">Title (Optional)</label>
                <input
                    id="title"
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Enter a title for your item..."
                    className="mt-1 block w-full px-3 py-2 bg-surface dark:bg-dark-surface border border-secondary/50 dark:border-dark-secondary rounded-md shadow-sm placeholder-text-secondary dark:placeholder-dark-text-secondary focus:outline-none focus:ring-primary dark:focus:ring-dark-primary focus:border-primary dark:focus:border-dark-primary sm:text-sm"
                />
            </div>

            {type === 'text' && (
                <div>
                    <label htmlFor="text-content" className="block text-sm font-medium text-text-secondary dark:text-dark-text-secondary">Content</label>
                    <textarea
                        id="text-content"
                        rows={5}
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        placeholder="Type or paste your note here..."
                        className="mt-1 block w-full px-3 py-2 bg-surface dark:bg-dark-surface border border-secondary/50 dark:border-dark-secondary rounded-md shadow-sm placeholder-text-secondary dark:placeholder-dark-text-secondary focus:outline-none focus:ring-primary dark:focus:ring-dark-primary focus:border-primary dark:focus:border-dark-primary sm:text-sm"
                        required
                    />
                </div>
            )}

            {type === 'link' && (
                <div>
                    <label htmlFor="link-content" className="block text-sm font-medium text-text-secondary dark:text-dark-text-secondary">URL</label>
                    <input
                        id="link-content"
                        type="url"
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        placeholder="https://example.com"
                        className="mt-1 block w-full px-3 py-2 bg-surface dark:bg-dark-surface border border-secondary/50 dark:border-dark-secondary rounded-md shadow-sm placeholder-text-secondary dark:placeholder-dark-text-secondary focus:outline-none focus:ring-primary dark:focus:ring-dark-primary focus:border-primary dark:focus:border-dark-primary sm:text-sm"
                        required
                    />
                </div>
            )}

            {type === 'image' && (
                <div>
                    <label className="block text-sm font-medium text-text-secondary dark:text-dark-text-secondary">Image</label>
                    <div
                        className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-dashed border-secondary/50 dark:border-dark-secondary rounded-md cursor-pointer"
                        onClick={() => fileInputRef.current?.click()}
                    >
                        <div className="space-y-1 text-center">
                            {imagePreview ? (
                                <img src={imagePreview} alt="Preview" className="mx-auto h-32 w-auto object-contain rounded-md" />
                            ) : (
                                <svg className="mx-auto h-12 w-12 text-text-secondary/50" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
                                    <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            )}
                            <div className="flex text-sm text-text-secondary dark:text-dark-text-secondary">
                                <p className="pl-1">{imageFile ? imageFile.name : "Click to upload an image"}</p>
                            </div>
                        </div>
                    </div>
                    <input ref={fileInputRef} id="file-upload" name="file-upload" type="file" accept="image/*" className="sr-only" onChange={handleImageChange} required />
                </div>
            )}

            {error && <p className="text-sm text-danger dark:text-dark-danger">{error}</p>}
            
            <button
                type="submit"
                disabled={isLoading}
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-surface dark:text-dark-background bg-primary hover:bg-primary-hover dark:bg-dark-primary dark:hover:bg-dark-primary-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary dark:focus:ring-dark-primary disabled:bg-text-secondary dark:disabled:bg-dark-text-secondary disabled:cursor-not-allowed"
            >
                {isLoading ? <SpinnerIcon className="h-5 w-5" /> : 'Add Item'}
            </button>
        </form>
    );
};