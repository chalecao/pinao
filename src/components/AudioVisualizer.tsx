import { useEffect, useRef } from 'react';
import * as Tone from 'tone';

interface AudioVisualizerProps {
  isPlaying: boolean;
}

const AudioVisualizer = ({ isPlaying }: AudioVisualizerProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const analyzerRef = useRef<Tone.Analyser | null>(null);
  const animationRef = useRef<number>();

  useEffect(() => {
    analyzerRef.current = new Tone.Analyser('waveform', 256);
    Tone.getDestination().connect(analyzerRef.current);

    return () => {
      if (analyzerRef.current) {
        analyzerRef.current.dispose();
      }
    };
  }, []);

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

    const draw = () => {
      if (!analyzerRef.current) return;

      const width = canvas.width;
      const height = canvas.height;

      ctx.clearRect(0, 0, width, height);

      if (isPlaying) {
        const values = analyzerRef.current.getValue() as Float32Array;
        const barCount = 48;
        const barWidth = width / barCount;
        const sliceWidth = Math.floor(values.length / barCount);

        for (let i = 0; i < barCount; i++) {
          let sum = 0;
          for (let j = 0; j < sliceWidth; j++) {
            const index = i * sliceWidth + j;
            if (index < values.length) {
              sum += Math.abs(values[index]);
            }
          }
          const average = sum / sliceWidth;
          const barHeight = average * height * 2;

          const gradient = ctx.createLinearGradient(0, height, 0, height - barHeight);
          gradient.addColorStop(0, '#ec4899');
          gradient.addColorStop(0.5, '#a855f7');
          gradient.addColorStop(1, '#f472b6');

          ctx.fillStyle = gradient;
          ctx.fillRect(
            i * barWidth + 2,
            height - barHeight,
            barWidth - 4,
            barHeight
          );
        }
      } else {
        const barCount = 48;
        const barWidth = width / barCount;
        const baseHeight = 20;

        for (let i = 0; i < barCount; i++) {
          ctx.fillStyle = 'rgba(236, 72, 153, 0.3)';
          ctx.fillRect(
            i * barWidth + 2,
            height - baseHeight,
            barWidth - 4,
            baseHeight
          );
        }
      }

      animationRef.current = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isPlaying]);

  return (
    <div className="w-full h-48 bg-gray-900 rounded-lg overflow-hidden">
      <canvas ref={canvasRef} className="w-full h-full" />
    </div>
  );
};

export default AudioVisualizer;
