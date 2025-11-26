import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { X, MoveLeft, MoveRight } from 'lucide-react';
import { clsx } from 'clsx';
import type { ImageFile } from '../utils/pdfGenerator';

interface SortableImageCardProps {
  img: ImageFile;
  index: number;
  total: number;
  onRemove: (id: string) => void;
  onPreview: (preview: string) => void;
  onMove: (index: number, direction: 'left' | 'right') => void;
}

export const SortableImageCard: React.FC<SortableImageCardProps> = ({
  img,
  index,
  total,
  onRemove,
  onPreview,
  onMove,
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: img.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 1000 : 'auto',
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={clsx(
        "group relative bg-white rounded-lg shadow-md overflow-hidden border border-gray-200 hover:shadow-lg transition-shadow touch-none",
        isDragging && "shadow-2xl ring-2 ring-blue-500"
      )}
    >
      <div 
        className="aspect-[3/4] relative bg-white border-b border-gray-100 cursor-pointer"
        onClick={() => onPreview(img.preview)}
      >
        <img
          src={img.preview}
          alt={`Preview ${index + 1}`}
          className="w-full h-full object-contain p-2"
        />
        {/* Hover Overlay */}
        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <span className="text-white border border-white/50 bg-black/30 px-3 py-1 rounded-full text-sm backdrop-blur-sm">
            点击预览
          </span>
        </div>
        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
          {/* Stop propagation for drag events on the button */}
          <button
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => { e.stopPropagation(); onRemove(img.id); }}
            className="p-1.5 bg-red-500 text-white rounded-full hover:bg-red-600 shadow-sm transition-colors"
            title="删除图片"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
      
      <div className="p-3 border-t border-gray-100 bg-white">
        <div className="flex justify-between items-center mb-2">
          <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded">
            第 {index + 1} 页
          </span>
          <span className="text-xs text-gray-400 truncate max-w-[80px]" title={img.file.name}>
            {img.file.name}
          </span>
        </div>
        <div className="flex justify-center space-x-2">
          <button
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => { e.stopPropagation(); onMove(index, 'left'); }}
            disabled={index === 0}
            className={clsx(
              "p-1.5 rounded hover:bg-gray-100 transition-colors",
              index === 0 ? "text-gray-300 cursor-not-allowed" : "text-gray-600 hover:text-blue-600"
            )}
            title="前移"
          >
            <MoveLeft className="w-4 h-4" />
          </button>
          <button
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => { e.stopPropagation(); onMove(index, 'right'); }}
            disabled={index === total - 1}
            className={clsx(
              "p-1.5 rounded hover:bg-gray-100 transition-colors",
              index === total - 1 ? "text-gray-300 cursor-not-allowed" : "text-gray-600 hover:text-blue-600"
            )}
            title="后移"
          >
            <MoveRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

