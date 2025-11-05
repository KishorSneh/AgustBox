export type ItemType = 'text' | 'link' | 'image';
export type View = 'knowledge' | 'daily_tasks' | 'goals' | 'finance' | 'reading' | 'watchlist';
export type Priority = 'low' | 'medium' | 'high';

export interface Item {
  id: string;
  type: ItemType;
  title: string;
  content: string; // text content or URL
  imageData?: string; // base64 encoded image
  extractedText?: string; // OCR text from image
  tags: string[];
  createdAt: string;
  folderId: string | null;
}

export interface Folder {
  id: string;
  name: string;
  parentId: string | null;
}

export interface Todo {
  id: string;
  text: string;
  completed: boolean;
  createdAt: string;
  dueDate?: string;
  category?: string;
  priority?: Priority;
}

// Finance Tracker Types
export type TransactionType = 'income' | 'expense';
export type PaymentMethod = 'cash' | 'online';
export interface Transaction {
    id: string;
    description: string;
    amount: number;
    type: TransactionType;
    category: string;
    date: string;
    paymentMethod: PaymentMethod;
}

// Reading List Types
export type ReadingCategory = 'manga' | 'manhwa' | 'manhua' | 'book';
export type ReadingStatus = 'reading' | 'completed' | 'on-hold' | 'dropped' | 'plan-to-read';
export interface ReadingItem {
    id: string;
    title: string;
    author: string;
    category: ReadingCategory;
    status: ReadingStatus;
    createdAt: string;
}

// Watch List Types
export type WatchItemType = 'movie' | 'series';
export type WatchItemStatus = 'watching' | 'completed' | 'on-hold' | 'dropped' | 'plan-to-watch';
export type WatchItemSubCategory = 'k-drama' | 'c-drama' | 't-drama' | 'hollywood' | 'bollywood' | 'custom';
export interface WatchItem {
    id: string;
    title: string;
    type: WatchItemType;
    subCategory?: WatchItemSubCategory | string;
    status: WatchItemStatus;
    createdAt: string;
}