import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { useLocalStorage } from './hooks/useLocalStorage';
import { Item, Todo, ItemType, View, Folder, Transaction, ReadingItem, WatchItem, ReadingStatus, WatchItemStatus } from './types';
import { AddItemForm } from './components/AddItemForm';
import { Header } from './components/Header';
import { ItemList } from './components/ItemList';
import { TodoList } from './components/TodoList';
import { FolderSidebar } from './components/FolderSidebar';
import { Settings } from './components/Settings';
import { FinanceTracker } from './components/FinanceTracker';
import { ReadingList } from './components/ReadingList';
import { WatchList } from './components/WatchList';
import { PlusIcon, XMarkIcon } from './components/icons';
import { extractTextFromImage, extractKeywordsFromText } from './services/geminiService';

const App: React.FC = () => {
  const [theme, setTheme] = useLocalStorage<'light' | 'dark'>('theme', 'dark');
  const [items, setItems] = useLocalStorage<Item[]>('knowledge-items', []);
  const [dailyTasks, setDailyTasks] = useLocalStorage<Todo[]>('daily-tasks', []);
  const [goalTodos, setGoalTodos] = useLocalStorage<Todo[]>('goal-todos', []);
  const [folders, setFolders] = useLocalStorage<Folder[]>('folders', []);
  const [transactions, setTransactions] = useLocalStorage<Transaction[]>('transactions', []);
  const [readingItems, setReadingItems] = useLocalStorage<ReadingItem[]>('reading-items', []);
  const [watchItems, setWatchItems] = useLocalStorage<WatchItem[]>('watch-items', []);

  const [currentView, setCurrentView] = useState<View>('knowledge');
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<ItemType | 'all'>('all');
  const [isAddingItem, setIsAddingItem] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  };
  
  const handleAddItem = useCallback(async (itemData: { title: string; type: ItemType; content: string; imageFile?: File }) => {
    setIsLoading(true);
    setError(null);
    try {
      let imageData: string | undefined;
      let extractedText = '';
      let content = itemData.content;

      if (itemData.type === 'image' && itemData.imageFile) {
        const reader = new FileReader();
        const fileReadPromise = new Promise<string>((resolve, reject) => {
          reader.onloadend = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(itemData.imageFile!);
        });
        imageData = await fileReadPromise;
        extractedText = await extractTextFromImage(itemData.imageFile.type, imageData.split(',')[1]);
      }
      
      const textForKeywords = itemData.type === 'image' ? `${itemData.title} ${extractedText}` : `${itemData.title} ${content}`;
      const tags = await extractKeywordsFromText(textForKeywords);

      const newItem: Item = {
        id: Date.now().toString(),
        title: itemData.title,
        type: itemData.type,
        content,
        imageData,
        extractedText,
        tags,
        createdAt: new Date().toISOString(),
        folderId: currentFolderId,
      };

      setItems(prevItems => [newItem, ...prevItems]);
      setIsAddingItem(false);
    } catch (err) {
      console.error(err);
      setError('Failed to add item. Check your Gemini API key and try again.');
    } finally {
      setIsLoading(false);
    }
  }, [setItems, currentFolderId]);

  const handleDeleteItem = useCallback((id: string) => {
    setItems(prevItems => prevItems.filter(item => item.id !== id));
  }, [setItems]);

  const handleAddFolder = useCallback((name: string) => {
    if (name.trim()) {
      const newFolder: Folder = {
        id: Date.now().toString(),
        name: name.trim(),
        parentId: currentFolderId,
      };
      setFolders(prev => [...prev, newFolder]);
    }
  }, [setFolders, currentFolderId]);
  
  const handleDeleteFolder = useCallback((folderIdToDelete: string) => {
    if (!window.confirm("Are you sure you want to delete this folder and all its contents? This action cannot be undone.")) {
        return;
    }

    const folderIdsToDelete = new Set<string>([folderIdToDelete]);
    const findChildren = (parentId: string) => {
        folders.forEach(folder => {
            if (folder.parentId === parentId) {
                folderIdsToDelete.add(folder.id);
                findChildren(folder.id);
            }
        });
    };
    findChildren(folderIdToDelete);

    const idsToDeleteArray = Array.from(folderIdsToDelete);

    setFolders(prev => prev.filter(f => !folderIdsToDelete.has(f.id)));
    setItems(prev => prev.filter(item => item.folderId === null || !folderIdsToDelete.has(item.folderId)));
    
    if (idsToDeleteArray.includes(currentFolderId ?? '')) {
        setCurrentFolderId(null);
    }
  }, [folders, setItems, setFolders, currentFolderId]);


  const filteredItems = useMemo(() => {
    return items.filter(item => {
      const query = searchQuery.toLowerCase();
      const matchesFolder = item.folderId === currentFolderId;
      const matchesType = activeFilter === 'all' || item.type === activeFilter;
      const matchesQuery =
        searchQuery.trim() === '' ||
        item.title.toLowerCase().includes(query) ||
        (item.content && item.content.toLowerCase().includes(query)) ||
        (item.extractedText && item.extractedText.toLowerCase().includes(query)) ||
        item.tags.some(tag => tag.toLowerCase().includes(query));
      return matchesFolder && matchesType && matchesQuery;
    });
  }, [items, searchQuery, activeFilter, currentFolderId]);

  // Daily Tasks Handlers
  const handleAddDailyTask = (todoData: Omit<Todo, 'id' | 'completed' | 'createdAt'>) => {
    const newTodo: Todo = { 
        id: Date.now().toString(), 
        text: todoData.text,
        completed: false, 
        createdAt: new Date().toISOString(),
        dueDate: todoData.dueDate,
        category: todoData.category,
        priority: todoData.priority
    };
    setDailyTasks(prev => [newTodo, ...prev]);
  };
  const handleToggleDailyTask = (id: string) => {
    setDailyTasks(prev => prev.map(todo => (todo.id === id ? { ...todo, completed: !todo.completed } : todo)));
  };
  const handleDeleteDailyTask = (id: string) => {
    setDailyTasks(prev => prev.filter(todo => todo.id !== id));
  };
  
  // Goal Todos Handlers
  const handleAddGoalTodo = (todoData: Pick<Todo, 'text'>) => {
    const newTodo: Todo = {
        id: Date.now().toString(),
        text: todoData.text,
        completed: false,
        createdAt: new Date().toISOString(),
    };
    setGoalTodos(prev => [newTodo, ...prev]);
  };
  const handleToggleGoalTodo = (id: string) => {
      setGoalTodos(prev => prev.map(todo => (todo.id === id ? { ...todo, completed: !todo.completed } : todo)));
  };
  const handleDeleteGoalTodo = (id: string) => {
      setGoalTodos(prev => prev.filter(todo => todo.id !== id));
  };

  // Finance Handlers
  const handleAddTransaction = (transaction: Omit<Transaction, 'id'>) => {
      setTransactions(prev => [{ ...transaction, id: Date.now().toString() }, ...prev]);
  };
  const handleDeleteTransaction = (id: string) => {
      setTransactions(prev => prev.filter(t => t.id !== id));
  };
  
  // Reading List Handlers
  const handleAddReadingItem = (item: Omit<ReadingItem, 'id' | 'createdAt'>) => {
      setReadingItems(prev => [{ ...item, id: Date.now().toString(), createdAt: new Date().toISOString() }, ...prev]);
  };
  const handleDeleteReadingItem = (id: string) => {
      setReadingItems(prev => prev.filter(r => r.id !== id));
  };
  const handleUpdateReadingItemStatus = (id: string, status: ReadingStatus) => {
      setReadingItems(prev => prev.map(r => r.id === id ? { ...r, status } : r));
  };

  // Watch List Handlers
  const handleAddWatchItem = (item: Omit<WatchItem, 'id' | 'createdAt'>) => {
      setWatchItems(prev => [{ ...item, id: Date.now().toString(), createdAt: new Date().toISOString() }, ...prev]);
  };
  const handleDeleteWatchItem = (id: string) => {
      setWatchItems(prev => prev.filter(w => w.id !== id));
  };
  const handleUpdateWatchItemStatus = (id: string, status: WatchItemStatus) => {
      setWatchItems(prev => prev.map(w => w.id === id ? { ...w, status } : w));
  };

  
  const handleExport = () => {
    try {
        const data = JSON.stringify({ items, dailyTasks, goalTodos, folders, transactions, readingItems, watchItems }, null, 2);
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `agustbox-backup-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    } catch (error) {
        console.error("Failed to export data", error);
        alert("Error exporting data.");
    }
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const text = e.target?.result;
            if (typeof text !== 'string') throw new Error("File could not be read");
            const data = JSON.parse(text);

            if (Array.isArray(data.items) && Array.isArray(data.folders)) {
                if(window.confirm("This will overwrite your current data. Are you sure you want to continue?")) {
                    setItems(data.items || []);
                    setDailyTasks(data.dailyTasks || data.todos || []);
                    setGoalTodos(data.goalTodos || []);
                    setFolders(data.folders || []);
                    setTransactions(data.transactions || []);
                    setReadingItems(data.readingItems || []);
                    setWatchItems(data.watchItems || []);
                    alert("Data imported successfully!");
                }
            } else {
                throw new Error("Invalid file format");
            }
        } catch (error) {
            console.error("Failed to import data", error);
            alert("Error importing data. Please make sure it's a valid backup file.");
        }
    };
    reader.readAsText(file);
    event.target.value = "";
  };
  
  const currentFolderName = useMemo(() => 
    currentFolderId ? folders.find(f => f.id === currentFolderId)?.name : 'Home',
  [currentFolderId, folders]);
  
  const renderContent = () => {
    switch (currentView) {
      case 'knowledge':
        return (
          <div className="flex">
            <div className={`fixed md:relative top-0 left-0 h-full z-40 transition-transform transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0`}>
                <FolderSidebar 
                  folders={folders}
                  onAddFolder={handleAddFolder}
                  onDeleteFolder={handleDeleteFolder}
                  currentFolderId={currentFolderId}
                  onSelectFolder={(id) => {
                    setCurrentFolderId(id);
                    setIsSidebarOpen(false);
                  }}
                  onClose={() => setIsSidebarOpen(false)}
                />
            </div>
            {isSidebarOpen && <div className="fixed inset-0 bg-dark-background/50 z-30 md:hidden" onClick={() => setIsSidebarOpen(false)}></div>}
            
            <div className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0">
               <h2 className="text-2xl font-bold mb-4 text-text-main dark:text-dark-text-main truncate">Notes in: {currentFolderName}</h2>
              <ItemList items={filteredItems} onDelete={handleDeleteItem} />
            </div>
          </div>
        );
      case 'daily_tasks':
        return (
          <div className="p-4 sm:p-6 lg:p-8">
            <TodoList title="Daily Tasks" todos={dailyTasks} onAdd={handleAddDailyTask} onToggle={handleToggleDailyTask} onDelete={handleDeleteDailyTask} />
          </div>
        );
      case 'goals':
        return (
          <div className="p-4 sm:p-6 lg:p-8">
            <TodoList title="Goals" todos={goalTodos} onAdd={handleAddGoalTodo} onToggle={handleToggleGoalTodo} onDelete={handleDeleteGoalTodo} />
          </div>
        );
      case 'finance':
        return (
          <div className="p-4 sm:p-6 lg:p-8">
              <FinanceTracker transactions={transactions} onAddTransaction={handleAddTransaction} onDeleteTransaction={handleDeleteTransaction} />
          </div>
        );
      case 'reading':
        return (
            <div className="p-4 sm:p-6 lg:p-8">
                <ReadingList items={readingItems} onAddItem={handleAddReadingItem} onDeleteItem={handleDeleteReadingItem} onUpdateItemStatus={handleUpdateReadingItemStatus} />
            </div>
        );
      case 'watchlist':
        return (
            <div className="p-4 sm:p-6 lg:p-8">
                <WatchList items={watchItems} onAddItem={handleAddWatchItem} onDeleteItem={handleDeleteWatchItem} onUpdateItemStatus={handleUpdateWatchItemStatus} />
            </div>
        );
      default:
        return null;
    }
  };
  
  return (
    <div className="bg-background dark:bg-dark-background min-h-screen text-text-main dark:text-dark-text-main font-sans transition-colors duration-300">
      <Header
        theme={theme}
        toggleTheme={toggleTheme}
        currentView={currentView}
        setCurrentView={setCurrentView}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        activeFilter={activeFilter}
        setActiveFilter={setActiveFilter}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
      />
      <main className="max-w-7xl mx-auto">
        {renderContent()}
      </main>

      {isAddingItem && (
        <div className="fixed inset-0 bg-dark-background/60 backdrop-blur-sm z-40 flex items-center justify-center p-4">
           <div className="bg-surface dark:bg-dark-surface rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] flex flex-col">
            <div className="p-4 border-b border-secondary/20 dark:border-dark-secondary flex justify-between items-center">
                <h2 className="text-xl font-bold text-text-main dark:text-dark-text-main">Add New Item</h2>
                <button
                onClick={() => setIsAddingItem(false)}
                className="p-1 rounded-full text-text-secondary dark:text-dark-text-secondary hover:bg-accent/50 dark:hover:bg-dark-accent transition-colors"
                aria-label="Close add item modal"
                >
                <XMarkIcon />
                </button>
            </div>
            <div className="overflow-y-auto p-6">
                <AddItemForm onAddItem={handleAddItem} isLoading={isLoading} error={error} />
            </div>
           </div>
        </div>
      )}
      
      {currentView === 'knowledge' && (
        <button
            onClick={() => setIsAddingItem(true)}
            className="fixed bottom-6 right-6 bg-primary hover:bg-primary-hover dark:bg-dark-primary dark:hover:bg-dark-primary-hover text-surface dark:text-dark-background rounded-full p-4 shadow-lg transform hover:scale-110 transition-transform duration-200 z-30"
            aria-label="Add new item"
        >
            <PlusIcon />
        </button>
      )}

      {isSettingsOpen && (
          <Settings 
            onClose={() => setIsSettingsOpen(false)}
            theme={theme}
            toggleTheme={toggleTheme}
            onImport={handleImport}
            onExport={handleExport}
          />
      )}
    </div>
  );
};

export default App;