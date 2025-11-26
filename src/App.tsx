import React, { useState, useRef } from 'react';
import type { DragEvent } from 'react';
import { Upload, FileUp, FileDown, Trash2 } from 'lucide-react';
import { clsx } from 'clsx';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import type { DragEndEvent } from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  rectSortingStrategy
} from '@dnd-kit/sortable';

import { generatePDF } from './utils/pdfGenerator';
import type { ImageFile } from './utils/pdfGenerator';
import { ImagePreviewModal } from './components/ImagePreviewModal';
import { SortableImageCard } from './components/SortableImageCard';

function App() {
  const [images, setImages] = useState<ImageFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, // 移动8像素才触发拖拽，防止点击被误判
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      processFiles(Array.from(e.target.files));
    }
  };

  const processFiles = (files: File[]) => {
    const newImages: ImageFile[] = files
      .filter(file => file.type.startsWith('image/'))
      .map(file => ({
        id: Math.random().toString(36).substring(7),
        file,
        preview: URL.createObjectURL(file)
      }));
    
    setImages(prev => [...prev, ...newImages]);
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files) {
      processFiles(Array.from(e.dataTransfer.files));
    }
  };

  const removeImage = (id: string) => {
    setImages(prev => {
      const newImages = prev.filter(img => img.id !== id);
      const removed = prev.find(img => img.id === id);
      if (removed) URL.revokeObjectURL(removed.preview);
      return newImages;
    });
  };

  const moveImage = (index: number, direction: 'left' | 'right') => {
    if (
      (direction === 'left' && index === 0) ||
      (direction === 'right' && index === images.length - 1)
    ) {
      return;
    }

    const newImages = [...images];
    const targetIndex = direction === 'left' ? index - 1 : index + 1;
    [newImages[index], newImages[targetIndex]] = [newImages[targetIndex], newImages[index]];
    setImages(newImages);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      setImages((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id);
        const newIndex = items.findIndex((item) => item.id === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  const handleGeneratePDF = async () => {
    if (images.length === 0) return;
    setIsGenerating(true);
    try {
      await generatePDF(images);
    } catch (error) {
      console.error('Failed to generate PDF:', error);
      alert('生成 PDF 失败，请重试');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">图片转 PDF 工具</h1>
          <p className="text-lg text-gray-600">简单、安全、纯前端处理。上传图片，支持拖拽调整顺序，一键生成 PDF。</p>
        </div>

        {/* Upload Area */}
        <div
          className={clsx(
            "border-4 border-dashed rounded-xl p-12 text-center transition-colors cursor-pointer mb-8",
            isDragging ? "border-blue-500 bg-blue-50" : "border-gray-300 hover:border-gray-400 bg-white"
          )}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            multiple
            accept="image/jpeg,image/png,image/webp,image/jpg"
            onChange={handleFileSelect}
          />
          <div className="flex flex-col items-center justify-center space-y-4">
            <div className="bg-blue-100 p-4 rounded-full">
              <Upload className="w-12 h-12 text-blue-600" />
            </div>
            <div>
              <p className="text-xl font-medium text-gray-700">点击或拖拽图片到此处</p>
              <p className="text-sm text-gray-500 mt-1">支持 JPG, PNG, WEBP 等常见格式</p>
            </div>
          </div>
        </div>

        {/* Actions Bar */}
        {images.length > 0 && (
          <div className="flex justify-between items-center mb-6 bg-white p-4 rounded-lg shadow-sm">
            <div className="text-gray-700 font-medium">
              已选择 {images.length} 张图片
            </div>
            <div className="flex space-x-4">
              <button
                onClick={() => setImages([])}
                className="flex items-center px-4 py-2 text-red-600 hover:bg-red-50 rounded-md transition-colors"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                清空列表
              </button>
              <button
                onClick={handleGeneratePDF}
                disabled={isGenerating}
                className={clsx(
                  "flex items-center px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors shadow-sm font-medium",
                  isGenerating && "opacity-75 cursor-not-allowed"
                )}
              >
                {isGenerating ? (
                  <>正在生成...</>
                ) : (
                  <>
                    <FileDown className="w-4 h-4 mr-2" />
                    生成 PDF
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Image Grid with Drag and Drop */}
        {images.length > 0 && (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={images.map(img => img.id)}
              strategy={rectSortingStrategy}
            >
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
                {images.map((img, index) => (
                  <SortableImageCard
                    key={img.id}
                    img={img}
                    index={index}
                    total={images.length}
                    onRemove={removeImage}
                    onPreview={setPreviewImage}
                    onMove={moveImage}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        )}
        
        {/* Empty State Hint */}
        {images.length === 0 && (
          <div className="mt-12 text-center text-gray-400">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
              <FileUp className="w-8 h-8 text-gray-300" />
            </div>
            <p>上传图片开始制作 PDF</p>
          </div>
        )}
        
        <ImagePreviewModal
          isOpen={!!previewImage}
          imageUrl={previewImage}
          onClose={() => setPreviewImage(null)}
        />
      </div>
    </div>
  );
}

export default App;
