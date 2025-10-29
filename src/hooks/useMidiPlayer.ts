import { useState, useRef, useEffect } from 'react';
import { Midi } from '@tonejs/midi';
import * as Tone from 'tone';

interface MidiNote {
  midi: number;
  time: number;
  duration: number;
  velocity: number;
}

export const useMidiPlayer = (
  onNotePlay: (note: number, velocity: number) => void,
  onNoteStop: (note: number) => void
) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [midi, setMidi] = useState<Midi | null>(null);

  const notesRef = useRef<MidiNote[]>([]);
  const playbackRef = useRef<{
    scheduledEventIds: string[];
    pauseTime: number;
  }>({
    scheduledEventIds: [],
    pauseTime: 0,
  });
  const transportUpdateIntervalRef = useRef<number | null>(null);

  const loadMidi = (midiData: Midi) => {
    setMidi(midiData);
    const notes: MidiNote[] = [];

    midiData.tracks.forEach((track) => {
      track.notes.forEach((note) => {
        notes.push({
          midi: note.midi,
          time: note.time,
          duration: note.duration,
          velocity: note.velocity,
        });
      });
    });

    notes.sort((a, b) => a.time - b.time);
    notesRef.current = notes;

    const lastNote = notes[notes.length - 1];
    if (lastNote) {
      setDuration(lastNote.time + lastNote.duration);
    }

    // 停止当前播放并重置状态
    stop();
  };

  const scheduleNotes = () => {
    const scheduledIds: string[] = [];
    const currentOffset = playbackRef.current.pauseTime;
    
    notesRef.current.forEach((note) => {
      // 只调度尚未播放的音符
      if (note.time >= currentOffset) {
        // 计算相对于当前位置的时间偏移
        const noteOnTime = note.time - currentOffset;
        const noteOffTime = noteOnTime + note.duration;
        
        // 使用秒数作为时间单位，Tone.js可以接受数字格式的秒数
        const noteOnId = Tone.Transport.schedule(() => {
          onNotePlay(note.midi, note.velocity);
        }, noteOnTime);
        
        const noteOffId = Tone.Transport.schedule(() => {
          onNoteStop(note.midi);
        }, noteOffTime);
        
        scheduledIds.push(noteOnId, noteOffId);
      }
    });
    
    playbackRef.current.scheduledEventIds = scheduledIds;
  };

  const clearScheduledEvents = () => {
    playbackRef.current.scheduledEventIds.forEach(id => {
      Tone.Transport.clear(id);
    });
    playbackRef.current.scheduledEventIds = [];
  };

  const play = async () => {
    if (notesRef.current.length === 0) return;
    
    try {
      // 确保音频上下文已启动
      await Tone.start();
      
      setIsPlaying(true);
      
      // 调度所有音符
      scheduleNotes();
      
      // 启动Transport，不需要设置第二个参数，因为我们在scheduleNotes中已经计算了偏移
      Tone.Transport.start();
      
      // 设置更新currentTime的定时器
      transportUpdateIntervalRef.current = window.setInterval(() => {
        // 计算实际播放时间（包括暂停偏移）
        const actualTime = playbackRef.current.pauseTime + Tone.Transport.seconds;
        setCurrentTime(actualTime);
        
        // 检查是否播放完成
        if (actualTime >= duration) {
          stop();
        }
      }, 100);
    } catch (error) {
      console.error('Error starting playback:', error);
      setIsPlaying(false);
    }
  };

  const pause = () => {
    setIsPlaying(false);
    
    // 保存累计播放时间（暂停位置+已播放的秒数）
    playbackRef.current.pauseTime += Tone.Transport.seconds;
    
    // 停止Transport并重置其内部秒数
    Tone.Transport.stop();
    Tone.Transport.seconds = 0;
    
    // 清除已调度的事件
    clearScheduledEvents();
    
    // 清除更新定时器
    if (transportUpdateIntervalRef.current) {
      clearInterval(transportUpdateIntervalRef.current);
      transportUpdateIntervalRef.current = null;
    }
  };

  const stop = () => {
    setIsPlaying(false);
    setCurrentTime(0);
    
    // 停止Transport并重置内部状态
    Tone.Transport.stop();
    Tone.Transport.seconds = 0;
    
    // 重置暂停位置
    playbackRef.current.pauseTime = 0;
    
    // 清除已调度的事件
    clearScheduledEvents();
    
    // 清除更新定时器
    if (transportUpdateIntervalRef.current) {
      clearInterval(transportUpdateIntervalRef.current);
      transportUpdateIntervalRef.current = null;
    }
  };

  const togglePlayPause = () => {
    if (isPlaying) {
      pause();
    } else {
      play();
    }
  };

  useEffect(() => {
    return () => {
      // 组件卸载时清理所有资源
      Tone.Transport.stop();
      clearScheduledEvents();
      if (transportUpdateIntervalRef.current) {
        clearInterval(transportUpdateIntervalRef.current);
      }
    };
  }, []);

  return {
    loadMidi,
    play,
    pause,
    stop,
    togglePlayPause,
    isPlaying,
    currentTime,
    duration,
    midi,
  };
};
