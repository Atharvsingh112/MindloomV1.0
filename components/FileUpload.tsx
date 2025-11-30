'use client';

import { useRef, useState } from 'react';
import { Upload, File, X } from 'lucide-react';
import { Button } from './ui/button';
import { cn } from '@/lib/utils';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  accept?: string;
  maxSize?: number; // in bytes
  className?: string;
}

export function FileUpload({ onFileSelect, accept, maxSize = 10 * 1024 * 1024, className }: FileUploadProps) {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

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
      const file = e.dataTransfer.files[0];
      if (file.size <= maxSize) {
        setSelectedFile(file);
        onFileSelect(file);
      } else {
        alert(`File size exceeds ${maxSize / 1024 / 1024}MB limit`);
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size <= maxSize) {
        setSelectedFile(file);
        onFileSelect(file);
      } else {
        alert(`File size exceeds ${maxSize / 1024 / 1024}MB limit`);
      }
    }
  };

  const removeFile = () => {
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className={cn("space-y-4", className)}>
      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        className={cn(
          "relative border-2 border-dashed rounded-lg p-8 text-center transition-colors",
          dragActive
            ? "border-[#00E6A8] bg-[#00E6A8]/10"
            : "border-[#4F5D75] hover:border-[#00E6A8]/50"
        )}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          onChange={handleChange}
          className="hidden"
        />
        <Upload className="w-12 h-12 mx-auto mb-4 text-[#4F5D75]" />
        <p className="text-sm text-[#A9B0B8] mb-2">
          Drag and drop your file here, or
        </p>
        <Button
          type="button"
          variant="outline"
          onClick={() => fileInputRef.current?.click()}
        >
          Browse Files
        </Button>
        <p className="text-xs text-[#A9B0B8] mt-2">
          Max file size: {maxSize / 1024 / 1024}MB
        </p>
      </div>

      {selectedFile && (
        <div className="flex items-center justify-between p-4 bg-[#11141A] rounded-lg border border-[#4F5D75]/30">
          <div className="flex items-center gap-3">
            <File className="w-5 h-5 text-[#00E6A8]" />
            <div>
              <p className="text-sm font-medium text-[#E6EEF3]">{selectedFile.name}</p>
              <p className="text-xs text-[#A9B0B8]">
                {(selectedFile.size / 1024).toFixed(2)} KB
              </p>
            </div>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={removeFile}
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      )}
    </div>
  );
}

