import React, { useState, useCallback, useEffect } from 'react';
import type { Scenario, ExpenseItem, Currency, Snapshot } from './types';
import Calculator from './components/Step3';
import ToggleButtonGroup from './components/common/ToggleButtonGroup'; // Re-using this for currency
import FloatingCalculator from './components/common/FloatingCalculator';
import SnapshotsPanel from './components/SnapshotsPanel';

const App: React.FC = () => {
  const [scenarios, setScenarios] = useState<Scenario[]>([
    {
      id: `scenario-${Date.now()}`,
      name: 'Сценарій 1',
      leads: 1000,
      buyRate: 2,
      avgPrice: 99,
      expenses: [{ id: `exp-${Date.now()}`, name: 'Витрати на рекламу', amount: 500 }],
    }
  ]);
  const [producerSplit, setProducerSplit] = useState(50);
  const [currency, setCurrency] = useState<Currency>('USD');
  const [snapshots, setSnapshots] = useState<Snapshot[]>([]);


  const addScenario = useCallback(() => {
    setScenarios(prev => [
      ...prev,
      {
        id: `scenario-${Date.now()}`,
        name: `Сценарій ${prev.length + 1}`,
        leads: 1000,
        buyRate: 2,
        avgPrice: 99,
        expenses: [{ id: `exp-${Date.now()}`, name: 'Витрати на рекламу', amount: 500 }],
      }
    ]);
  }, []);

  const removeScenario = useCallback((id: string) => {
    setScenarios(prev => {
      if (prev.length <= 1) return prev; // Don't remove the last one
      return prev.filter(s => s.id !== id);
    });
  }, []);

  const updateScenario = useCallback(<K extends keyof Omit<Scenario, 'id' | 'expenses'>>(
    id: string, 
    field: K, 
    value: Scenario[K]
  ) => {
    setScenarios(prev => 
      prev.map(s => s.id === id ? { ...s, [field]: value } : s)
    );
  }, []);

  const updateScenarioExpenses = useCallback((id: string, newExpenses: ExpenseItem[]) => {
      setScenarios(prev => 
        prev.map(s => s.id === id ? { ...s, expenses: newExpenses } : s)
      );
  }, []);

  // Snapshot handlers
  const takeSnapshot = useCallback(() => {
    setSnapshots(prev => [
      ...prev,
      {
        id: `snap-${Date.now()}`,
        name: `Знімок ${prev.length + 1}`,
        createdAt: new Date(),
        // Deep copy scenarios to prevent mutation when editing active scenarios
        scenarios: JSON.parse(JSON.stringify(scenarios)),
      }
    ]);
  }, [scenarios]);

  const restoreSnapshot = useCallback((id: string) => {
    const snapshot = snapshots.find(s => s.id === id);
    if (snapshot) {
      // Deep copy back to state
      setScenarios(JSON.parse(JSON.stringify(snapshot.scenarios)));
    }
  }, [snapshots]);

  const deleteSnapshot = useCallback((id: string) => {
    setSnapshots(prev => prev.filter(s => s.id !== id));
  }, []);

  const updateSnapshotName = useCallback((id: string, newName: string) => {
    setSnapshots(prev =>
      prev.map(s => (s.id === id ? { ...s, name: newName } : s))
    );
  }, []);


  return (
    <>
      <SnapshotsPanel
        snapshots={snapshots}
        onTakeSnapshot={takeSnapshot}
        onRestoreSnapshot={restoreSnapshot}
        onDeleteSnapshot={deleteSnapshot}
        onUpdateSnapshotName={updateSnapshotName}
      />
      <div className="bg-gray-50 min-h-screen font-sans text-gray-900 flex flex-col items-center p-4 sm:p-6">
        <div className="w-full max-w-7xl mx-auto">
          <header className="text-center mb-8">
            <h1 className="text-3xl md:text-4xl font-bold text-indigo-600">Калькулятор Запусків</h1>
            <p className="text-gray-600 mt-2">Порівнюйте різні сценарії запуску вашого цифрового продукту.</p>
          </header>

          <main className="bg-white p-4 sm:p-6 rounded-2xl shadow-lg border border-gray-200">
            {/* Global Settings */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8 max-w-2xl mx-auto">
                <div>
                    <label htmlFor="producerSplit" className="block text-md font-medium text-gray-700 mb-3">Відсоток продюсера (%)</label>
                    <input
                        type="number"
                        id="producerSplit"
                        value={producerSplit}
                        onChange={(e) => setProducerSplit(Math.max(0, Math.min(100, Number(e.target.value))))}
                        className="focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-lg shadow-sm"
                        placeholder="50"
                        min="0"
                        max="100"
                    />
                </div>
                <ToggleButtonGroup
                  label="Валюта"
                  options={[
                    { value: 'USD', label: 'USD' },
                    { value: 'EUR', label: 'EUR' },
                    { value: 'UAH', label: 'UAH' },
                  ]}
                  selectedValue={currency}
                  onChange={value => setCurrency(value as Currency)}
                />
            </div>
            
            <Calculator
              scenarios={scenarios}
              producerSplit={producerSplit}
              currency={currency}
              onAddScenario={addScenario}
              onRemoveScenario={removeScenario}
              onUpdateScenario={updateScenario}
              onUpdateScenarioExpenses={updateScenarioExpenses}
            />
          </main>

          <footer className="text-center mt-8 text-sm text-gray-500">
            <p>Створено з ❤️ для креативних підприємців.</p>
          </footer>
        </div>
      </div>
      <FloatingCalculator />
    </>
  );
};

export default App;