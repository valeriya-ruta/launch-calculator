
import React from 'react';
import type { LaunchConfig } from '../types';

interface Step2Props {
  config: LaunchConfig;
  onBack: () => void;
  onGenerate: () => void;
}

const SummaryItem: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="flex justify-between items-center py-3 border-b border-gray-200">
    <dt className="text-gray-600">{label}</dt>
    <dd className="font-semibold text-gray-900">{value}</dd>
  </div>
);

const Step2: React.FC<Step2Props> = ({ config, onBack, onGenerate }) => {
  const getProductTypeName = (type: string) => {
    return type === 'mini-course' ? 'Міні-курс' : 'Великий курс';
  };
  
  const getBooleanName = (value: boolean) => (value ? 'Так' : 'Ні');

  return (
    <div className="space-y-6 animate-fade-in">
      <h2 className="text-xl font-semibold text-center text-gray-800">Крок 2: Перевірка</h2>
      <div className="border border-gray-200 bg-gray-50/50 rounded-lg p-6">
        <h3 className="font-bold text-lg mb-4">Ваші налаштування:</h3>
        <dl>
          <SummaryItem label="Тип продукту" value={getProductTypeName(config.productType)} />
          <SummaryItem label="Список очікування" value={getBooleanName(config.hasWaitlist)} />
          <SummaryItem label="Вебінар/Челендж" value={getBooleanName(config.usesWebinar)} />
          <SummaryItem label="Кількість тарифів" value={String(config.productTiers)} />
          <SummaryItem label="Валюта" value={config.currency} />
        </dl>
      </div>
      <div className="flex flex-col sm:flex-row gap-4 pt-4">
        <button
          onClick={onBack}
          className="w-full bg-white text-gray-700 font-bold py-3 px-4 rounded-lg border border-gray-300 hover:bg-gray-100 transition duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          ← Назад
        </button>
        <button
          onClick={onGenerate}
          className="w-full bg-indigo-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-indigo-700 transition duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          Згенерувати Таблицю
        </button>
      </div>
    </div>
  );
};

export default Step2;
