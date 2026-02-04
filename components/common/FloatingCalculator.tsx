
import React, { useState } from 'react';

const CalculatorButton: React.FC<{ onClick: () => void; className?: string; children: React.ReactNode }> = ({ onClick, className = '', children }) => (
  <button
    onClick={onClick}
    className={`flex items-center justify-center h-14 text-xl font-semibold bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 ${className}`}
  >
    {children}
  </button>
);

const FloatingCalculator: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [displayValue, setDisplayValue] = useState('0');
  const [operator, setOperator] = useState<string | null>(null);
  const [previousValue, setPreviousValue] = useState<number | null>(null);
  const [waitingForOperand, setWaitingForOperand] = useState(true);

  const inputDigit = (digit: string) => {
    if (waitingForOperand) {
      setDisplayValue(digit);
      setWaitingForOperand(false);
    } else {
      setDisplayValue(displayValue === '0' ? digit : displayValue + digit);
    }
  };

  const inputDecimal = () => {
    if (waitingForOperand) {
      setDisplayValue('0.');
      setWaitingForOperand(false);
      return;
    }
    if (!displayValue.includes('.')) {
      setDisplayValue(displayValue + '.');
    }
  };

  const clearDisplay = () => {
    setDisplayValue('0');
    setOperator(null);
    setPreviousValue(null);
    setWaitingForOperand(true);
  };

  const performOperation = (nextOperator: string) => {
    const inputValue = parseFloat(displayValue);

    if (previousValue === null) {
      setPreviousValue(inputValue);
    } else if (operator) {
      const result = calculate(previousValue, inputValue, operator);
      setPreviousValue(result);
      setDisplayValue(String(result));
    }

    setWaitingForOperand(true);
    setOperator(nextOperator);
  };

  const handleEquals = () => {
    const inputValue = parseFloat(displayValue);
    if (operator && previousValue !== null) {
      const result = calculate(previousValue, inputValue, operator);
      setDisplayValue(String(result));
      setPreviousValue(null);
      setOperator(null);
      setWaitingForOperand(true);
    }
  };
  
  const calculate = (prev: number, current: number, op: string): number => {
    switch (op) {
      case '+': return prev + current;
      case '-': return prev - current;
      case '*': return prev * current;
      case '/': return prev / current;
      default: return current;
    }
  };


  return (
    <div className={`fixed top-1/2 right-0 transform -translate-y-1/2 z-50 transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : 'translate-x-[calc(100%-48px)]'}`}>
      <div className="relative w-80 bg-white rounded-l-2xl shadow-2xl border-l border-t border-b border-gray-200 flex">
        {/* Tab */}
        <div
          className="w-12 h-24 bg-indigo-600 rounded-l-2xl flex items-center justify-center cursor-pointer hover:bg-indigo-700"
          onClick={() => setIsOpen(!isOpen)}
          aria-label={isOpen ? "Закрити калькулятор" : "Відкрити калькулятор"}
        >
          <span className="material-symbols-outlined text-white" style={{ fontSize: '28px' }}>
            calculate
          </span>
        </div>
        
        {/* Calculator Body */}
        <div className="flex-1 p-4 py-6">
            <div className="mb-4">
                <h3 className="text-lg font-bold text-gray-800">Калькулятор</h3>
            </div>

            <div className="bg-gray-100 rounded-lg p-2 mb-4 text-right text-3xl font-mono text-gray-900 overflow-x-auto">
                {displayValue}
            </div>

            <div className="grid grid-cols-4 gap-3">
                <CalculatorButton onClick={clearDisplay} className="col-span-2 bg-red-200 text-red-700 hover:bg-red-300">C</CalculatorButton>
                <CalculatorButton onClick={() => performOperation('/')} className="bg-indigo-200 text-indigo-700 hover:bg-indigo-300">÷</CalculatorButton>
                <CalculatorButton onClick={() => performOperation('*')} className="bg-indigo-200 text-indigo-700 hover:bg-indigo-300">×</CalculatorButton>

                <CalculatorButton onClick={() => inputDigit('7')}>7</CalculatorButton>
                <CalculatorButton onClick={() => inputDigit('8')}>8</CalculatorButton>
                <CalculatorButton onClick={() => inputDigit('9')}>9</CalculatorButton>
                <CalculatorButton onClick={() => performOperation('-')} className="bg-indigo-200 text-indigo-700 hover:bg-indigo-300">-</CalculatorButton>

                <CalculatorButton onClick={() => inputDigit('4')}>4</CalculatorButton>
                <CalculatorButton onClick={() => inputDigit('5')}>5</CalculatorButton>
                <CalculatorButton onClick={() => inputDigit('6')}>6</CalculatorButton>
                <CalculatorButton onClick={() => performOperation('+')} className="bg-indigo-200 text-indigo-700 hover:bg-indigo-300">+</CalculatorButton>
                
                <CalculatorButton onClick={() => inputDigit('1')}>1</CalculatorButton>
                <CalculatorButton onClick={() => inputDigit('2')}>2</CalculatorButton>
                <CalculatorButton onClick={() => inputDigit('3')}>3</CalculatorButton>
                <CalculatorButton onClick={handleEquals} className="row-span-2 bg-indigo-600 text-white hover:bg-indigo-700">=</CalculatorButton>

                <CalculatorButton onClick={() => inputDigit('0')} className="col-span-2">0</CalculatorButton>
                <CalculatorButton onClick={inputDecimal}>.</CalculatorButton>
            </div>
        </div>
      </div>
    </div>
  );
};

export default FloatingCalculator;