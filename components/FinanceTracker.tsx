import React, { useState, useMemo } from 'react';
import { Transaction, TransactionType, PaymentMethod } from '../types';
import { PlusIcon, TrashIcon, WalletIcon } from './icons';

interface FinanceTrackerProps {
    transactions: Transaction[];
    onAddTransaction: (transaction: Omit<Transaction, 'id'>) => void;
    onDeleteTransaction: (id: string) => void;
}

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

const FilterButton: React.FC<{ label: string; active: boolean; onClick: () => void; }> = ({ label, active, onClick }) => (
    <button
        onClick={onClick}
        className={`px-3 py-1.5 text-sm font-medium rounded-md flex items-center gap-2 transition-colors duration-200 ${
            active
                ? 'bg-primary dark:bg-dark-primary text-surface dark:text-dark-background'
                : 'bg-accent/50 dark:bg-dark-accent text-text-secondary dark:text-dark-text-secondary hover:bg-accent dark:hover:bg-dark-secondary'
        }`}
    >
        {label}
    </button>
);


export const FinanceTracker: React.FC<FinanceTrackerProps> = ({ transactions, onAddTransaction, onDeleteTransaction }) => {
    const [description, setDescription] = useState('');
    const [amount, setAmount] = useState('');
    const [type, setType] = useState<TransactionType>('expense');
    const [category, setCategory] = useState('');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('online');
    const [filter, setFilter] = useState<'all' | 'day' | 'week' | 'month'>('all');

    const filteredTransactions = useMemo(() => {
        const now = new Date();
        switch (filter) {
            case 'day': {
                const todayStr = now.toISOString().split('T')[0];
                return transactions.filter(t => t.date === todayStr);
            }
            case 'week': {
                const weekDates = new Set<string>();
                const startOfWeek = new Date(now);
                startOfWeek.setDate(now.getDate() - now.getDay()); // Sunday
                for (let i = 0; i < 7; i++) {
                    const day = new Date(startOfWeek);
                    day.setDate(startOfWeek.getDate() + i);
                    weekDates.add(day.toISOString().split('T')[0]);
                }
                return transactions.filter(t => weekDates.has(t.date));
            }
            case 'month': {
                const monthStr = now.toISOString().substring(0, 7); // YYYY-MM
                return transactions.filter(t => t.date.startsWith(monthStr));
            }
            default: // 'all'
                return transactions;
        }
    }, [transactions, filter]);


    const summary = useMemo(() => {
        return filteredTransactions.reduce((acc, t) => {
            if (t.type === 'income') {
                acc.income += t.amount;
            } else {
                acc.expense += t.amount;
            }
            return acc;
        }, { income: 0, expense: 0 });
    }, [filteredTransactions]);

    const balance = summary.income - summary.expense;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const numAmount = parseFloat(amount);
        if (description.trim() && !isNaN(numAmount) && numAmount > 0) {
            onAddTransaction({ description, amount: numAmount, type, category, date, paymentMethod });
            setDescription('');
            setAmount('');
            setCategory('');
            setPaymentMethod('online');
        }
    };

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(value);
    }

    return (
        <div className="max-w-4xl mx-auto">
            <div className="flex justify-center gap-2 mb-4">
                <FilterButton label="All" active={filter === 'all'} onClick={() => setFilter('all')} />
                <FilterButton label="Day" active={filter === 'day'} onClick={() => setFilter('day')} />
                <FilterButton label="Week" active={filter === 'week'} onClick={() => setFilter('week')} />
                <FilterButton label="Month" active={filter === 'month'} onClick={() => setFilter('month')} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 text-center">
                <div className="bg-success-bg dark:bg-dark-success-bg p-4 rounded-lg">
                    <h3 className="text-sm font-medium text-success dark:text-dark-success">Total Income</h3>
                    <p className="text-2xl font-bold text-success dark:text-dark-success">{formatCurrency(summary.income)}</p>
                </div>
                <div className="bg-danger-bg dark:bg-dark-danger-bg p-4 rounded-lg">
                    <h3 className="text-sm font-medium text-danger dark:text-dark-danger">Total Expense</h3>
                    <p className="text-2xl font-bold text-danger dark:text-dark-danger">{formatCurrency(summary.expense)}</p>
                </div>
                <div className="bg-accent/30 dark:bg-dark-accent p-4 rounded-lg">
                    <h3 className="text-sm font-medium text-text-main dark:text-dark-text-main">Balance</h3>
                    <p className={`text-2xl font-bold ${balance >= 0 ? 'text-text-main dark:text-dark-text-main' : 'text-danger dark:text-dark-danger'}`}>{formatCurrency(balance)}</p>
                </div>
            </div>

            <div className="bg-surface dark:bg-dark-surface p-6 rounded-xl shadow-lg">
                <h2 className="text-2xl font-bold mb-4 text-text-main dark:text-dark-text-main flex items-center gap-2"><WalletIcon /> Finance Tracker</h2>
                <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-6 gap-4 mb-6 p-4 bg-background dark:bg-dark-background rounded-lg">
                    <div className="md:col-span-2">
                        <FormInput type="text" value={description} onChange={e => setDescription(e.target.value)} placeholder="Description" required />
                    </div>
                    <div>
                        <FormInput type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="Amount" required min="0.01" step="0.01" />
                    </div>
                    <div>
                        <FormSelect value={type} onChange={e => setType(e.target.value as TransactionType)}>
                            <option value="expense">Expense</option>
                            <option value="income">Income</option>
                        </FormSelect>
                    </div>
                     <div>
                        <FormInput type="text" value={category} onChange={e => setCategory(e.target.value)} placeholder="Category" />
                    </div>
                     <div>
                        <FormSelect value={paymentMethod} onChange={e => setPaymentMethod(e.target.value as PaymentMethod)}>
                            <option value="online">Online</option>
                            <option value="cash">Cash</option>
                        </FormSelect>
                    </div>
                     <div className="sm:col-span-2 md:col-span-2">
                        <FormInput type="date" value={date} onChange={e => setDate(e.target.value)} />
                    </div>
                    <div className="sm:col-span-2 md:col-span-4">
                        <button type="submit" className="w-full inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-surface dark:text-dark-background bg-primary hover:bg-primary-hover dark:bg-dark-primary dark:hover:bg-dark-primary-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary dark:focus:ring-dark-primary">
                            <PlusIcon /> <span className="ml-2">Add Transaction</span>
                        </button>
                    </div>
                </form>

                <div className="space-y-3">
                    {filteredTransactions.length > 0 ? (
                        filteredTransactions.map(t => (
                            <div key={t.id} className="flex items-center justify-between p-3 bg-background dark:bg-dark-background rounded-lg">
                                <div className="flex-1 min-w-0">
                                    <p className="font-medium text-text-main dark:text-dark-text-main truncate">{t.description}</p>
                                    <p className="text-sm text-text-secondary dark:text-dark-text-secondary capitalize">
                                        {new Date(t.date).toLocaleDateString('en-GB', { timeZone: 'UTC' })}
                                        {t.category && ` • ${t.category}`}
                                        {t.paymentMethod && ` • ${t.paymentMethod}`}
                                    </p>
                                </div>
                                <div className="flex items-center ml-4">
                                    <span className={`font-semibold ${t.type === 'income' ? 'text-success dark:text-dark-success' : 'text-danger dark:text-dark-danger'}`}>
                                        {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
                                    </span>
                                    <button onClick={() => onDeleteTransaction(t.id)} className="ml-4 p-1 rounded-full text-text-secondary/70 hover:text-danger dark:hover:text-dark-danger"><TrashIcon /></button>
                                </div>
                            </div>
                        ))
                    ) : (
                        <p className="text-center text-text-secondary dark:text-dark-text-secondary py-4">No transactions for this period.</p>
                    )}
                </div>
            </div>
        </div>
    );
};