import { useRef, useState } from 'react';

interface ImageDropzoneProps {
  label: string;
  accept?: string;
  maxBytes?: number;
  onImage: (dataUri: string) => void;
  onError?: (msg: string) => void;
}

export function ImageDropzone({
  label,
  accept = 'image/png,image/jpeg,image/webp',
  maxBytes = 5 * 1024 * 1024,
  onImage,
  onError,
}: ImageDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  function processFile(file: File) {
    if (file.size > maxBytes) {
      onError?.(`File too large (max ${Math.round(maxBytes / 1024 / 1024)} MB)`);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') onImage(reader.result);
    };
    reader.readAsDataURL(file);
  }

  return (
    <div
      className={`border-2 border-dashed rounded-lg p-4 text-center cursor-pointer transition-colors ${dragging ? 'border-indigo-500 bg-indigo-50' : 'border-gray-300 hover:border-indigo-400'}`}
      onClick={() => inputRef.current?.click()}
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        const file = e.dataTransfer.files[0];
        if (file) processFile(file);
      }}
      role="button"
      aria-label={label}
    >
      <p className="text-sm text-gray-500">{label}</p>
      <p className="text-xs text-gray-400 mt-1">Drag & drop or click to browse</p>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) processFile(file);
          e.target.value = '';
        }}
      />
    </div>
  );
}
