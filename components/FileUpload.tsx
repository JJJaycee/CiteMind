import React, { useCallback, useState } from 'react';
import { UploadCloud, FileText, AlertCircle } from 'lucide-react';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  disabled?: boolean;
}

const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect, disabled }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled) setIsDragging(true);
  }, [disabled]);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const validateAndProcessFile = (file: File) => {
    if (file.type !== 'application/pdf') {
      setError('仅支持 PDF 文件格式');
      return;
    }
    if (file.size > 50 * 1024 * 1024) { // 50MB limit
      setError('文件大小不能超过 50MB');
      return;
    }
    setError(null);
    onFileSelect(file);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (disabled) return;

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      validateAndProcessFile(e.dataTransfer.files[0]);
    }
  }, [disabled, onFileSelect]);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      validateAndProcessFile(e.target.files[0]);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto mt-10">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`
          relative border-2 border-dashed rounded-xl p-12 text-center transition-all duration-300 ease-in-out
          ${isDragging 
            ? 'border-accent-500 bg-accent-50 scale-[1.02]' 
            : 'border-academic-300 bg-white hover:border-academic-400'
          }
          ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
        `}
      >
        <input
          type="file"
          accept="application/pdf"
          onChange={handleFileInput}
          disabled={disabled}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
        />
        
        <div className="flex flex-col items-center justify-center gap-4">
          <div className={`p-4 rounded-full ${isDragging ? 'bg-accent-100' : 'bg-academic-50'}`}>
            <UploadCloud className={`w-10 h-10 ${isDragging ? 'text-accent-600' : 'text-academic-400'}`} />
          </div>
          
          <div className="space-y-2">
            <h3 className="text-lg font-semibold text-academic-700">
              点击或拖拽 PDF 文件到此处
            </h3>
            <p className="text-sm text-academic-500">
              支持学术文献 PDF，最大 50MB
            </p>
          </div>

          {error && (
            <div className="flex items-center gap-2 text-red-500 text-sm mt-2 bg-red-50 px-3 py-1 rounded-md">
              <AlertCircle className="w-4 h-4" />
              <span>{error}</span>
            </div>
          )}
        </div>
      </div>

      <div className="mt-8 text-center">
         <div className="inline-flex items-center gap-2 text-academic-400 text-sm">
            <FileText className="w-4 h-4" />
            <span>AI 将自动提取元数据、摘要、方法论并生成深度评注</span>
         </div>
      </div>
    </div>
  );
};

export default FileUpload;