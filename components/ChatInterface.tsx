import React, { useState, useRef, useEffect } from 'react';
import { Send, User, Bot, Loader2 } from 'lucide-react';
import { Chat } from '@google/genai';
import ReactMarkdown from 'react-markdown';

interface ChatInterfaceProps {
  chatSession: Chat | null;
}

interface Message {
  role: 'user' | 'model';
  text: string;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ chatSession }) => {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', text: '你好！我是你的学术助手。关于这篇文献，你有什么想问的吗？' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || !chatSession) return;
    
    const userMessage = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsLoading(true);

    try {
      const result = await chatSession.sendMessage({ message: userMessage });
      const text = result.text;
      setMessages(prev => [...prev, { role: 'model', text: text || "抱歉，我无法回答这个问题。" }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'model', text: "发生错误，请重试。" }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-[70vh] bg-white rounded-xl border border-academic-200 shadow-sm">
      <div className="flex-grow overflow-y-auto p-4 space-y-4">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`flex max-w-[80%] md:max-w-[70%] gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${msg.role === 'user' ? 'bg-academic-800' : 'bg-accent-100'}`}>
                {msg.role === 'user' ? <User className="w-5 h-5 text-white" /> : <Bot className="w-5 h-5 text-accent-600" />}
              </div>
              <div className={`p-3 rounded-lg text-sm leading-relaxed ${
                msg.role === 'user' 
                  ? 'bg-academic-800 text-white rounded-tr-none' 
                  : 'bg-academic-50 text-academic-800 border border-academic-100 rounded-tl-none'
              }`}>
                 {msg.role === 'model' ? (
                     <ReactMarkdown 
                        components={{
                            p: ({node, ...props}) => <p className="mb-2 last:mb-0" {...props} />,
                            ul: ({node, ...props}) => <ul className="list-disc ml-4 mb-2" {...props} />,
                            li: ({node, ...props}) => <li className="mb-1" {...props} />
                        }}
                     >
                         {msg.text}
                     </ReactMarkdown>
                 ) : (
                     msg.text
                 )}
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
            <div className="flex justify-start">
                <div className="flex max-w-[80%] gap-3">
                    <div className="w-8 h-8 rounded-full bg-accent-100 flex items-center justify-center flex-shrink-0">
                        <Bot className="w-5 h-5 text-accent-600" />
                    </div>
                    <div className="bg-academic-50 p-3 rounded-lg rounded-tl-none border border-academic-100 flex items-center">
                        <Loader2 className="w-4 h-4 animate-spin text-academic-400" />
                        <span className="ml-2 text-academic-400 text-sm">思考中...</span>
                    </div>
                </div>
            </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 border-t border-academic-200 bg-white rounded-b-xl">
        <div className="flex items-end gap-2 bg-academic-50 p-2 rounded-lg border border-academic-200 focus-within:ring-2 focus-within:ring-accent-500 focus-within:border-transparent transition-all">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyPress}
            placeholder="关于这篇文献，你想问什么？"
            className="flex-grow bg-transparent border-none resize-none focus:ring-0 text-academic-800 text-sm max-h-32 min-h-[44px] py-3 px-2"
            rows={1}
            disabled={!chatSession || isLoading}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || !chatSession || isLoading}
            className="p-2 bg-accent-600 text-white rounded-md hover:bg-accent-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;