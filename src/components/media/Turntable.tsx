import { useEffect, useRef, useState } from 'react';

const ANGLES = Array.from({ length: 18 }, (_, i) => i * 20);

/** Drag-to-rotate view built from the pre-rendered preview angles of a 3D model. */
export function Turntable({ preview, alt }: { preview: string; alt: string }) {
  const spins = /_0_0_0\.png$/.test(preview);
  const frames = spins ? ANGLES.map(a => preview.replace(/_0_0_0\.png$/, `_0_${a}_0.png`)) : [preview];
  const [i, setI] = useState(0);
  const loaded = useRef(false);
  const drag = useRef<{ x: number; i: number } | null>(null);

  const preload = () => {
    if (loaded.current) return;
    loaded.current = true;
    frames.forEach(src => { new Image().src = src; });
  };
  useEffect(() => { setI(0); loaded.current = false; }, [preview]);
  const wrap = (n: number) => ((n % frames.length) + frames.length) % frames.length;

  return (
    <div className="w-full">
      <div
        className={`relative w-full flex items-center justify-center rounded-xl bg-senses-surface overflow-hidden select-none ${spins ? 'cursor-grab active:cursor-grabbing' : ''}`}
        style={{ height: 'min(70vh, 600px)', touchAction: 'pan-y' }}
        onPointerEnter={preload}
        onPointerDown={e => { preload(); drag.current = { x: e.clientX, i }; e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerMove={e => { if (drag.current) setI(wrap(drag.current.i + Math.round((e.clientX - drag.current.x) / 20))); }}
        onPointerUp={() => { drag.current = null; }}
        onPointerCancel={() => { drag.current = null; }}
      >
        <img src={frames[i]} alt={alt} draggable={false} className="max-h-full max-w-full object-contain pointer-events-none" />
      </div>
      {spins && (
        <label className="flex items-center gap-3 mt-2 text-senses-text-3 text-xs">
          Drag or slide to rotate
          <input type="range" min={0} max={frames.length - 1} value={i} aria-label="Rotate model" className="flex-1"
            onFocus={preload} onChange={e => { preload(); setI(Number(e.target.value)); }} />
        </label>
      )}
    </div>
  );
}
