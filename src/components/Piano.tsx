import { useState, useEffect } from 'react';

interface PianoProps {
  activeNotes: Set<number>;
  onNotePress: (note: number) => void;
  onNoteRelease: (note: number) => void;
  showLabels?: boolean;
}

const Piano = ({ activeNotes, onNotePress, onNoteRelease, showLabels = true }: PianoProps) => {
  const [pressedKeys, setPressedKeys] = useState<Set<string>>(new Set());

  const whiteKeys = [
    { note: 36, label: '1', key: '1', name: 'C2' },
    { note: 38, label: '2', key: '2', name: 'D2' },
    { note: 40, label: '3', key: '3', name: 'E2' },
    { note: 41, label: '4', key: '4', name: 'F2' },
    { note: 43, label: '5', key: '5', name: 'G2' },
    { note: 45, label: '6', key: '6', name: 'A2' },
    { note: 47, label: '7', key: '7', name: 'B2' },
    { note: 48, label: '8', key: '8', name: 'C3' },
    { note: 50, label: '9', key: '9', name: 'D3' },
    { note: 52, label: '0', key: '0', name: 'E3' },
    { note: 53, label: 'q', key: 'q', name: 'F3' },
    { note: 55, label: 'w', key: 'w', name: 'G3' },
    { note: 57, label: 'e', key: 'e', name: 'A3' },
    { note: 59, label: 'r', key: 'r', name: 'B3' },
    { note: 60, label: 't', key: 't', name: 'C4' },
    { note: 62, label: 'y', key: 'y', name: 'D4' },
    { note: 64, label: 'u', key: 'u', name: 'E4' },
    { note: 65, label: 'i', key: 'i', name: 'F4' },
    { note: 67, label: 'o', key: 'o', name: 'G4' },
    { note: 69, label: 'p', key: 'p', name: 'A4' },
    { note: 71, label: 'a', key: 'a', name: 'B4' },
    { note: 72, label: 's', key: 's', name: 'C5' },
    { note: 74, label: 'd', key: 'd', name: 'D5' },
    { note: 76, label: 'f', key: 'f', name: 'E5' },
    { note: 77, label: 'g', key: 'g', name: 'F5' },
    { note: 79, label: 'h', key: 'h', name: 'G5' },
    { note: 81, label: 'j', key: 'j', name: 'A5' },
    { note: 83, label: 'k', key: 'k', name: 'B5' },
    { note: 84, label: 'l', key: 'l', name: 'C6' },
    { note: 86, label: 'z', key: 'z', name: 'D6' },
    { note: 88, label: 'x', key: 'x', name: 'E6' },
    { note: 89, label: 'c', key: 'c', name: 'F6' },
    { note: 91, label: 'v', key: 'v', name: 'G6' },
    { note: 93, label: 'b', key: 'b', name: 'A6' },
    { note: 95, label: 'n', key: 'n', name: 'B6' },
    { note: 96, label: 'm', key: 'm', name: 'C7' },
  ];

  const blackKeys = [
    { note: 37, label: '!', key: '!', name: 'C#2', position: 0 },
    { note: 39, label: '@', key: '@', name: 'D#2', position: 1 },
    { note: 42, label: '$', key: '$', name: 'F#2', position: 3 },
    { note: 44, label: '%', key: '%', name: 'G#2', position: 4 },
    { note: 46, label: '^', key: '^', name: 'A#2', position: 5 },
    { note: 49, label: '*', key: '*', name: 'C#3', position: 7 },
    { note: 51, label: '(', key: '(', name: 'D#3', position: 8 },
    { note: 54, label: 'Q', key: 'Q', name: 'F#3', position: 10 },
    { note: 56, label: 'W', key: 'W', name: 'G#3', position: 11 },
    { note: 58, label: 'E', key: 'E', name: 'A#3', position: 12 },
    { note: 61, label: 'T', key: 'T', name: 'C#4', position: 14 },
    { note: 63, label: 'Y', key: 'Y', name: 'D#4', position: 15 },
    { note: 66, label: 'I', key: 'I', name: 'F#4', position: 17 },
    { note: 68, label: 'O', key: 'O', name: 'G#4', position: 18 },
    { note: 70, label: 'P', key: 'P', name: 'A#4', position: 19 },
    { note: 73, label: 'S', key: 'S', name: 'C#5', position: 21 },
    { note: 75, label: 'D', key: 'D', name: 'D#5', position: 22 },
    { note: 78, label: 'G', key: 'G', name: 'F#5', position: 24 },
    { note: 80, label: 'H', key: 'H', name: 'G#5', position: 25 },
    { note: 82, label: 'J', key: 'J', name: 'A#5', position: 26 },
    { note: 85, label: 'L', key: 'L', name: 'C#6', position: 28 },
    { note: 87, label: 'Z', key: 'Z', name: 'D#6', position: 29 },
    { note: 90, label: 'C', key: 'C', name: 'F#6', position: 31 },
    { note: 92, label: 'V', key: 'V', name: 'G#6', position: 32 },
    { note: 94, label: 'B', key: 'B', name: 'A#6', position: 33 },
  ];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;

      const key = e.key;
      if (pressedKeys.has(key)) return;

      const whiteKey = whiteKeys.find(k => k.key === key);
      const blackKey = blackKeys.find(k => k.key === key);

      if (whiteKey) {
        onNotePress(whiteKey.note);
        setPressedKeys(prev => new Set(prev).add(key));
      } else if (blackKey) {
        onNotePress(blackKey.note);
        setPressedKeys(prev => new Set(prev).add(key));
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const key = e.key;

      const whiteKey = whiteKeys.find(k => k.key === key);
      const blackKey = blackKeys.find(k => k.key === key);

      if (whiteKey) {
        onNoteRelease(whiteKey.note);
        setPressedKeys(prev => {
          const newSet = new Set(prev);
          newSet.delete(key);
          return newSet;
        });
      } else if (blackKey) {
        onNoteRelease(blackKey.note);
        setPressedKeys(prev => {
          const newSet = new Set(prev);
          newSet.delete(key);
          return newSet;
        });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [pressedKeys]);

  const getNoteColor = (note: number) => {
    const octave = Math.floor(note / 12);
    const noteInOctave = note % 12;

    const colors = [
      'bg-blue-300', 'bg-blue-400', 'bg-green-300', 'bg-green-400',
      'bg-yellow-300', 'bg-yellow-400', 'bg-orange-300', 'bg-orange-400',
      'bg-red-300', 'bg-red-400', 'bg-pink-300', 'bg-pink-400'
    ];

    return colors[noteInOctave];
  };

  return (
    <div className="relative w-full h-48 bg-gradient-to-b from-gray-900 to-gray-800 rounded-lg shadow-2xl overflow-hidden">
      <div className=" relative h-full flex items-end px-2">
        {whiteKeys.map((key, index) => (
          <button
            key={key.note}
            onMouseDown={() => onNotePress(key.note)}
            onMouseUp={() => onNoteRelease(key.note)}
            onMouseLeave={() => activeNotes.has(key.note) && onNoteRelease(key.note)}
            className={`relative flex-1 h-full border-2 border-gray-800 rounded-b-lg transition-all duration-75 ${
              activeNotes.has(key.note)
                ? `${getNoteColor(key.note)} shadow-lg transform scale-95`
                : 'bg-white hover:bg-gray-50'
            }`}
          >
            <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 flex flex-col items-center gap-1">
              {showLabels && (
                <>
                  <span className="text-xs font-bold text-gray-600">{key.label}</span>
                  <span className="text-[10px] text-gray-400">{key.name}</span>
                </>
              )}
            </div>
          </button>
        ))}

        {blackKeys.map((key) => (
          <button
            key={key.note}
            onMouseDown={() => onNotePress(key.note)}
            onMouseUp={() => onNoteRelease(key.note)}
            onMouseLeave={() => activeNotes.has(key.note) && onNoteRelease(key.note)}
            style={{
              left: `${(key.position / whiteKeys.length) * 100 + (100 / whiteKeys.length / 2)}%`,
              width: `${100 / whiteKeys.length * 0.6}%`,
            }}
            className={`absolute top-0 h-[60%] rounded-b-lg border-2 border-gray-900 transition-all duration-75 z-10 ${
              activeNotes.has(key.note)
                ? `${getNoteColor(key.note)} shadow-lg`
                : 'bg-gray-900 hover:bg-gray-700'
            }`}
          >
            {showLabels && (
              <div className="absolute top-2 left-1/2 transform -translate-x-1/2">
                <span className="text-[10px] font-bold text-white">{key.label}</span>
              </div>
            )}
          </button>
        ))}
      </div>
    </div>
  );
};

export default Piano;
