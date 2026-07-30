import { useRef } from 'react';
import { FaCloudUploadAlt, FaTimes } from 'react-icons/fa';

const ImageDropzone = ({ files, onChange, max = 6 }) => {
  const inputRef = useRef(null);

  const addFiles = (fileList) => {
    const incoming = Array.from(fileList).slice(0, max - files.length);
    onChange([...files, ...incoming]);
  };

  const removeAt = (index) => onChange(files.filter((_, i) => i !== index));

  return (
    <div>
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          addFiles(e.dataTransfer.files);
        }}
        className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-ink/15 bg-ink/[0.02] px-6 py-8 text-center transition-colors hover:border-primary/40 dark:border-white/15"
      >
        <FaCloudUploadAlt className="text-2xl text-ink-soft" />
        <p className="text-sm font-medium">Click to upload or drag images here</p>
        <p className="text-xs text-ink-soft">JPEG, PNG, or WEBP — up to {max} photos, 5MB each</p>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          hidden
          onChange={(e) => addFiles(e.target.files)}
        />
      </div>

      {files.length > 0 && (
        <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4">
          {files.map((file, i) => (
            <div key={i} className="group relative aspect-square overflow-hidden rounded-xl bg-ink/5">
              <img src={URL.createObjectURL(file)} alt="" className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => removeAt(i)}
                className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-ink/70 text-white opacity-0 transition-opacity group-hover:opacity-100"
              >
                <FaTimes className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ImageDropzone;
