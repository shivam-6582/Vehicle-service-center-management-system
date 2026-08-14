import React, { useState, useRef } from 'react';
import { Upload, X, RefreshCw, CheckCircle2, Image as ImageIcon, AlertCircle } from 'lucide-react';
import { Button } from './Button';

interface ImageUploaderProps {
  value?: string;
  onChange: (base64OrUrl: string) => void;
  label?: string;
  maxSizeMB?: number;
  allowedTypes?: string[];
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  value = '',
  onChange,
  label = 'Upload Image (JPG, PNG, WEBP, Max 2MB)',
  maxSizeMB = 2,
  allowedTypes = ['image/jpeg', 'image/png', 'image/webp'],
}) => {
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFile = (file: File) => {
    setError(null);

    if (!allowedTypes.includes(file.type)) {
      setError(`Invalid file type. Please upload ${allowedTypes.map((t) => t.split('/')[1].toUpperCase()).join(', ')}.`);
      return;
    }

    if (file.size > maxSizeMB * 1024 * 1024) {
      setError(`File size exceeds maximum allowed size of ${maxSizeMB}MB.`);
      return;
    }

    setIsUploading(true);
    setProgress(10);

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 90) {
          clearInterval(interval);
          return 90;
        }
        return prev + 20;
      });
    }, 80);

    const reader = new FileReader();
    reader.onloadend = () => {
      clearInterval(interval);
      setProgress(100);
      setTimeout(() => {
        setIsUploading(false);
        setProgress(0);
        onChange(reader.result as string);
      }, 200);
    };
    reader.onerror = () => {
      clearInterval(interval);
      setIsUploading(false);
      setProgress(0);
      setError('Failed to process image file.');
    };
    reader.readAsDataURL(file);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleRemove = () => {
    onChange('');
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="space-y-2">
      {label && <label className="block text-xs font-bold text-[#023246] uppercase tracking-wider">{label}</label>}

      {value ? (
        <div className="relative group p-2 border border-[#D4D4CE] bg-[#F6F6F6] rounded-2xl flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 overflow-hidden">
            <img
              src={value}
              alt="Uploaded Preview"
              className="w-16 h-16 rounded-xl object-cover border border-[#D4D4CE] shadow-xs bg-white shrink-0"
            />
            <div className="min-w-0 text-xs">
              <span className="font-bold text-[#023246] block truncate">Image Selected</span>
              <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Ready for upload (Max {maxSizeMB}MB)
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button
              type="button"
              variant="outline"
              size="xs"
              icon={RefreshCw}
              onClick={() => fileInputRef.current?.click()}
            >
              Replace
            </Button>
            <Button
              type="button"
              variant="danger"
              size="xs"
              icon={X}
              onClick={handleRemove}
            >
              Remove
            </Button>
          </div>
        </div>
      ) : (
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`relative border-2 border-dashed rounded-2xl p-5 text-center cursor-pointer transition-all ${
            dragActive
              ? 'border-[#287094] bg-[#287094]/5 scale-[0.99]'
              : 'border-[#D4D4CE] bg-white hover:border-[#287094] hover:bg-[#F6F6F6]'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept={allowedTypes.join(',')}
            onChange={handleFileSelect}
            className="hidden"
          />

          <div className="flex flex-col items-center gap-2">
            <div className="w-10 h-10 rounded-2xl bg-[#F6F6F6] border border-[#D4D4CE] flex items-center justify-center text-[#287094]">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-[#023246]">
                Click to browse <span className="font-normal text-[#287094]">or drag & drop image</span>
              </p>
              <p className="text-[10px] text-[#287094]/80 mt-0.5 font-medium">
                JPG, PNG, WEBP up to {maxSizeMB}MB
              </p>
            </div>
          </div>

          {isUploading && (
            <div className="mt-3 space-y-1">
              <div className="w-full bg-[#D4D4CE]/50 h-1.5 rounded-full overflow-hidden">
                <div
                  className="bg-[#287094] h-full transition-all duration-200"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="text-[10px] text-[#287094] font-bold">Uploading... {progress}%</p>
            </div>
          )}
        </div>
      )}

      {error && (
        <div className="flex items-center gap-1.5 text-xs text-red-600 font-bold mt-1">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};
