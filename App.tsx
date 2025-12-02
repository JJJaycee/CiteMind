import React, { useState, useRef } from 'react';
import Header from './components/Header';
import FileUpload from './components/FileUpload';
import MarkdownRenderer from './components/MarkdownRenderer';
import MetricsChart from './components/MetricsChart';
import ChatInterface from './components/ChatInterface';
import { analyzePaper, extractKnowledgePoints, createChatSession } from './services/geminiService';
import { LoadingState, AnalysisMetrics } from './types';
import { Loader2, ArrowLeft, Download, FileText, BrainCircuit, MessageCircle, Sparkles } from 'lucide-react';
import { Chat } from '@google/genai';

// NOTE: In a real environment, this comes from process.env.API_KEY.
const API_KEY = process.env.API_KEY || ''; 

type Tab = 'note' | 'knowledge' | 'chat';

const App: React.FC = () => {
  const [loadingState, setLoadingState] = useState<LoadingState>(LoadingState.IDLE);
  const [analysisText, setAnalysisText] = useState<string>('');
  const [metrics, setMetrics] = useState<AnalysisMetrics | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  
  // New features state
  const [activeTab, setActiveTab] = useState<Tab>('note');
  const [knowledgeText, setKnowledgeText] = useState<string>('');
  const [isKnowledgeLoading, setIsKnowledgeLoading] = useState(false);
  const [chatSession, setChatSession] = useState<Chat | null>(null);
  
  // Store the file to create chat session or extract knowledge on demand if we wanted to lazy load
  // But for better UX, we might load them eagerly or when tab is clicked.
  // For simplicity, we will keep the file in memory via closure in handlers if needed, 
  // but React state is better.
  const [currentFile, setCurrentFile] = useState<File | null>(null);

  const handleFileSelect = async (file: File) => {
    setFileName(file.name);
    setCurrentFile(file);
    setLoadingState(LoadingState.UPLOADING);
    setErrorMsg('');
    setActiveTab('note');
    setKnowledgeText('');
    setChatSession(null);

    try {
      setLoadingState(LoadingState.ANALYZING);
      
      // 1. Analyze Paper (Main Note)
      const { text, metrics: analysisMetrics } = await analyzePaper(file, API_KEY);
      setAnalysisText(text);
      setMetrics(analysisMetrics);
      setLoadingState(LoadingState.SUCCESS);

      // 2. Initialize Chat Session in background
      createChatSession(file, API_KEY).then(session => {
        setChatSession(session);
      }).catch(err => console.error("Failed to init chat", err));

    } catch (error: any) {
      console.error(error);
      setLoadingState(LoadingState.ERROR);
      setErrorMsg(error.message || "Failed to analyze the document.");
    }
  };

  const handleTabChange = async (tab: Tab) => {
    setActiveTab(tab);
    
    // Lazy load knowledge points
    if (tab === 'knowledge' && !knowledgeText && currentFile && !isKnowledgeLoading) {
        setIsKnowledgeLoading(true);
        try {
            const kText = await extractKnowledgePoints(currentFile, API_KEY);
            setKnowledgeText(kText);
        } catch (e) {
            console.error(e);
            setKnowledgeText("获取知识点失败，请稍后重试。");
        } finally {
            setIsKnowledgeLoading(false);
        }
    }
  };

  const handleReset = () => {
    setLoadingState(LoadingState.IDLE);
    setAnalysisText('');
    setMetrics(null);
    setFileName('');
    setKnowledgeText('');
    setChatSession(null);
    setCurrentFile(null);
  };

  const handleDownload = () => {
    const content = `Based on: ${fileName}\n\n${analysisText}\n\n---\n\n# 知识点梳理\n\n${knowledgeText}`;
    const element = document.createElement("a");
    const file = new Blob([content], {type: 'text/markdown'});
    element.href = URL.createObjectURL(file);
    element.download = `ScholarNote-${fileName.replace('.pdf', '')}.md`;
    document.body.appendChild(element);
    element.click();
  };

  return (
    <div className="min-h-screen flex flex-col bg-academic-50 font-sans text-academic-900">
      <Header />

      <main className="flex-grow flex flex-col">
        
        {/* State: IDLE */}
        {loadingState === LoadingState.IDLE && (
          <div className="flex-grow flex flex-col items-center justify-center p-6 animate-fade-in">
             <div className="max-w-2xl text-center mb-8">
               <h1 className="text-4xl font-bold text-academic-900 mb-4 font-serif">
                 将文献转化为深度知识
               </h1>
               <p className="text-lg text-academic-500">
                 上传 PDF 文献，ScholarNote 利用 Gemini Pro 的长文本推理能力，为您生成结构化笔记、提取知识点并提供智能问答。
               </p>
             </div>
             <FileUpload onFileSelect={handleFileSelect} />
          </div>
        )}

        {/* State: LOADING */}
        {(loadingState === LoadingState.UPLOADING || loadingState === LoadingState.ANALYZING) && (
          <div className="flex-grow flex flex-col items-center justify-center p-6">
            <div className="flex flex-col items-center space-y-6">
              <div className="relative">
                <div className="absolute inset-0 bg-accent-200 rounded-full animate-ping opacity-75"></div>
                <div className="relative bg-white p-4 rounded-full shadow-lg border border-academic-100">
                  <Loader2 className="w-12 h-12 text-accent-600 animate-spin" />
                </div>
              </div>
              <div className="text-center space-y-2">
                <h3 className="text-xl font-semibold text-academic-800">
                  {loadingState === LoadingState.UPLOADING ? '正在读取文件...' : '正在深度分析文献...'}
                </h3>
                <p className="text-academic-500 max-w-md">
                   AI 正在阅读全文、提取核心论点。通常需要 10-30 秒。
                </p>
              </div>
            </div>
          </div>
        )}

        {/* State: ERROR */}
        {loadingState === LoadingState.ERROR && (
          <div className="flex-grow flex flex-col items-center justify-center p-6">
            <div className="bg-white p-8 rounded-xl shadow-lg border border-red-100 max-w-md text-center">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                 <span className="text-2xl">⚠️</span>
              </div>
              <h3 className="text-lg font-bold text-red-800 mb-2">分析失败</h3>
              <p className="text-academic-600 mb-6">{errorMsg}</p>
              <button 
                onClick={handleReset}
                className="px-6 py-2 bg-white border border-academic-300 text-academic-700 font-medium rounded-lg hover:bg-academic-50 transition-colors"
              >
                返回重试
              </button>
            </div>
          </div>
        )}

        {/* State: SUCCESS */}
        {loadingState === LoadingState.SUCCESS && (
          <div className="flex-grow p-4 md:p-8 animate-fade-in">
            <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Left Sidebar */}
              <div className="lg:col-span-3 space-y-6">
                <button 
                  onClick={handleReset}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 text-academic-600 bg-white border border-academic-200 rounded-lg hover:bg-academic-50 hover:text-academic-900 transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>分析新文献</span>
                </button>

                <div className="bg-white p-5 rounded-lg border border-academic-200 shadow-sm sticky top-24">
                  <h3 className="text-sm font-bold text-academic-400 uppercase tracking-wider mb-4">文献概览</h3>
                  <div className="mb-6">
                    <p className="text-xs text-academic-500 mb-1">文件名</p>
                    <p className="text-sm font-medium text-academic-900 truncate" title={fileName}>{fileName}</p>
                  </div>

                  {metrics && (
                     <div className="mb-6">
                        <MetricsChart metrics={metrics} />
                     </div>
                  )}

                  <div className="border-t border-academic-100 pt-4 mt-4">
                     <button 
                      onClick={handleDownload}
                      className="w-full flex items-center justify-center gap-2 bg-academic-800 text-white px-4 py-3 rounded-lg hover:bg-academic-700 transition-colors shadow-md"
                     >
                       <Download className="w-4 h-4" />
                       <span>导出全部 (MD)</span>
                     </button>
                  </div>
                </div>
              </div>

              {/* Main Content Area */}
              <div className="lg:col-span-9 flex flex-col">
                
                {/* Tabs Navigation */}
                <div className="flex items-center space-x-1 mb-4 bg-academic-100 p-1 rounded-lg w-fit">
                    <button 
                        onClick={() => handleTabChange('note')}
                        className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
                            activeTab === 'note' 
                            ? 'bg-white text-academic-900 shadow-sm' 
                            : 'text-academic-500 hover:text-academic-700'
                        }`}
                    >
                        <FileText className="w-4 h-4" />
                        核心笔记
                    </button>
                    <button 
                        onClick={() => handleTabChange('knowledge')}
                        className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
                            activeTab === 'knowledge' 
                            ? 'bg-white text-academic-900 shadow-sm' 
                            : 'text-academic-500 hover:text-academic-700'
                        }`}
                    >
                        <BrainCircuit className="w-4 h-4" />
                        知识梳理
                    </button>
                    <button 
                        onClick={() => handleTabChange('chat')}
                        className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
                            activeTab === 'chat' 
                            ? 'bg-white text-academic-900 shadow-sm' 
                            : 'text-academic-500 hover:text-academic-700'
                        }`}
                    >
                        <MessageCircle className="w-4 h-4" />
                        提问互动
                    </button>
                </div>

                {/* Tab Content */}
                <div className="flex-grow">
                    
                    {/* Note Tab */}
                    {activeTab === 'note' && (
                        <div className="bg-white p-8 md:p-12 rounded-xl shadow-sm border border-academic-200 min-h-[70vh] animate-fade-in">
                            <MarkdownRenderer content={analysisText} />
                        </div>
                    )}

                    {/* Knowledge Tab */}
                    {activeTab === 'knowledge' && (
                        <div className="bg-white p-8 md:p-12 rounded-xl shadow-sm border border-academic-200 min-h-[70vh] animate-fade-in relative">
                            {isKnowledgeLoading ? (
                                <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/80 z-10">
                                    <Loader2 className="w-8 h-8 text-accent-600 animate-spin mb-2" />
                                    <p className="text-academic-500 font-medium flex items-center gap-2">
                                        <Sparkles className="w-4 h-4" />
                                        正在整理知识点...
                                    </p>
                                </div>
                            ) : knowledgeText ? (
                                <MarkdownRenderer content={knowledgeText} />
                            ) : (
                                <div className="text-center py-20 text-academic-400">
                                    暂无知识点数据
                                </div>
                            )}
                        </div>
                    )}

                    {/* Chat Tab */}
                    {activeTab === 'chat' && (
                        <div className="animate-fade-in">
                             <ChatInterface chatSession={chatSession} />
                        </div>
                    )}

                </div>
              </div>

            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;