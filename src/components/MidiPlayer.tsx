import { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipBack, SkipForward, Upload, Search } from 'lucide-react';
import { Midi } from '@tonejs/midi';

interface MidiPlayerProps {
  onMidiLoad: (midi: Midi) => void;
  isPlaying: boolean;
  onPlayPause: () => void;
  onStop: () => void;
  currentTime: number;
  duration: number;
  playbackMode: 'loop' | 'single' | 'random';
  onPlaybackModeChange: (mode: 'loop' | 'single' | 'random') => void;
  instrumentMode: 'selected' | 'midi';
  onInstrumentModeChange: (mode: 'selected' | 'midi') => void;
}

interface SongItem {
  name: string;
  plays: number;
}

// 生成0.mid到110.mid的歌曲列表，plays值为随机数
const generateSampleSongs = (): SongItem[] => {
  const songs: SongItem[] = [];
  for (let i = 0; i <= 110; i++) {
    songs.push({
      name: `${i}.mid`,
      plays: Math.floor(Math.random() * 10) // 随机生成0-9的播放次数
    });
  }
  return songs;
};

const sampleSongs: SongItem[] = generateSampleSongs();

const MidiPlayer = ({
  onMidiLoad,
  isPlaying,
  onPlayPause,
  onStop,
  currentTime,
  duration,
  playbackMode,
  onPlaybackModeChange,
  instrumentMode,
  onInstrumentModeChange,
}: MidiPlayerProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [rotation, setRotation] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSong, setSelectedSong] = useState<string>('7.mid');
  const [currentlyPlaying, setCurrentlyPlaying] = useState<string>(''); // 当前播放的文件名

  useEffect(() => {
    let interval: number | undefined;
    if (isPlaying) {
      interval = window.setInterval(() => {
        setRotation((prev) => (prev + 2) % 360);
      }, 50);
    }
    // 清理函数会在组件卸载或依赖项变化时执行
    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [isPlaying]);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setCurrentlyPlaying(file.name); // 设置当前播放的文件名
      const arrayBuffer = await file.arrayBuffer();
      const midi = new Midi(arrayBuffer);
      onMidiLoad(midi);
    } catch (error) {
      console.error('Error loading MIDI file:', error);
    }
  };

  // 从./mid/路径加载示例MIDI文件
  const loadSampleSong = async (songName: string) => {
    try {
      setSelectedSong(songName);
      setCurrentlyPlaying(songName); // 设置当前播放的文件名
      const response = await fetch(`./mid/${songName}`);
      if (!response.ok) {
        throw new Error(`Failed to load ${songName}`);
      }
      const arrayBuffer = await response.arrayBuffer();
      const midi = new Midi(arrayBuffer);
      onMidiLoad(midi);
    } catch (error) {
      console.error(`Error loading sample song ${songName}:`, error);
    }
  };

  // 双击播放示例条目
  const handleDoubleClick = async (songName: string) => {
    await loadSampleSong(songName);
    onPlayPause(); // 自动播放
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  const filteredSongs = sampleSongs.filter((song) =>
    song.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="bg-gray-800 rounded-lg p-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-6">
          <div className="relative">
            <input
              type="text"
              placeholder="搜索演奏示例"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-gray-700 text-white px-4 py-3 rounded-lg pl-10 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-white">
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
              <span className="font-medium">演奏示例</span>
            </div>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
            >
              <Upload className="w-4 h-4" />
              打开本地MIDI文件
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".mid,.midi"
              onChange={handleFileUpload}
              className="hidden"
            />
          </div>

          <div className="bg-gray-700 rounded-lg p-4 max-h-[600px] overflow-y-auto">
            {filteredSongs.map((song, index) => (
              <button
                key={index}
                onClick={() => loadSampleSong(song.name)}
                onDoubleClick={() => handleDoubleClick(song.name)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-lg mb-2 transition-colors ${selectedSong === song.name ? 'bg-blue-600 text-white' : 'hover:bg-gray-600 text-gray-300'}`}
                title="单击选择，双击播放"
              >
                <span>{song.name}</span>
                <div className="flex items-center gap-2">
                  {currentlyPlaying === song.name && (
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse mr-1" />
                  )}
                  <span className="text-red-400">🔥</span>
                  <span className="text-sm">{song.plays}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="text-center flex justify-center items-center">
            <div className="inline-block mb-4">
              <span className="text-2xl font-bold text-white">MIDI</span>
              <span className="ml-2 text-red-400">🔥</span>
            </div>
            {/* 显示当前播放的文件名 */}
            <div className="mt-2 mb-4 flex justify-center items-center">
              <span className="text-gray-400 text-sm">当前播放:</span>
              <span className="ml-2 text-gray-400 font-medium truncate max-w-xs inline-block">
                {currentlyPlaying || '未播放'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-white mb-4">
            <div className="w-2 h-2 bg-blue-500 rounded-full" />
            <span className="font-medium">MIDI 播放器</span>
          </div>

          <div className="flex items-center justify-center mb-6">
            <div className="relative w-64 h-64">
              {/* 固定的杆 */}
              <div className="absolute top-1/2 left-0 w-32 h-1 bg-gray-500 transform -translate-y-1/2 origin-left z-10" />
              
              {/* 旋转的唱片 */}
              <div
                className="absolute inset-0 rounded-full bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 shadow-2xl"
                style={{ transform: `rotate(${rotation}deg)` }}
              >
                <div className="absolute inset-8 rounded-full bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center text-white font-bold shadow-lg">
                    AutoPiano
                  </div>
                </div>
                {/* 唱片上的标记 */}
                <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-gray-500 rounded-full" />
                <div className="absolute top-1/4 right-1/4 w-2 h-2 bg-gray-500 rounded-full" />
                <div className="absolute bottom-1/4 left-1/4 w-2 h-2 bg-gray-500 rounded-full" />
                <div className="absolute bottom-1/4 right-1/4 w-2 h-2 bg-gray-500 rounded-full" />
                {/* 移除会旋转的杆 */}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-center gap-6 mb-6">
            <button
              onClick={onStop}
              className="p-3 bg-gray-700 hover:bg-gray-600 text-blue-400 rounded-full transition-colors"
            >
              <SkipBack className="w-5 h-5" />
            </button>
            <button
              onClick={onPlayPause}
              className="p-4 bg-red-500 hover:bg-red-600 text-white rounded-full transition-colors shadow-lg"
            >
              {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-0.5" />}
            </button>
            <button className="p-3 bg-gray-700 hover:bg-gray-600 text-blue-400 rounded-full transition-colors">
              <SkipForward className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-2 text-white">
              <div className="w-2 h-2 bg-orange-500 rounded-full" />
              <span className="font-medium">播放设置</span>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-sm text-gray-400 mb-2">乐器</label>
                <div className="flex gap-3">
                  <button
                    onClick={() => onInstrumentModeChange('selected')}
                    className={`flex-1 px-4 py-2 rounded-lg transition-colors ${
                      instrumentMode === 'selected'
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    }`}
                  >
                    <div className="flex items-center justify-center gap-2">
                      <div className={`w-3 h-3 rounded-full ${instrumentMode === 'selected' ? 'bg-blue-300' : 'bg-gray-500'}`} />
                      <span>当前选择的乐器</span>
                    </div>
                  </button>
                  <button
                    onClick={() => onInstrumentModeChange('midi')}
                    className={`flex-1 px-4 py-2 rounded-lg transition-colors ${
                      instrumentMode === 'midi'
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    }`}
                  >
                    <div className="flex items-center justify-center gap-2">
                      <div className={`w-3 h-3 rounded-full ${instrumentMode === 'midi' ? 'bg-blue-300' : 'bg-gray-500'}`} />
                      <span>MIDI文件规定的乐器</span>
                    </div>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm text-gray-400 mb-2">循环模式</label>
                <div className="flex gap-3">
                  <button
                    onClick={() => onPlaybackModeChange('loop')}
                    className={`flex-1 px-4 py-2 rounded-lg transition-colors ${
                      playbackMode === 'loop'
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    }`}
                  >
                    <div className="flex items-center justify-center gap-2">
                      <div className={`w-3 h-3 rounded-full ${playbackMode === 'loop' ? 'bg-blue-300' : 'bg-gray-500'}`} />
                      <span>列表循环</span>
                    </div>
                  </button>
                  <button
                    onClick={() => onPlaybackModeChange('single')}
                    className={`flex-1 px-4 py-2 rounded-lg transition-colors ${
                      playbackMode === 'single'
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    }`}
                  >
                    <div className="flex items-center justify-center gap-2">
                      <div className={`w-3 h-3 rounded-full ${playbackMode === 'single' ? 'bg-blue-300' : 'bg-gray-500'}`} />
                      <span>单曲循环</span>
                    </div>
                  </button>
                  <button
                    onClick={() => onPlaybackModeChange('random')}
                    className={`flex-1 px-4 py-2 rounded-lg transition-colors ${
                      playbackMode === 'random'
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    }`}
                  >
                    <div className="flex items-center justify-center gap-2">
                      <div className={`w-3 h-3 rounded-full ${playbackMode === 'random' ? 'bg-blue-300' : 'bg-gray-500'}`} />
                      <span>随机播放</span>
                    </div>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6">
            <div className="flex justify-between text-sm text-gray-400 mb-2">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>
            <div className="w-full h-2 bg-gray-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-500 to-blue-600 transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MidiPlayer;
