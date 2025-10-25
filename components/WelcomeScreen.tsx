import React, { useState, useCallback, useRef } from 'react';
import { UploadIcon } from './Icon';

interface WelcomeScreenProps {
  onImageUpload: (file: File) => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onImageUpload }) => {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = useCallback((e: React.DragEvent<HTMLDivElement>, enter: boolean) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
      setIsDragging(enter);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onImageUpload(e.dataTransfer.files[0]);
      e.dataTransfer.clearData();
    }
  }, [onImageUpload]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onImageUpload(e.target.files[0]);
    }
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  return (
    <main className="flex-1 flex flex-col items-center justify-center p-4 text-center animate-fadeInUp">
      <div className="max-w-2xl">
        <h2 className="text-4xl lg:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600 mb-3">
          Upload an Image to Begin
        </h2>
        <p className="text-lg text-gray-600 mb-8">
          Our Geo-Agent will analyze visual cues to pinpoint its location.
        </p>

        <div
          onClick={triggerFileSelect}
          onDragEnter={(e) => handleDrag(e, true)}
          onDragLeave={(e) => handleDrag(e, false)}
          onDragOver={(e) => handleDrag(e, true)}
          onDrop={handleDrop}
          className={`
            w-full max-w-lg mx-auto h-64 flex flex-col items-center justify-center 
            border-2 border-dashed border-gray-300 rounded-2xl cursor-pointer 
            bg-white/50 backdrop-blur-sm transition-all duration-300
            ${isDragging ? 'border-blue-400 bg-blue-500/10 scale-105' : 'hover:border-gray-400 hover:bg-black/5'}
          `}
        >
          <UploadIcon className={`w-12 h-12 text-gray-500 transition-transform duration-300 ${isDragging ? 'scale-110' : ''}`} />
          <p className="mt-4 text-lg font-semibold text-gray-700">
            Click to upload or drag and drop
          </p>
          <p className="text-sm text-gray-500">PNG, JPG, GIF or WEBP</p>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept="image/png, image/jpeg, image/gif, image/webp"
          onChange={handleFileChange}
        />
      </div>
    </main>
  );
};