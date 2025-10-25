import React, { useState, useCallback, lazy, Suspense, useRef, useEffect } from 'react';
import { Header } from './components/Header';
import { ImageUploader } from './components/ImageUploader';
import { PipelineDisplay } from './components/PipelineDisplay';
import { analyzeImageLocation } from './services/geminiService';
import type { AnalysisResult, PipelineStage, StageStatus } from './types';
import { Loader } from './components/Loader';
import { FloatingInputBar } from './components/FloatingInputBar';
import { GlobeIcon } from './components/Icon';
import { WelcomeScreen } from './components/WelcomeScreen';


const AnalysisResultDisplay = lazy(() => 
  import('./components/AnalysisResultDisplay').then(module => ({ default: module.AnalysisResultDisplay }))
);

const Chatbot = lazy(() => import('./components/Chatbot').then(module => ({ default: module.Chatbot })));

type Message = {
  id: number;
  role: 'system' | 'image' | 'pipeline' | 'result' | 'error';
  content: string | React.ReactNode;
};

const INITIAL_PIPELINE_STAGES: PipelineStage[] = [
    { id: 'A', name: 'Stage A: Input & EXIF Analysis', description: 'Ingesting image and parsing metadata for GPS coordinates.', status: 'pending' },
    { id: 'B', name: 'Stage B: Preprocessing', description: 'Image normalization, resizing, and enhancement for model compatibility.', status: 'pending' },
    { id: 'C', name: 'Stage C: Feature Extraction', description: 'Using CLIP to generate vector embeddings from visual features.', status: 'pending' },
    { id: 'D', name: 'Stage D: Geo-Retrieval', description: 'Querying FAISS index with embeddings to find candidate locations.', status: 'pending' },
    { id: 'E', name: 'Stage E: Candidate Fusion', description: 'Aggregating and ranking potential geographic matches.', status: 'pending' },
    { id: 'F', name: 'Stage F: LLM Verification with Grounding', description: 'Using Gemini with Search/Maps to analyze candidates and visual evidence.', status: 'pending' },
    { id: 'G', name: 'Stage G: Output Generation', description: 'Formatting final coordinates, reasoning, and confidence score.', status: 'pending' },
];

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const messageListRef = useRef<HTMLDivElement>(null);
  
  const nextId = useRef(0);
  const getUniqueId = () => nextId.current++;

  const scrollToBottom = () => {
    messageListRef.current?.scrollTo({ top: messageListRef.current.scrollHeight, behavior: 'smooth' });
  };
  
  useEffect(scrollToBottom, [messages]);

  const addMessage = useCallback((role: Message['role'], content: Message['content']) => {
    setMessages(prev => [...prev, { id: getUniqueId(), role, content }]);
  }, []);

  const handleImageUpload = async (file: File) => {
    if (isProcessing) return;
    const imageUrl = URL.createObjectURL(file);
    
    const imageMessage: Message = { id: getUniqueId(), role: 'image', content: <ImageUploader imageUrl={imageUrl} /> };
    const pipelineMessage: Message = { id: getUniqueId(), role: 'pipeline', content: <PipelineDisplay stages={INITIAL_PIPELINE_STAGES} /> };
    const pipelineMessageId = pipelineMessage.id;

    setMessages([imageMessage, pipelineMessage]);
    setIsProcessing(true);

    let currentStages = [...INITIAL_PIPELINE_STAGES];
    const updateStageStatus = (stageId: string, status: StageStatus, delay: number): Promise<void> => {
        return new Promise(resolve => {
            setTimeout(() => {
                currentStages = currentStages.map(stage => stage.id === stageId ? { ...stage, status } : stage);
                setMessages(prev => prev.map(msg => msg.id === pipelineMessageId ? { ...msg, content: <PipelineDisplay stages={[...currentStages]} /> } : msg));
                resolve();
            }, delay);
        });
    };

    try {
      await updateStageStatus('A', 'running', 0);
      await updateStageStatus('A', 'completed', 1500);
      await updateStageStatus('B', 'running', 0);
      await updateStageStatus('B', 'completed', 1000);
      await updateStageStatus('C', 'running', 0);
      await updateStageStatus('C', 'completed', 2500);
      await updateStageStatus('D', 'running', 0);
      await updateStageStatus('D', 'completed', 2000);
      await updateStageStatus('E', 'running', 0);
      await updateStageStatus('E', 'completed', 1000);
      await updateStageStatus('F', 'running', 0);
      
      const result = await analyzeImageLocation(file);
      
      await updateStageStatus('F', 'completed', 100);
      await updateStageStatus('G', 'running', 0);
      await updateStageStatus('G', 'completed', 500);
      
      setMessages(prev => prev.map(msg => msg.id === pipelineMessageId ? {
        id: pipelineMessageId,
        role: 'result',
        content: <Suspense fallback={<Loader />}><AnalysisResultDisplay result={result} /></Suspense>
      } : msg));

      URL.revokeObjectURL(imageUrl);

    } catch (err) {
      const errorMessage = err instanceof Error ? `Analysis failed: ${err.message}` : 'An unknown error occurred during analysis.';
      addMessage('error', errorMessage);
      console.error(err);
      setMessages(prev => prev.filter(msg => msg.id !== pipelineMessageId));
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="h-screen w-screen flex flex-col font-sans bg-transparent text-gray-800">
      <Header />
      {messages.length === 0 ? (
        <WelcomeScreen onImageUpload={handleImageUpload} />
      ) : (
        <main ref={messageListRef} className="flex-1 overflow-y-auto p-4 md:p-6 no-scrollbar pb-32">
          <div className="max-w-4xl mx-auto space-y-6">
            {messages.map((msg) => {
               const isSpecialCard = msg.role === 'image' || msg.role === 'pipeline' || msg.role === 'result' || msg.role === 'error';

              return (
                <div key={msg.id} className="flex items-start gap-3 w-full justify-start animate-fadeInUp">
                  {msg.role === 'system' && (
                     <div className="w-8 h-8 rounded-full bg-blue-100 flex-shrink-0 flex items-center justify-center border border-blue-200/80">
                      <GlobeIcon className="w-5 h-5 text-blue-600" />
                    </div>
                  )}
                  
                  <div className={`
                      w-full
                      ${!isSpecialCard ? 'bg-white/60 backdrop-blur-lg border border-gray-200/80 text-gray-800 rounded-2xl p-4 whitespace-pre-wrap max-w-[calc(100%-44px)]' : ''}
                      ${msg.role === 'error' ? 'bg-red-100/60 backdrop-blur-lg border border-red-300/80 text-red-800 rounded-2xl p-4' : ''}
                    `}>
                    {msg.content}
                  </div>
                </div>
              )
            })}
          </div>
        </main>
      )}
      {isChatOpen && (
        <Suspense fallback={<div />}>
          <Chatbot onClose={() => setIsChatOpen(false)} />
        </Suspense>
      )}
      <FloatingInputBar 
        onImageUpload={handleImageUpload} 
        onToggleChat={() => setIsChatOpen(true)}
        isProcessing={isProcessing} 
      />
    </div>
  );
};

export default App;