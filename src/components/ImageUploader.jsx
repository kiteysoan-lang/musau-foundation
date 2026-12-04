import { useEffect, useRef, useState } from 'react';
import { ImagePlus, Trash2 } from 'lucide-react';

/**
 * Sélecteur d'image avec aperçu. Ne téléverse rien lui-même :
 * il remonte le fichier choisi (onFileChange) et l'état de suppression (onRemove).
 */
export default function ImageUploader({ currentUrl, file, onFileChange, onRemove, removed, label = 'Image' }) {
  const inputRef = useRef(null);
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    if (!file) {
      setPreview(null);
      return undefined;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const shown = preview || (!removed ? currentUrl : null);

  return (
    <div>
      <span className="label">{label}</span>
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex h-28 w-40 items-center justify-center overflow-hidden rounded-lg border border-dashed border-slate-300 bg-mist">
          {shown ? <img src={shown} alt="Aperçu" className="h-full w-full object-contain p-1" /> : <ImagePlus className="h-8 w-8 text-slate-400" aria-hidden="true" />}
        </div>
        <div className="flex flex-col gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="hidden"
            onChange={(e) => onFileChange(e.target.files?.[0] || null)}
          />
          <button type="button" className="btn-outline !py-2" onClick={() => inputRef.current?.click()}>
            {shown ? "Changer l'image" : 'Choisir une image'}
          </button>
          {shown && (
            <button
              type="button"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-red-600 hover:underline"
              onClick={() => {
                onFileChange(null);
                if (inputRef.current) inputRef.current.value = '';
                onRemove();
              }}
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" /> Retirer l'image
            </button>
          )}
          <p className="text-xs text-slate-500">JPG, PNG, WEBP ou GIF — 5 Mo maximum.</p>
        </div>
      </div>
    </div>
  );
}
