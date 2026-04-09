import { HexColorPicker, HexColorInput } from 'react-colorful';
import { useState, useRef, useEffect } from 'react';

interface ColorPickerProps {
  label: string;
  value: string;
  onChange: (color: string) => void;
}

export function ColorPicker({ label, value, onChange }: ColorPickerProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  return (
    <div className="flex flex-col gap-1" ref={ref}>
      <span className="text-sm text-gray-600">{label}</span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          className="w-9 h-9 rounded border-2 border-gray-300 flex-shrink-0"
          style={{ backgroundColor: value }}
          onClick={() => setOpen((o) => !o)}
          aria-label={`Pick color for ${label}`}
        />
        <HexColorInput
          color={value}
          onChange={onChange}
          className="w-24 px-2 py-1 border border-gray-300 rounded text-sm font-mono uppercase"
          prefixed
        />
      </div>
      {open && (
        <div className="absolute z-50 mt-1">
          <HexColorPicker color={value} onChange={onChange} />
        </div>
      )}
    </div>
  );
}
