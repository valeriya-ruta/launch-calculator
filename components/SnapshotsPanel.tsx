import React, { useState } from 'react';
import type { Snapshot } from '../types';

interface SnapshotsPanelProps {
  snapshots: Snapshot[];
  onTakeSnapshot: () => void;
  onRestoreSnapshot: (id: string) => void;
  onDeleteSnapshot: (id: string) => void;
  onUpdateSnapshotName: (id: string, newName: string) => void;
}

const SnapshotsPanel: React.FC<SnapshotsPanelProps> = ({
  snapshots,
  onTakeSnapshot,
  onRestoreSnapshot,
  onDeleteSnapshot,
  onUpdateSnapshotName,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [confirmingDeleteId, setConfirmingDeleteId] = useState<string | null>(null);

  const handleDeleteConfirm = () => {
    if (confirmingDeleteId) {
      onDeleteSnapshot(confirmingDeleteId);
      setConfirmingDeleteId(null);
    }
  };

  const handleDeleteCancel = () => {
    setConfirmingDeleteId(null);
  };

  return (
    <>
      <div className={`fixed top-1/2 left-0 transform -translate-y-1/2 z-40 transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-[calc(100%-48px)]'}`}>
        <div className="relative w-80 bg-white rounded-r-2xl shadow-2xl border-r border-t border-b border-gray-200 flex flex-row-reverse">
          {/* Tab */}
          <div
            className="w-12 h-24 bg-indigo-600 rounded-r-2xl flex items-center justify-center cursor-pointer hover:bg-indigo-700"
            onClick={() => setIsOpen(!isOpen)}
            aria-label={isOpen ? "Закрити знімки" : "Відкрити знімки"}
          >
            <span className="material-symbols-outlined text-white" style={{ fontSize: '28px' }}>
              save
            </span>
          </div>

          {/* Panel Body */}
          <div className="flex-1 p-4 py-6 flex flex-col h-[60vh]">
              <h3 className="text-lg font-bold text-gray-800 mb-4 px-2">Знімки Сценаріїв</h3>
              <div className="px-2 mb-4">
                  <button
                      onClick={onTakeSnapshot}
                      className="w-full bg-indigo-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-indigo-700 transition duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 flex items-center justify-center gap-2"
                  >
                      <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>add_a_photo</span>
                      Зберегти
                  </button>
              </div>
              <div className="flex-1 overflow-y-auto space-y-2 pr-2">
                  {snapshots.length === 0 ? (
                      <p className="text-center text-sm text-gray-500 mt-8 px-2">У вас ще немає знімків. Натисніть кнопку, щоб зберегти поточні сценарії.</p>
                  ) : (
                      [...snapshots].reverse().map(snapshot => (
                          <div
                            key={snapshot.id}
                            className="flex items-center gap-2"
                          >
                            <div
                                onClick={() => { onRestoreSnapshot(snapshot.id); setIsOpen(false); }}
                                className="flex-grow bg-gray-50 p-3 rounded-lg border border-gray-200 hover:bg-indigo-50 hover:border-indigo-200 cursor-pointer transition-colors"
                            >
                                <input
                                    type="text"
                                    value={snapshot.name}
                                    onClick={(e) => e.stopPropagation()} // Prevent restore when clicking input
                                    onChange={(e) => onUpdateSnapshotName(snapshot.id, e.target.value)}
                                    className="font-semibold text-gray-800 bg-transparent focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 rounded-md p-1 -m-1 text-sm max-w-full"
                                    aria-label="Назва знімку"
                                    size={Math.max(5, snapshot.name.length)}
                                />
                            </div>
                            <button
                                onClick={(e) => {
                                e.stopPropagation(); // Prevent any parent click events
                                setConfirmingDeleteId(snapshot.id);
                                }}
                                className="flex-shrink-0 text-gray-400 hover:text-red-600 transition-colors p-1 rounded-full focus:outline-none focus:ring-2 focus:ring-red-500"
                                aria-label="Видалити знімок"
                            >
                                <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>close</span>
                            </button>
                          </div>
                      ))
                  )}
              </div>
          </div>
        </div>
      </div>
      {/* Confirmation Modal */}
      {confirmingDeleteId && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 animate-fade-in">
          <div className="bg-white p-6 rounded-lg shadow-xl text-center w-72">
            <h4 className="font-bold text-lg mb-4 text-gray-800">Точно видалити?</h4>
            <div className="flex gap-4 justify-center">
              <button 
                onClick={handleDeleteConfirm} 
                className="w-full bg-red-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-red-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
              >
                Точно!
              </button>
              <button 
                onClick={handleDeleteCancel} 
                className="w-full bg-gray-200 text-gray-800 font-bold py-2 px-4 rounded-lg hover:bg-gray-300 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400"
              >
                Ні
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default SnapshotsPanel;
