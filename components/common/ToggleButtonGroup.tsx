
import React from 'react';

interface ToggleButtonOption<T> {
  value: T;
  label: string;
}

interface ToggleButtonGroupProps<T> {
  label: string;
  options: ToggleButtonOption<T>[];
  selectedValue: T;
  onChange: (value: T) => void;
}

const ToggleButtonGroup = <T extends string | number | boolean,>(
  { label, options, selectedValue, onChange }: ToggleButtonGroupProps<T>
) => {
  return (
    <div>
      <label className="block text-md font-medium text-gray-700 mb-3">{label}</label>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {options.map(option => (
          <button
            key={String(option.value)}
            type="button"
            onClick={() => onChange(option.value)}
            className={`w-full text-center px-4 py-3 border rounded-lg text-sm font-semibold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 ${
              selectedValue === option.value
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-100'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default ToggleButtonGroup;
