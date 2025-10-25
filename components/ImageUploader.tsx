
import React from 'react';

interface ImageUploaderProps {
  imageUrl: string | null;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ imageUrl }) => {
  if (!imageUrl) {
    return null;
  }
  
  return (
    <div className="p-2 border border-gray-200/80 rounded-2xl bg-white/50 backdrop-blur-lg">
      <img src={imageUrl} alt="Uploaded preview" className="w-full h-auto object-cover rounded-xl shadow-lg max-h-96" />
    </div>
  );
};