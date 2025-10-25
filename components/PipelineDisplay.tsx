
import React from 'react';
import type { PipelineStage, StageStatus } from '../types';
import { CheckCircleIcon, CircleIcon, SpinnerIcon, XCircleIcon } from './Icon';

const StatusIcon: React.FC<{ status: StageStatus }> = ({ status }) => {
    switch (status) {
        case 'pending':
            return <CircleIcon className="w-6 h-6 text-gray-400" />;
        case 'running':
            return <SpinnerIcon className="w-6 h-6 text-blue-500 animate-spin" />;
        case 'completed':
            return <CheckCircleIcon className="w-6 h-6 text-green-500" />;
        case 'failed':
            return <XCircleIcon className="w-6 h-6 text-red-500" />;
    }
};

const PipelineStageItem: React.FC<{ stage: PipelineStage, isLast: boolean }> = ({ stage, isLast }) => {
    const getStatusTextColor = () => {
        switch(stage.status) {
            case 'running': return 'text-blue-600';
            case 'completed': return 'text-green-600';
            case 'failed': return 'text-red-600';
            default: return 'text-gray-800';
        }
    };

    return (
        <div className="relative flex items-start pl-4 transition-all duration-300">
             {!isLast && <div className="absolute left-7 top-5 -ml-px w-0.5 h-full bg-gray-300/70" />}
            <div className="flex-shrink-0 flex items-center justify-center h-10">
               <div className="z-10 bg-gray-100">
                 <StatusIcon status={stage.status} />
               </div>
            </div>
            <div className="ml-4">
                <h4 className={`text-base sm:text-lg font-semibold transition-colors duration-300 ${getStatusTextColor()}`}>{stage.name}</h4>
                <p className="mt-1 text-sm text-gray-500">{stage.description}</p>
            </div>
        </div>
    );
};


interface PipelineDisplayProps {
    stages: PipelineStage[];
}

export const PipelineDisplay: React.FC<PipelineDisplayProps> = ({ stages }) => {
    return (
        <div className="bg-gray-100/50 backdrop-blur-lg border border-gray-200/80 rounded-2xl p-4 sm:p-6">
            <h3 className="text-xl font-bold text-blue-600 mb-6 text-center">Geo-Analysis In Progress...</h3>
            <div className="space-y-4 sm:space-y-6">
                {stages.map((stage, index) => (
                    <PipelineStageItem key={stage.id} stage={stage} isLast={index === stages.length - 1} />
                ))}
            </div>
        </div>
    );
};