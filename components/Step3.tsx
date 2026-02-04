import React, { useMemo } from 'react';
import type { Scenario, ExpenseItem, Currency } from '../types';

interface CalculatorProps {
  scenarios: Scenario[];
  producerSplit: number;
  currency: Currency;
  onAddScenario: () => void;
  onRemoveScenario: (id: string) => void;
  onUpdateScenario: <K extends keyof Omit<Scenario, 'id' | 'expenses'>>(id: string, field: K, value: Scenario[K]) => void;
  onUpdateScenarioExpenses: (id: string, newExpenses: ExpenseItem[]) => void;
}

const currencySymbols: { [key: string]: string } = {
  USD: '$',
  EUR: '€',
  UAH: '₴',
};

const InputField: React.FC<{ label: string; value: number; onChange: (value: number) => void; suffix?: string, placeholder?: string }> = ({ label, value, onChange, suffix, placeholder }) => (
  <div>
    <label className="block text-sm font-medium text-gray-700">{label}</label>
    <div className="mt-1 relative rounded-md shadow-sm">
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="focus:ring-indigo-500 focus:border-indigo-500 block w-full pr-12 sm:text-sm border-gray-300 rounded-md"
        placeholder={placeholder || "0"}
        min="0"
        step={suffix === '%' ? '0.1' : '1'}
      />
      {suffix && (
        <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
          <span className="text-gray-500 sm:text-sm">{suffix}</span>
        </div>
      )}
    </div>
  </div>
);

const ResultCard: React.FC<{ title: string; value: string; color?: string }> = ({ title, value, color = 'text-gray-900' }) => (
  <div className="flex justify-between items-center py-2 border-b">
    <p className="text-sm text-gray-600">{title}</p>
    <p className={`text-sm font-bold ${color}`}>{value}</p>
  </div>
);

