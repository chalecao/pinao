import { useEffect, useRef } from 'react';

interface Note {
  id: string;
  note: number;
  x: number;
  y: number;
  speed: number;
  color: string;
  active: boolean;
}

interface NoteRainProps {
  activeNotes: Set<number>;
}

const NoteRain = ({ activeNotes }: NoteRainProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const notesRef = useRef<Note[]>([]);
  const animationRef = useRef<number>();

  const getNoteColor = (note: number): string => {
    const noteInOctave = note % 12;
    const colors = [
      '#93c5fd', '#60a5fa', '#86efac', '#4ade80',
      '#fde047', '#facc15', '#fdba74', '#fb923c',
      '#fca5a5', '#f87171', '#f9a8d4', '#f472b6'
    ];
    return colors[noteInOctave];
  };

  const getNoteX = (note: number): number => {
    const whiteNotes = [0, 2, 4, 5, 7, 9, 11];
    const blackNotes = [1, 3, 6, 8, 10];
    const noteInOctave = note % 12;
    const octave = Math.floor(note / 12);

    const whiteKeyWidth = 100 / 36;
    let position = 0;

    if (whiteNotes.includes(noteInOctave)) {
      const whiteIndex = whiteNotes.indexOf(noteInOctave);
      position = (octave - 2) * 7 + whiteIndex;
      return position * whiteKeyWidth + whiteKeyWidth / 2;
    } else {
      const blackIndex = blackNotes.indexOf(noteInOctave);
      const prevWhiteNote = noteInOctave - 1;
      const whiteIndex = whiteNotes.indexOf(prevWhiteNote);
      position = (octave - 2) * 7 + whiteIndex;
      return (position + 0.75) * whiteKeyWidth;
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resizeCanvas = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      notesRef.current.forEach((note, index) => {
        note.y += note.speed;

        if (note.y > canvas.height + 50) {
          notesRef.current.splice(index, 1);
          return;
        }

        const opacity = note.active ? 1 : 0.3;
        ctx.fillStyle = note.color;
        ctx.globalAlpha = opacity;

        ctx.beginPath();
        ctx.roundRect(
          (note.x / 100) * canvas.width - 10,
          note.y,
          20,
          40,
          5
        );
        ctx.fill();

        ctx.globalAlpha = 1;
      });

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  useEffect(() => {
    activeNotes.forEach((note) => {
      const existingNote = notesRef.current.find(
        (n) => n.note === note && n.y < 100
      );

      if (!existingNote) {
        const newNote: Note = {
          id: `${note}-${Date.now()}-${Math.random()}`,
          note,
          x: getNoteX(note),
          y: -40,
          speed: 2 + Math.random(),
          color: getNoteColor(note),
          active: true,
        };
        notesRef.current.push(newNote);
      }
    });

    notesRef.current.forEach((note) => {
      note.active = activeNotes.has(note.note);
    });
  }, [activeNotes]);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      <canvas
        ref={canvasRef}
        className="w-full h-full"
        style={{ imageRendering: 'crisp-edges' }}
      />
    </div>
  );
};

export default NoteRain;
