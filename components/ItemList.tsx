
import React from 'react';
import { Item } from '../types';
import { ItemCard } from './ItemCard';

interface ItemListProps {
    items: Item[];
    onDelete: (id: string) => void;
}

export const ItemList: React.FC<ItemListProps> = ({ items, onDelete }) => {
    if (items.length === 0) {
        return (
            <div className="text-center py-20">
                <h2 className="text-2xl font-semibold text-text-secondary dark:text-dark-text-secondary">No items found.</h2>
                <p className="mt-2 text-text-secondary/80 dark:text-dark-text-secondary/80">Click the '+' button to add your first item!</p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {items.map(item => (
                <ItemCard key={item.id} item={item} onDelete={onDelete} />
            ))}
        </div>
    );
};