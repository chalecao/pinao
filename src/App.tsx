import { useState, useLayoutEffect } from 'react';
import Piano from './components/Piano';
import InstrumentSelector, { instruments } from './components/InstrumentSelector';
import MidiPlayer from './components/MidiPlayer';
import NoteRain from './components/NoteRain';
import AudioVisualizer from './components/AudioVisualizer';
import TabNavigation from './components/TabNavigation';
import { useToneEngine } from './hooks/useToneEngine';
import { useMidiPlayer } from './hooks/useMidiPlayer';
import { Music2, Piano as PianoIcon, Loader2, XCircle } from 'lucide-react';

function App() {
  const [activeNotes, setActiveNotes] = useState<Set<number>>(new Set());
  const [selectedInstrument, setSelectedInstrument] = useState('piano');
  const [activeTab, setActiveTab] = useState('display');
  const [playbackMode, setPlaybackMode] = useState<'loop' | 'single' | 'random'>('loop');
  const [instrumentMode, setInstrumentMode] = useState<'selected' | 'midi'>('selected');
  const [showLabels, setShowLabels] = useState(true);
  const [currentNote, setCurrentNote] = useState('C#3');

  // 处理乐器选择并停止所有音符
  const handleInstrumentChange = (instrumentId: string) => {
    // 停止所有正在播放的音符
    stopAllNotes && stopAllNotes();
    setSelectedInstrument(instrumentId);
  };

  const { isReady, isInitialized, initializeTone, playNote, stopNote, stopAllNotes, isLoading, loadError } = useToneEngine(selectedInstrument);

  // Handle initialization on first user interaction
  const handleInitialize = async () => {
    console.log('handleInitialize', isInitialized);
    if (!isInitialized) {
      await initializeTone();
    }
  };

  // 页面初始化时自动调用handleInitialize
  useLayoutEffect(() => {
    document.addEventListener('click', handleInitialize);
    return () => {
      document.removeEventListener('click', handleInitialize);
    };
  }, [isInitialized]); // 空依赖数组确保只在组件挂载时运行一次

  // Wrap note playing functions to ensure initialization first
  const handleNotePlay = async (note: number, velocity: number = 1) => {
    // Ensure audio is initialized before playing
    if (!isInitialized) {
      await initializeTone();
      // Small delay to ensure initialization completes
      setTimeout(() => {
        playNote(note, velocity);
      }, 100);
    } else {
      playNote(note, velocity);
    }

    setActiveNotes((prev) => {
      const newSet = new Set(prev);
      newSet.add(note);
      return newSet;
    });

    const noteNames = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
    const octave = Math.floor(note / 12) - 1;
    const noteIndex = note % 12;
    setCurrentNote(`${noteNames[noteIndex]}${octave}`);
  };

  const handleNoteStop = (note: number) => {
    stopNote(note);
    setActiveNotes((prev) => {
      const newSet = new Set(prev);
      newSet.delete(note);
      return newSet;
    });
  };

  const {
    loadMidi,
    togglePlayPause,
    stop,
    isPlaying,
    currentTime,
    duration,
  } = useMidiPlayer(handleNotePlay, handleNoteStop);

  const renderTabContent = () => {
    switch (activeTab) {
      case 'display':
        return (
          <div className="space-y-6">
            <div className="bg-gray-800 rounded-lg p-6">
              <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full" />
                琴键标识
              </h2>
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setShowLabels(true)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${showLabels
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                      }`}
                  >
                    <div className={`w-3 h-3 rounded-full ${showLabels ? 'bg-blue-300' : 'bg-gray-500'}`} />
                    <span>显示按键提示</span>
                  </button>
                  <button
                    onClick={() => setShowLabels(false)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${!showLabels
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                      }`}
                  >
                    <div className={`w-3 h-3 rounded-full ${!showLabels ? 'bg-blue-300' : 'bg-gray-500'}`} />
                    <span>显示音名</span>
                  </button>
                  <button
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${showLabels
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                      }`}
                  >
                    <div className={`w-3 h-3 rounded-full ${showLabels ? 'bg-blue-300' : 'bg-gray-500'}`} />
                    <span>显示唱名(C大调)</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        );

      case 'sound':
        return <InstrumentSelector selectedInstrument={selectedInstrument} onInstrumentChange={handleInstrumentChange} disabled={isLoading} />;

      case 'keyboard':
        return (
          <div className="bg-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full" />
              键位设置
            </h2>
            <div className="space-y-4">
              <div className="flex gap-4">
                <button className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium">
                  Standard / AutoPiano / VirtualPiano
                </button>
                <button className="px-6 py-3 bg-gray-700 text-gray-300 rounded-lg hover:bg-gray-600">
                  FreePiano / EveryonePiano
                </button>
                <button className="px-6 py-3 bg-gray-700 text-gray-300 rounded-lg hover:bg-gray-600">
                  Flash Piano
                </button>
              </div>
              <div className="bg-gray-700 rounded-lg p-6">
                <p className="text-gray-300 text-sm leading-relaxed">
                  AutoPiano标准键位，兼容VirtualPiano键位，是自由钢琴键盘使用的默认键位，音高按键盘排序逐级上升。
                </p>
              </div>
              <div>
                <h3 className="text-white font-medium mb-3 flex items-center gap-2">
                  <div className="w-2 h-2 bg-orange-500 rounded-full" />
                  键盘
                </h3>
                <div className="flex gap-4">
                  <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg">
                    <div className="w-3 h-3 rounded-full bg-blue-300" />
                    <span>显示键盘字符</span>
                  </button>
                  <button className="flex items-center gap-2 px-4 py-2 bg-gray-700 text-gray-300 rounded-lg hover:bg-gray-600">
                    <div className="w-3 h-3 rounded-full bg-gray-500" />
                    <span>显示音名 (C4,D5)</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        );

      case 'visualize':
        return <AudioVisualizer isPlaying={isPlaying} />;

      default:
        return (
          <div className="bg-gray-800 rounded-lg p-12 text-center">
            <Music2 className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400 text-lg">此功能正在开发中</p>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen relative z-10">
      <div className="mx-auto px-4 py-6 space-y-6">
        <header className="text-center mb-8">
          <h1 className="text-5xl font-bold text-white mb-2 flex justify-center items-center">
            <PianoIcon className="w-10 h-10" /> &nbsp;
            MID自由钢琴
          </h1>
          <div className="flex items-center justify-center gap-4 text-gray-400 mt-4">
            <div className="flex items-center gap-2 px-4 py-2 bg-gray-800 rounded-lg">
              <Music2 className="w-4 h-4 text-blue-400" />
              <span className="text-white font-medium">{currentNote}</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-gray-800 rounded-lg">
              <span className="text-white">{instruments.find(ins => ins.id === selectedInstrument)?.name || '钢琴'}</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-gray-800 rounded-lg">
              <span className="text-white">Standard</span>
            </div>
            {(isLoading || loadError) && (
              <div className={`flex items-center gap-2 px-4 py-2 rounded-lg ${loadError ? 'bg-red-900' : 'bg-yellow-900'}`}>
                {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                {loadError && <XCircle className="w-4 h-4 text-red-400" />}
                <span className={`text-sm ${loadError ? 'text-red-200' : 'text-yellow-200'}`}>
                  {loadError || '加载音色中...'}
                </span>
              </div>
            )}
            {/* {!isInitialized && (
              <button
                onClick={handleInitialize}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
              >
                <Play className="w-4 h-4" />
                <span>点击初始化音频</span>
              </button>
            )} */}
          </div>
        </header>

        <div className="relative">
          <NoteRain activeNotes={activeNotes} />
          <Piano
            activeNotes={activeNotes}
            onNotePress={handleNotePlay}
            onNoteRelease={handleNoteStop}
            showLabels={showLabels}
            disabled={!isInitialized || isLoading}
          />
        </div>

        <TabNavigation activeTab={activeTab} onTabChange={setActiveTab} />

        <div className="mt-6">
          {renderTabContent()}
        </div>
        <div className="mt-6">
          <MidiPlayer
            onMidiLoad={loadMidi}
            isPlaying={isPlaying}
            onPlayPause={togglePlayPause}
            onStop={stop}
            currentTime={currentTime}
            duration={duration}
            playbackMode={playbackMode}
            onPlaybackModeChange={setPlaybackMode}
            instrumentMode={instrumentMode}
            onInstrumentModeChange={setInstrumentMode}
            disabled={!isInitialized || isLoading}
          />
        </div>
        <footer className="text-center pt-8 pb-4">
          <div className="flex items-center justify-center gap-6 text-gray-500">
            <a href="#" className="hover:text-blue-400 transition-colors">
              <span className="text-2xl">🌐</span>
            </a>
            <a href="#" className="hover:text-blue-400 transition-colors">
              <span className="text-2xl">🔔</span>
            </a>
            <a href="#" className="hover:text-blue-400 transition-colors">
              <span className="text-2xl">⭐</span>
            </a>
            <a href="#" className="hover:text-blue-400 transition-colors">
              <span className="text-2xl">💬</span>
            </a>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default App;
