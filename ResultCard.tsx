import React, { useState } from 'react';
import { GeneratedOption } from '../types';

interface ResultCardProps {
  option: GeneratedOption;
  index: number;
}

export const ResultCard: React.FC<ResultCardProps> = ({ option, index }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    // Only copy content, no tags
    const textToCopy = option.content;
    navigator.clipboard.writeText(textToCopy).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 mb-4 transition-all hover:shadow-md relative overflow-hidden group">
      <div className="absolute top-0 left-0 w-1 h-full bg-green-500 opacity-0 group-hover:opacity-100 transition-opacity" />
      
      <div className="flex justify-between items-start mb-3">
        <div className="flex items-center gap-2">
            <span className="text-2xl">{option.emojiMood}</span>
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">方案 {index + 1}</span>
        </div>
        <button
          onClick={handleCopy}
          className={`text-sm px-3 py-1.5 rounded-full flex items-center gap-1 transition-colors ${
            copied 
              ? 'bg-green-100 text-green-700' 
              : 'bg-gray-100 text-gray-600 hover:bg-green-50 hover:text-green-600'
          }`}
        >
          {copied ? (
            <>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              已复制
            </>
          ) : (
            <>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              复制
            </>
          )}
        </button>
      </div>

      <div className="text-gray-800 text-base leading-relaxed whitespace-pre-wrap font-normal">
        {option.content}
      </div>
    </div>
  );
};