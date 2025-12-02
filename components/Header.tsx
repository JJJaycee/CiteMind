import React from 'react';
import { BookOpen, Sparkles } from 'lucide-react';

const Header: React.FC = () => {
  return (
    <header className="bg-white border-b border-academic-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <div className="flex-shrink-0 flex items-center gap-2 text-academic-800">
              <BookOpen className="h-8 w-8 text-accent-600" />
              <div className="flex flex-col">
                <span className="font-bold text-xl tracking-tight font-serif">ScholarNote AI</span>
                <span className="text-xs text-academic-500 font-sans tracking-wide">ACADEMIC READING ASSISTANT</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4">
             <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-academic-50 rounded-full border border-academic-100">
                <Sparkles className="w-4 h-4 text-accent-500" />
                <span className="text-xs font-medium text-academic-600">Powered by Gemini 2.5 Flash</span>
             </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;