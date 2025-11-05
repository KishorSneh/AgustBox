import React, { useState } from 'react';
import { Todo, Priority } from '../types';
import { TrashIcon, PlusIcon } from './icons';

interface TodoListProps {
    title: string;
    todos: Todo[];
    onAdd: (todoData: Omit<Todo, 'id' | 'completed' | 'createdAt'> | Pick<Todo, 'text'>) => void;
    onToggle: (id: string) => void;
    onDelete: (id: string) => void;
}

const priorityClasses: Record<Priority, string> = {
    low: 'bg-success-bg text-success dark:bg-dark-success-bg dark:text-dark-success',
    medium: 'bg-warning-bg text-warning dark:bg-dark-warning-bg dark:text-dark-warning',
    high: 'bg-danger-bg text-danger dark:bg-dark-danger-bg dark:text-dark-danger',
};


export const TodoList: React.FC<TodoListProps> = ({ title, todos, onAdd, onToggle, onDelete }) => {
    const isGoalList = title === 'Goals';
    const getTodayString = () => new Date().toISOString().split('T')[0];
    
    const [text, setText] = useState('');
    const [dueDate, setDueDate] = useState(getTodayString());
    const [category, setCategory] = useState('');
    const [priority, setPriority] = useState<Priority>('medium');

    const handleAdd = (e: React.FormEvent) => {
        e.preventDefault();
        if (text.trim()) {
            if (isGoalList) {
                onAdd({ text });
            } else {
                onAdd({ text, dueDate, category, priority });
            }
            setText('');
            setDueDate(getTodayString());
            setCategory('');
            setPriority('medium');
        }
    };

    return (
        <div className="max-w-3xl mx-auto bg-surface dark:bg-dark-surface p-6 rounded-xl shadow-lg">
            <h2 className="text-2xl font-bold mb-4 text-text-main dark:text-dark-text-main">{title}</h2>
            <form onSubmit={handleAdd} className={`grid grid-cols-1 sm:grid-cols-2 ${!isGoalList ? 'md:grid-cols-4' : ''} gap-4 mb-6 p-4 bg-background dark:bg-dark-background rounded-lg`}>
                <div className={isGoalList ? 'col-span-1 sm:col-span-2' : 'sm:col-span-2 md:col-span-4'}>
                    <label htmlFor="todo-text" className="sr-only">Task Description</label>
                    <input
                        id="todo-text"
                        type="text"
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        placeholder={isGoalList ? "Add a new goal..." : "Add a new task..."}
                        className="block w-full px-3 py-2 bg-surface dark:bg-dark-surface border border-secondary/50 dark:border-dark-secondary rounded-md shadow-sm placeholder-text-secondary dark:placeholder-dark-text-secondary focus:outline-none focus:ring-primary dark:focus:ring-dark-primary focus:border-primary dark:focus:border-dark-primary sm:text-sm"
                        required
                    />
                </div>
                {!isGoalList && (
                    <>
                        <div>
                            <label htmlFor="todo-due-date" className="sr-only">Due Date</label>
                            <input
                                id="todo-due-date"
                                type="date"
                                value={dueDate}
                                onChange={(e) => setDueDate(e.target.value)}
                                className="block w-full px-3 py-2 bg-surface dark:bg-dark-surface border border-secondary/50 dark:border-dark-secondary rounded-md shadow-sm focus:outline-none focus:ring-primary dark:focus:ring-dark-primary focus:border-primary dark:focus:border-dark-primary sm:text-sm"
                            />
                        </div>
                        <div>
                            <label htmlFor="todo-category" className="sr-only">Category</label>
                            <input
                                id="todo-category"
                                type="text"
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                                placeholder="Category"
                                className="block w-full px-3 py-2 bg-surface dark:bg-dark-surface border border-secondary/50 dark:border-dark-secondary rounded-md shadow-sm placeholder-text-secondary dark:placeholder-dark-text-secondary focus:outline-none focus:ring-primary dark:focus:ring-dark-primary focus:border-primary dark:focus:border-dark-primary sm:text-sm"
                            />
                        </div>
                        <div>
                            <label htmlFor="todo-priority" className="sr-only">Priority</label>
                            <select
                                id="todo-priority"
                                value={priority}
                                onChange={(e) => setPriority(e.target.value as Priority)}
                                className="block w-full px-3 py-2 bg-surface dark:bg-dark-surface border border-secondary/50 dark:border-dark-secondary rounded-md shadow-sm focus:outline-none focus:ring-primary dark:focus:ring-dark-primary focus:border-primary dark:focus:border-dark-primary sm:text-sm"
                            >
                                <option value="low">Low</option>
                                <option value="medium">Medium</option>
                                <option value="high">High</option>
                            </select>
                        </div>
                    </>
                )}
                <div className={isGoalList ? 'col-span-1 sm:col-span-2' : 'sm:col-span-2 md:col-span-4'}>
                    <button
                        type="submit"
                        className="w-full inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-surface dark:text-dark-background bg-primary hover:bg-primary-hover dark:bg-dark-primary dark:hover:bg-dark-primary-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary dark:focus:ring-dark-primary"
                    >
                        <PlusIcon /> <span className="ml-2">{isGoalList ? 'Add Goal' : 'Add Task'}</span>
                    </button>
                </div>
            </form>

            <ul className="space-y-3">
                {todos.length > 0 ? todos.map(todo => (
                    <li
                        key={todo.id}
                        className="flex items-start justify-between p-3 bg-background dark:bg-dark-background rounded-lg transition-colors"
                    >
                        <div className="flex items-start gap-3 flex-1 min-w-0">
                            <input
                                type="checkbox"
                                checked={todo.completed}
                                onChange={() => onToggle(todo.id)}
                                className="h-5 w-5 mt-0.5 rounded border-secondary/50 text-primary dark:text-dark-primary focus:ring-primary dark:focus:ring-dark-primary flex-shrink-0 bg-surface dark:bg-dark-surface dark:border-dark-secondary"
                            />
                            <div className="min-w-0">
                                <span className={`break-words ${todo.completed ? 'line-through text-text-secondary dark:text-dark-text-secondary' : 'text-text-main dark:text-dark-text-main'}`}>
                                    {todo.text}
                                </span>
                                {!isGoalList && (
                                    <div className="flex items-center gap-2 flex-wrap mt-1 text-xs text-text-secondary dark:text-dark-text-secondary">
                                        {todo.priority && <span className={`px-2 py-0.5 rounded-full font-medium capitalize ${priorityClasses[todo.priority]}`}>{todo.priority}</span>}
                                        {todo.category && <span className="px-2 py-0.5 rounded-full bg-accent/50 dark:bg-dark-accent">{todo.category}</span>}
                                        {todo.dueDate && <span>Due: {new Date(todo.dueDate).toLocaleDateString()}</span>}
                                    </div>
                                )}
                            </div>
                        </div>
                        <button
                            onClick={() => onDelete(todo.id)}
                            className="ml-2 flex-shrink-0 p-1 rounded-full text-text-secondary/70 hover:bg-accent/50 hover:text-danger dark:hover:bg-dark-accent dark:hover:text-dark-danger transition-colors"
                            aria-label="Delete todo"
                        >
                            <TrashIcon />
                        </button>
                    </li>
                )) : (
                    <p className="text-center text-text-secondary dark:text-dark-text-secondary py-4">{isGoalList ? 'No goals yet. Add one above!' : 'No tasks yet. Add one above!'}</p>
                )}
            </ul>
        </div>
    );
};