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
    startTime: number;
    pauseTime: number;
    intervalId: number | null;
    scheduledNotes: number[];
  }>({
    startTime: 0,
    pauseTime: 0,
    intervalId: null,
    scheduledNotes: [],
  });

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

    setCurrentTime(0);
    setIsPlaying(false);
  };

  const scheduleNotes = (startTime: number) => {
    const now = Tone.now();
    const currentPlaybackTime = startTime;

    notesRef.current.forEach((note) => {
      if (note.time >= currentPlaybackTime && note.time < currentPlaybackTime + 1) {
        const delay = note.time - currentPlaybackTime;

        const timeoutId = window.setTimeout(() => {
          onNotePlay(note.midi, note.velocity);

          const releaseTimeoutId = window.setTimeout(() => {
            onNoteStop(note.midi);
          }, note.duration * 1000);

          playbackRef.current.scheduledNotes.push(releaseTimeoutId);
        }, delay * 1000);

        playbackRef.current.scheduledNotes.push(timeoutId);
      }
    });
  };

  const play = () => {
    if (notesRef.current.length === 0) return;

    setIsPlaying(true);
    const startTime = playbackRef.current.pauseTime || 0;
    playbackRef.current.startTime = Date.now() - startTime * 1000;

    scheduleNotes(startTime);

    const intervalId = window.setInterval(() => {
      const elapsed = (Date.now() - playbackRef.current.startTime) / 1000;
      setCurrentTime(elapsed);

      scheduleNotes(elapsed);

      if (elapsed >= duration) {
        stop();
      }
    }, 100);

    playbackRef.current.intervalId = intervalId;
  };

  const pause = () => {
    setIsPlaying(false);
    playbackRef.current.pauseTime = (Date.now() - playbackRef.current.startTime) / 1000;

    if (playbackRef.current.intervalId) {
      clearInterval(playbackRef.current.intervalId);
      playbackRef.current.intervalId = null;
    }

    playbackRef.current.scheduledNotes.forEach((id) => clearTimeout(id));
    playbackRef.current.scheduledNotes = [];
  };

  const stop = () => {
    setIsPlaying(false);
    setCurrentTime(0);
    playbackRef.current.pauseTime = 0;
    playbackRef.current.startTime = 0;

    if (playbackRef.current.intervalId) {
      clearInterval(playbackRef.current.intervalId);
      playbackRef.current.intervalId = null;
    }

    playbackRef.current.scheduledNotes.forEach((id) => clearTimeout(id));
    playbackRef.current.scheduledNotes = [];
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
      if (playbackRef.current.intervalId) {
        clearInterval(playbackRef.current.intervalId);
      }
      playbackRef.current.scheduledNotes.forEach((id) => clearTimeout(id));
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