const ScenarioColumn: React.FC<{
    scenario: Scenario;
    index: number;
    producerSplit: number;
    currencySymbol: string;
    isOnlyColumn: boolean;
    onRemove: () => void;
    onUpdate: <K extends keyof Omit<Scenario, 'id' | 'expenses'>>(field: K, value: Scenario[K]) => void;
    onUpdateExpenses: (newExpenses: ExpenseItem[]) => void;
}> = ({ scenario, index, producerSplit, currencySymbol, isOnlyColumn, onRemove, onUpdate, onUpdateExpenses }) => {

    const handleAddExpense = () => {
        onUpdateExpenses([...scenario.expenses, { id: `exp-${Date.now()}`, name: '', amount: 0 }]);
    };

    const handleExpenseChange = (id: string, field: 'name' | 'amount', value: string | number) => {
        const newExpenses = scenario.expenses.map(exp => 
            exp.id === id ? { ...exp, [field]: field === 'amount' ? Number(value) : value } : exp
        );
        onUpdateExpenses(newExpenses);
    };

    const handleDeleteExpense = (id: string) => {
        onUpdateExpenses(scenario.expenses.filter(exp => exp.id !== id));
    };
    
    const { sales, revenue, profit, bloggerShare, producerShare, totalExpenses } = useMemo(() => {
        const calculatedSales = Math.round(scenario.leads * (scenario.buyRate / 100));
        const calculatedRevenue = calculatedSales * scenario.avgPrice;
        const calculatedTotalExpenses = scenario.expenses.reduce((sum, exp) => sum + exp.amount, 0);
        const calculatedProfit = calculatedRevenue - calculatedTotalExpenses;
        const calculatedProducerShare = calculatedProfit * (producerSplit / 100);
        const calculatedBloggerShare = calculatedProfit - calculatedProducerShare;
        
        return { 
            sales: calculatedSales, 
            revenue: calculatedRevenue, 
            profit: calculatedProfit, 
            bloggerShare: calculatedBloggerShare,
            producerShare: calculatedProducerShare,
            totalExpenses: calculatedTotalExpenses,
        };
    }, [scenario, producerSplit]);

    const formatCurrency = (value: number) => {
        return `${currencySymbol}${value.toLocaleString('uk-UA', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
    };

    return (
        <div className="w-80 flex-shrink-0 bg-gray-50 p-5 rounded-xl border border-gray-200 shadow-sm space-y-4">
            <div className="flex justify-between items-center">
                <input
                    type="text"
                    value={scenario.name}
                    onChange={(e) => onUpdate('name', e.target.value)}
                    className="font-bold text-lg text-gray-800 bg-transparent focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 rounded-md p-1 -m-1 w-full mr-2"
                    aria-label="Назва сценарію"
                />
                {!isOnlyColumn && (
                    <button 
                        onClick={onRemove}
                        className="text-gray-400 hover:text-red-600 transition-colors p-1 rounded-full focus:outline-none focus:ring-2 focus:ring-red-500"
                        aria-label="Видалити сценарій"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                        </svg>
                    </button>
                )}
            </div>

            {/* Inputs */}
            <div className="space-y-3">
                <InputField label="Ліди" value={scenario.leads} onChange={(v) => onUpdate('leads', v)} />
                <InputField label="% конверсії в покупку" value={scenario.buyRate} onChange={(v) => onUpdate('buyRate', v)} suffix="%" />
                <InputField label="Середній чек" value={scenario.avgPrice} onChange={(v) => onUpdate('avgPrice', v)} suffix={currencySymbol} />
            </div>

            {/* Expenses */}
            <div>
                <h4 className="block text-sm font-medium text-gray-700 mb-2">Витрати</h4>
                <div className="space-y-2">
                    {scenario.expenses.map((expense) => (
                        <div key={expense.id} className="flex items-center gap-2">
                            <input
                                type="text"
                                placeholder="Назва"
                                aria-label="Назва витрати"
                                value={expense.name}
                                onChange={(e) => handleExpenseChange(expense.id, 'name', e.target.value)}
                                className="flex-grow focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                            />
                            <div className="relative rounded-md shadow-sm w-28">
                                <input
                                type="number"
                                placeholder="0"
                                aria-label="Сума витрати"
                                value={expense.amount}
                                onChange={(e) => handleExpenseChange(expense.id, 'amount', e.target.value)}
                                className="focus:ring-indigo-500 focus:border-indigo-500 block w-full pr-6 sm:text-sm border-gray-300 rounded-md"
                                min="0"
                                />
                                <div className="absolute inset-y-0 right-0 pr-1.5 flex items-center pointer-events-none">
                                    <span className="text-gray-500 sm:text-sm">{currencySymbol}</span>
                                </div>
                            </div>
                            <button 
                                onClick={() => handleDeleteExpense(expense.id)}
                                className="text-gray-400 hover:text-red-500 transition-colors rounded-full focus:outline-none focus:ring-2 focus:ring-red-500"
                                aria-label="Видалити витрату"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                    ))}
                </div>
                <button
                    onClick={handleAddExpense}
                    className="mt-3 text-sm font-semibold text-indigo-600 hover:text-indigo-800 transition-colors"
                >
                    + Додати витрату
                </button>
            </div>
            
            {/* Results */}
            <div className="pt-2 border-t">
                 <ResultCard title="Продажі (шт)" value={sales.toLocaleString('uk-UA')} color="text-indigo-600" />
                 <ResultCard title="Дохід" value={formatCurrency(revenue)} color="text-blue-600" />
                 <ResultCard title="Всього витрат" value={formatCurrency(totalExpenses)} color="text-amber-600" />
                 <ResultCard title="Прибуток" value={formatCurrency(profit)} color="text-green-600" />
                 <ResultCard title="Частка Блогера" value={formatCurrency(bloggerShare)} color="text-teal-600" />
                 <ResultCard title="Частка Продюсера" value={formatCurrency(producerShare)} color="text-purple-600" />
            </div>
        </div>
    );
};

const Calculator: React.FC<CalculatorProps> = ({ scenarios, producerSplit, currency, onAddScenario, onRemoveScenario, onUpdateScenario, onUpdateScenarioExpenses }) => {
  const currencySymbol = currencySymbols[currency] || '$';

  return (
    <div className="flex items-start overflow-x-auto space-x-6 p-2 -m-2">
      {scenarios.map((scenario, index) => (
        <ScenarioColumn 
            key={scenario.id}
            scenario={scenario}
            index={index}
            producerSplit={producerSplit}
            currencySymbol={currencySymbol}
            isOnlyColumn={scenarios.length === 1}
            onRemove={() => onRemoveScenario(scenario.id)}
            onUpdate={(field, value) => onUpdateScenario(scenario.id, field, value)}
            onUpdateExpenses={(newExpenses) => onUpdateScenarioExpenses(scenario.id, newExpenses)}
        />
      ))}
      <div className="flex-shrink-0">
          <button 
            onClick={onAddScenario}
            className="w-24 h-full flex flex-col items-center justify-center bg-gray-100 text-gray-600 hover:bg-indigo-100 hover:text-indigo-600 transition-all duration-200 rounded-xl border-2 border-dashed border-gray-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            style={{minHeight: '480px'}}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            <span className="mt-2 text-sm font-semibold">Додати</span>
          </button>
      </div>
    </div>
  );
};

export default Calculator;