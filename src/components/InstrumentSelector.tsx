import React from 'react';
import { Music } from 'lucide-react';

export interface Instrument {
  id: string;
  name: string;
  nameEn: string;
  category: string;
}

interface InstrumentSelectorProps {
  selectedInstrument: string;
  onInstrumentChange: (instrument: string) => void;
  disabled?: boolean;
}

export const instruments: Instrument[] = [
  { id: 'piano', name: '钢琴', nameEn: 'piano', category: 'piano' },
  { id: 'guitar-acoustic', name: '原声吉他', nameEn: 'acoustic guitar', category: 'string' },
  { id: 'guitar-electric', name: '电吉他', nameEn: 'electric guitar', category: 'string' },
  { id: 'guitar-nylon', name: '尼龙弦吉他', nameEn: 'nylon guitar', category: 'string' },
  { id: 'violin', name: '小提琴', nameEn: 'violin', category: 'string' },
  { id: 'cello', name: '大提琴', nameEn: 'cello', category: 'string' },
  { id: 'contrabass', name: '低音大提琴', nameEn: 'contrabass', category: 'string' },
  { id: 'harp', name: '竖琴', nameEn: 'harp', category: 'string' },
  { id: 'flute', name: '长笛', nameEn: 'flute', category: 'wind' },
  { id: 'clarinet', name: '单簧管', nameEn: 'clarinet', category: 'wind' },
  { id: 'saxophone', name: '萨克斯', nameEn: 'saxophone', category: 'wind' },
  { id: 'trumpet', name: '小号', nameEn: 'trumpet', category: 'wind' },
  { id: 'trombone', name: '长号', nameEn: 'trombone', category: 'wind' },
  { id: 'french-horn', name: '法国号', nameEn: 'french horn', category: 'wind' },
  { id: 'tuba', name: '大号', nameEn: 'tuba', category: 'wind' },
  { id: 'bassoon', name: '巴松管', nameEn: 'bassoon', category: 'wind' },
  { id: 'bass-electric', name: '电贝司', nameEn: 'electric bass', category: 'string' },
  { id: 'organ', name: '管风琴', nameEn: 'organ', category: 'keyboard' },
  { id: 'harmonium', name: '簧风琴', nameEn: 'harmonium', category: 'keyboard' },
  { id: 'xylophone', name: '木琴', nameEn: 'xylophone', category: 'percussion' },
];

export const InstrumentSelector: React.FC<InstrumentSelectorProps> = ({ selectedInstrument, onInstrumentChange, disabled = false }) => {
  return (
    <div className="bg-gray-800 rounded-lg p-6 max-h-[600px] overflow-y-auto">
      <div className="flex items-center gap-3 mb-6">
        <Music className="w-6 h-6 text-blue-400" />
        <h2 className="text-xl font-bold text-white">乐器</h2>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2">
        {instruments.map((instrument) => (
          <button
            key={instrument.id}
            onClick={() => !disabled && onInstrumentChange(instrument.id)}
            disabled={disabled}
            className={`p-3 rounded-lg border-2 transition-all duration-200 text-left ${selectedInstrument === instrument.id
                ? 'bg-blue-600 border-blue-400 text-white shadow-lg shadow-blue-500/50'
                : 'bg-gray-700 border-gray-600 text-gray-300 hover:bg-gray-650 hover:border-gray-500'
              } ${disabled ? 'opacity-60 cursor-not-allowed' : ''}`}
          >
            <div className="font-medium text-xs mb-1">{instrument.name}</div>
            <div className="text-[10px] opacity-70">{instrument.nameEn}</div>
            {instrument.id === 'piano' && (
              <span className="inline-block mt-1 px-1.5 py-0.5 bg-red-500 text-white text-[9px] rounded">
                MP3
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
};

export default InstrumentSelector;
