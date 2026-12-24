import React, { useState } from 'react';
import { X, ZoomIn, ZoomOut, RotateCcw, Download, Maximize2 } from 'lucide-react';

const FloorPlanViewer = ({ isOpen, onClose, floorPlanUrl, unitNumber, title }) => {
  const [scale, setScale] = useState(1);

  if (!isOpen || !floorPlanUrl) return null;

  const handleZoomIn = () => setScale(prev => Math.min(prev + 0.25, 2.5));
  const handleZoomOut = () => setScale(prev => Math.max(prev - 0.25, 0.75));
  const handleReset = () => setScale(1);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-4xl bg-slate-900 rounded-2xl shadow-2xl border border-slate-800 overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Top Control Bar */}
        <div className="px-6 py-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between text-white">
          <div>
            <h3 className="text-base font-bold font-serif-title flex items-center gap-2">
              <Maximize2 className="w-4 h-4 text-estate-gold" />
              Architectural Floor Plan {unitNumber ? `— Unit ${unitNumber}` : ''}
            </h3>
            {title && <p className="text-xs text-slate-400">{title}</p>}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleZoomOut}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
              title="Zoom Out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="text-xs font-mono font-medium px-2 text-slate-300">
              {Math.round(scale * 100)}%
            </span>
            <button
              onClick={handleZoomIn}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
              title="Zoom In"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              onClick={handleReset}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
              title="Reset Zoom"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <div className="w-px h-6 bg-slate-800 mx-1"></div>
            <button
              onClick={onClose}
              className="p-2 rounded-lg bg-rose-500/20 hover:bg-rose-500/40 text-rose-300 transition-colors"
              title="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Plan Display Canvas */}
        <div className="flex-1 overflow-auto p-8 flex items-center justify-center bg-slate-900 select-none">
          <div 
            style={{ transform: `scale(${scale})`, transition: 'transform 0.2s ease-out' }}
            className="origin-center shadow-2xl rounded-xl overflow-hidden bg-white max-w-full"
          >
            <img
              src={floorPlanUrl}
              alt="Architectural Floor Plan"
              className="max-h-[70vh] object-contain pointer-events-none"
              onError={(e) => {
                // Fallback floor plan graphic illustration
                e.target.src = 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80';
              }}
            />
          </div>
        </div>

        {/* Footer info */}
        <div className="px-6 py-3 bg-slate-950 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <span>📐 High Precision CAD Scale Drawing • Verified Developer Master Layout</span>
          <a
            href={floorPlanUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-estate-gold hover:underline font-medium"
          >
            <Download className="w-3.5 h-3.5" /> Open Full Image
          </a>
        </div>

      </div>
    </div>
  );
};

export default FloorPlanViewer;
