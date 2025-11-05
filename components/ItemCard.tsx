
import React from 'react';
import { Item, ItemType } from '../types';
import { TextIcon, LinkIcon, ImageIcon, TrashIcon } from './icons';

interface ItemCardProps {
    item: Item;
    onDelete: (id: string) => void;
}

const TypeIcon: React.FC<{type: ItemType}> = ({type}) => {
    switch (type) {
        case 'text': return <TextIcon />;
        case 'link': return <LinkIcon />;
        case 'image': return <ImageIcon />;
        default: return null;
    }
}

export const ItemCard: React.FC<ItemCardProps> = ({ item, onDelete }) => {
    const formattedDate = new Date(item.createdAt).toLocaleDateString(undefined, {
        year: 'numeric', month: 'short', day: 'numeric'
    });
    
    return (
        <div className="bg-surface dark:bg-dark-surface rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300 flex flex-col overflow-hidden">
            {item.type === 'image' && item.imageData && (
                <div className="h-48 w-full bg-background dark:bg-dark-background">
                    <img src={item.imageData} alt={item.title} className="h-full w-full object-cover"/>
                </div>
            )}
            <div className="p-4 flex-grow flex flex-col">
                <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center gap-2 text-text-secondary dark:text-dark-text-secondary">
                        <TypeIcon type={item.type}/>
                        <p className="text-xs font-medium uppercase tracking-wider">{item.type}</p>
                    </div>
                    <button onClick={() => onDelete(item.id)} className="text-text-secondary/70 hover:text-danger dark:hover:text-dark-danger transition-colors p-1 -mr-1 -mt-1 rounded-full">
                        <TrashIcon/>
                    </button>
                </div>
                <h3 className="text-lg font-bold text-text-main dark:text-dark-text-main mb-2">{item.title}</h3>
                
                {item.type === 'text' && (
                    <p className="text-sm text-text-secondary dark:text-dark-text-secondary flex-grow break-words line-clamp-4">{item.content}</p>
                )}
                {item.type === 'link' && (
                    <a href={item.content} target="_blank" rel="noopener noreferrer" className="text-sm text-primary dark:text-dark-primary hover:underline break-all line-clamp-2">
                        {item.content}
                    </a>
                )}
                {item.type === 'image' && item.extractedText && (
                    <p className="text-sm text-text-secondary dark:text-dark-text-secondary italic flex-grow break-words line-clamp-3">"{item.extractedText}"</p>
                )}

                <div className="mt-4 pt-4 border-t border-accent/30 dark:border-dark-accent">
                    <div className="flex flex-wrap gap-2 mb-2">
                        {item.tags.map(tag => (
                            <span key={tag} className="px-2 py-1 text-xs font-medium bg-accent/50 dark:bg-dark-accent text-text-secondary dark:text-dark-text-secondary rounded-full">
                                {tag}
                            </span>
                        ))}
                    </div>
                    <p className="text-xs text-text-secondary/50 dark:text-dark-text-secondary/50 text-right">{formattedDate}</p>
                </div>
            </div>
        </div>
    );
};