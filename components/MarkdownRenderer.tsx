import React from 'react';
import ReactMarkdown from 'react-markdown';

interface MarkdownRendererProps {
  content: string;
}

const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content }) => {
  return (
    <div className="font-serif text-academic-800 leading-relaxed">
      <ReactMarkdown
        components={{
          h1: ({ node, ...props }) => <h1 className="text-3xl font-bold text-academic-900 border-b-2 border-academic-900 pb-2 mb-6 mt-8" {...props} />,
          h2: ({ node, ...props }) => <h2 className="text-2xl font-bold text-academic-800 border-l-4 border-accent-500 pl-3 mb-4 mt-8 flex items-center" {...props} />,
          h3: ({ node, ...props }) => <h3 className="text-xl font-semibold text-academic-700 mb-3 mt-6" {...props} />,
          p: ({ node, ...props }) => <p className="mb-4 text-justify" {...props} />,
          ul: ({ node, ...props }) => <ul className="list-disc list-outside ml-6 mb-4 space-y-2 text-academic-700" {...props} />,
          ol: ({ node, ...props }) => <ol className="list-decimal list-outside ml-6 mb-4 space-y-2 text-academic-700" {...props} />,
          li: ({ node, ...props }) => <li className="pl-1" {...props} />,
          strong: ({ node, ...props }) => <strong className="font-bold text-academic-900 bg-yellow-50 px-1 rounded" {...props} />,
          blockquote: ({ node, ...props }) => <blockquote className="border-l-4 border-academic-300 pl-4 italic text-academic-600 my-4 py-1" {...props} />,
          hr: ({ node, ...props }) => <hr className="border-t border-academic-200 my-8" {...props} />,
          a: ({ node, ...props }) => <a className="text-accent-600 hover:text-accent-700 underline underline-offset-2" target="_blank" rel="noopener noreferrer" {...props} />,
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
};

export default MarkdownRenderer;