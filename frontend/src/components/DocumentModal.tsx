import React, { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { X, FileText, Copy, Check, Loader2 } from 'lucide-react';
import { DocumentDetail } from '../types';
import { fetchDocument } from '../api';

interface DocumentModalProps {
  documentName: string | null;
  onClose: () => void;
}

export const DocumentModal: React.FC<DocumentModalProps> = ({ documentName, onClose }) => {
  const [docDetail, setDocDetail] = useState<DocumentDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!documentName) {
      setDocDetail(null);
      return;
    }

    let isMounted = true;
    setLoading(true);

    fetchDocument(documentName).then((data) => {
      if (isMounted) {
        setDocDetail(data);
        setLoading(false);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [documentName]);

  if (!documentName) return null;

  const handleCopy = () => {
    if (docDetail?.content) {
      navigator.clipboard.writeText(docDetail.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 transition-all">
      <div className="relative w-full max-w-3xl max-h-[85vh] bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Modal Header */}
        <div className="p-4 sm:px-6 border-b border-slate-800 flex items-center justify-between bg-slate-900/90 sticky top-0 z-10">
          <div className="flex items-center space-x-3 min-w-0">
            <div className="p-2 rounded-xl bg-blue-600/20 text-blue-400 shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold text-white truncate">
                {docDetail?.title || documentName}
              </h2>
              <p className="text-xs text-slate-400 font-mono">
                {documentName} {docDetail ? `• ${docDetail.total_characters} characters` : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {docDetail && (
              <button
                onClick={handleCopy}
                className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium flex items-center space-x-1.5 transition-colors border border-slate-700"
                title="Copy Document Text"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span className="hidden sm:inline">{copied ? 'Copied' : 'Copy'}</span>
              </button>
            )}

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-900/50">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16 space-y-3">
              <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
              <p className="text-xs text-slate-400">Loading document...</p>
            </div>
          ) : docDetail ? (
            <div className="prose-it dark:text-slate-200 text-slate-200 text-sm max-w-none">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {docDetail.content}
              </ReactMarkdown>
            </div>
          ) : (
            <div className="text-center py-16 text-slate-400 text-xs">
              Unable to load document content.
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-3.5 px-6 border-t border-slate-800 bg-slate-900 text-xs text-slate-400 flex items-center justify-between">
          <span className="flex items-center space-x-1 text-slate-400">
            <span>Enterprise Knowledge Repository</span>
          </span>
          <button
            onClick={onClose}
            className="px-3 py-1 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs transition-colors"
          >
            Done
          </button>
        </div>

      </div>
    </div>
  );
};
