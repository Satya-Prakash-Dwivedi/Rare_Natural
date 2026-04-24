import React, { useRef, useEffect } from 'react';

interface ObfuscatedTextProps {
  text: string;
  className?: string;
}

/**
 * Layer 4: ObfuscatedText
 * Fragments strings into multiple spans and reorders them via CSS order.
 */
export const ObfuscatedText: React.FC<ObfuscatedTextProps> = ({ text, className }) => {
  const chars = text.split('').map((char, index) => ({ char, originalIndex: index }));
  // Shuffle indices for obfuscation
  const shuffled = [...chars].sort(() => Math.random() - 0.5);

  return (
    <span className={`inline-flex ${className}`} aria-label={text}>
      {shuffled.map((item, idx) => (
        <span
          key={idx}
          style={{ order: item.originalIndex }}
          className="select-none"
        >
          {item.char}
        </span>
      ))}
    </span>
  );
};

interface CanvasTextProps {
  text: string;
  fontSize?: number;
  color?: string;
  className?: string;
}

/**
 * Layer 4: CanvasText
 * Renders text into a <canvas>, making it unsearchable via Ctrl+F.
 */
export const CanvasText: React.FC<CanvasTextProps> = ({ 
  text, 
  fontSize = 16, 
  color = '#e0f0ff',
  className 
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const padding = 4;
    ctx.font = `500 ${fontSize}px 'Outfit', sans-serif`;
    const metrics = ctx.measureText(text);
    const width = metrics.width + padding * 2;
    const height = fontSize * 1.5;

    canvas.width = width * window.devicePixelRatio;
    canvas.height = height * window.devicePixelRatio;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    ctx.textBaseline = 'middle';
    ctx.fillStyle = color;
    ctx.font = `500 ${fontSize}px 'Outfit', sans-serif`;
    ctx.fillText(text, padding, height / 2);
  }, [text, fontSize, color]);

  return <canvas ref={canvasRef} className={className} />;
};
