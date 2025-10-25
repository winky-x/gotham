import React, { useState, useRef } from 'react';
import { ArrowRightIcon, PaperClipIcon } from './Icon';

interface FloatingInputBarProps {
    onSendMessage: (text: string) => void;
    onImageUpload: (file: File) => void;
    isLoading: boolean;
}

export const FloatingInputBar: React.FC<FloatingInputBarProps> = ({ onSendMessage, onImageUpload, isLoading }) => {
    const [input, setInput] = useState('');
    const [isFocused, setIsFocused] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleSend = () => {
        if (input.trim() && !isLoading) {
            onSendMessage(input);
            setInput('');
        }
    };
    
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            onImageUpload(e.target.files[0]);
        }
    };
    
    const triggerFileSelect = () => {
        fileInputRef.current?.click();
    };

    return (
        <div 
         style={{ animationDelay: '300ms', animationFillMode: 'backwards' }}
         className={`animate-floatIn fixed bottom-4 left-0 right-0 mx-auto w-[95%] transition-all duration-500`}
        >
            <div className={`relative w-full max-w-xl mx-auto transition-all duration-300 ${isFocused ? 'sm:max-w-2xl' : 'sm:max-w-xl'}`}>
                <div className="relative flex items-center w-full bg-white/70 backdrop-blur-xl border border-gray-200/80 rounded-full shadow-lg shadow-gray-400/10 p-2">
                     <button
                        onClick={triggerFileSelect}
                        disabled={isLoading}
                        className="p-2 ml-1 text-gray-500 hover:text-gray-800 transition-colors duration-200 disabled:opacity-50"
                        aria-label="Attach image"
                    >
                        <PaperClipIcon className="w-6 h-6" />
                    </button>
                    <input
                        ref={fileInputRef}
                        type="file"
                        className="hidden"
                        accept="image/*"
                        onChange={handleFileChange}
                        disabled={isLoading}
                    />
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                        onFocus={() => setIsFocused(true)}
                        onBlur={() => setIsFocused(false)}
                        placeholder={isLoading ? "Agent is working..." : "Ask Geo-Agent or upload an image..."}
                        className="flex-1 w-full bg-transparent p-2 text-gray-800 placeholder-gray-500 focus:outline-none"
                        disabled={isLoading}
                    />
                    <button
                        onClick={handleSend}
                        disabled={isLoading || input.trim() === ''}
                        className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-900 text-white hover:bg-gray-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-all duration-200 flex-shrink-0"
                        aria-label="Send message"
                    >
                        <ArrowRightIcon className="w-5 h-5" />
                    </button>
                </div>
            </div>
        </div>
    );
};