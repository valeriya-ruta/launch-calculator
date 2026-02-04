
import React from 'react';
import type { LaunchConfig, ProductType, Currency } from '../types';
import ToggleButtonGroup from './common/ToggleButtonGroup';

interface Step1Props {
  config: LaunchConfig;
  setConfig: React.Dispatch<React.SetStateAction<LaunchConfig>>;
  onContinue: () => void;
}

const Step1: React.FC<Step1Props> = ({ config, setConfig, onContinue }) => {
  return (
    <div className="space-y-8 animate-fade-in">
      <h2 className="text-xl font-semibold text-center text-gray-800">Крок 1: Налаштування</h2>
      
      <ToggleButtonGroup
        label="Що ви запускаєте?"
        options={[
          { value: 'mini-course', label: 'Міні-курс' },
          { value: 'big-course', label: 'Великий курс' },
        ]}
        selectedValue={config.productType}
        onChange={value => setConfig(c => ({ ...c, productType: value as ProductType }))}
      />

      <ToggleButtonGroup
        label="Чи є у вас попередні заявки або список очікування?"
        options={[
          { value: true, label: 'Так' },
          { value: false, label: 'Ні' },
        ]}
        selectedValue={config.hasWaitlist}
        onChange={value => setConfig(c => ({ ...c, hasWaitlist: value as boolean }))}
      />

      <ToggleButtonGroup
        label="Ви використовуєте вебінар або челендж?"
        options={[
          { value: true, label: 'Так' },
          { value: false, label: 'Ні' },
        ]}
        selectedValue={config.usesWebinar}
        onChange={value => setConfig(c => ({ ...c, usesWebinar: value as boolean }))}
      />

      <ToggleButtonGroup
        label="Скільки тарифів у продукту?"
        options={[
          { value: 1, label: '1' },
          { value: 2, label: '2' },
          { value: 3, label: '3' },
        ]}
        selectedValue={config.productTiers}
        onChange={value => setConfig(c => ({ ...c, productTiers: value as 1 | 2 | 3 }))}
      />
      
      <ToggleButtonGroup
        label="Валюта"
        options={[
          { value: 'USD', label: 'USD' },
          { value: 'EUR', label: 'EUR' },
          { value: 'UAH', label: 'UAH' },
        ]}
        selectedValue={config.currency}
        onChange={value => setConfig(c => ({ ...c, currency: value as Currency }))}
      />

      <div className="pt-6">
        <button
          onClick={onContinue}
          className="w-full bg-indigo-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-indigo-700 transition duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          Продовжити →
        </button>
      </div>
    </div>
  );
};

export default Step1;
