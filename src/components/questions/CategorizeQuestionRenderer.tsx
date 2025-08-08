import React, { useState } from 'react';
import { CategorizeQuestion } from '@/lib/types';

interface CategorizeQuestionRendererProps {
  question: CategorizeQuestion;
  answer: Record<string, string>;
  onChange: (answer: Record<string, string>) => void;
}

export function CategorizeQuestionRenderer({ question, answer, onChange }: CategorizeQuestionRendererProps) {
  const [draggedItem, setDraggedItem] = useState<string | null>(null);

  const handleDragStart = (item: string) => {
    setDraggedItem(item);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, category: string) => {
    e.preventDefault();
    if (draggedItem) {
      const newAnswer = { ...answer };
      newAnswer[draggedItem] = category;
      onChange(newAnswer);
      setDraggedItem(null);
    }
  };

  const handleItemClick = (item: string, category: string) => {
    const newAnswer = { ...answer };
    newAnswer[item] = category;
    onChange(newAnswer);
  };

  const removeItem = (item: string) => {
    const newAnswer = { ...answer };
    delete newAnswer[item];
    onChange(newAnswer);
  };

  const getUnassignedItems = () => {
    return question.items.filter(item => !answer[item]);
  };

  const getItemsInCategory = (category: string) => {
    return question.items.filter(item => answer[item] === category);
  };

  return (
    <div className="space-y-6">
      {/* Question Title and Description */}
      <div>
        <h3 className="text-lg font-medium text-gray-900">{question.title}</h3>
        {question.description && (
          <p className="text-gray-600 mt-1">{question.description}</p>
        )}
        {question.image && (
          <img 
            src={question.image} 
            alt="Question" 
            className="mt-3 max-w-md rounded-lg border"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
        )}
      </div>

      {/* Instructions */}
      <div className="p-3 bg-blue-50 rounded-lg">
        <p className="text-sm text-blue-800">
          📝 <strong>Instructions:</strong> Drag and drop the items below into the correct categories, 
          or click on an item and then click on a category to place it.
        </p>
      </div>

      {/* Categories */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {question.categories.map((category) => (
          <div
            key={category}
            className="border-2 border-dashed border-gray-300 rounded-lg p-4 min-h-[120px] bg-gray-50"
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, category)}
          >
            <h4 className="font-medium text-center mb-3 text-gray-700">{category}</h4>
            <div className="space-y-2">
              {getItemsInCategory(category).map((item) => (
                <div
                  key={item}
                  className="bg-blue-100 text-blue-800 px-3 py-2 rounded-lg text-sm font-medium cursor-pointer hover:bg-blue-200 transition-colors flex items-center justify-between"
                  onClick={() => removeItem(item)}
                  title="Click to remove from category"
                >
                  <span>{item}</span>
                  <span className="text-xs opacity-60">✕</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Unassigned Items */}
      {getUnassignedItems().length > 0 && (
        <div>
          <h4 className="font-medium mb-3 text-gray-700">Items to Categorize:</h4>
          <div className="flex flex-wrap gap-2">
            {getUnassignedItems().map((item) => (
              <div
                key={item}
                className="bg-white border-2 border-gray-300 px-4 py-2 rounded-lg text-sm font-medium cursor-move hover:border-blue-400 transition-colors select-none"
                draggable
                onDragStart={() => handleDragStart(item)}
                onClick={() => {
                  // Allow direct assignment by showing categories
                  const category = prompt(`Select category for "${item}":\n${question.categories.map((c, i) => `${i + 1}. ${c}`).join('\n')}`);
                  if (category && question.categories.includes(category)) {
                    handleItemClick(item, category);
                  } else if (category) {
                    const categoryIndex = parseInt(category) - 1;
                    if (categoryIndex >= 0 && categoryIndex < question.categories.length) {
                      handleItemClick(item, question.categories[categoryIndex]);
                    }
                  }
                }}
              >
                {item}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Alternative Selection for Mobile */}
      <div className="md:hidden space-y-3">
        <h4 className="font-medium text-gray-700">Quick Assignment:</h4>
        {getUnassignedItems().map((item) => (
          <div key={item} className="flex items-center gap-2">
            <span className="text-sm font-medium min-w-0 flex-1">{item}</span>
            <select
              className="px-2 py-1 border rounded text-sm"
              value={answer[item] || ''}
              onChange={(e) => handleItemClick(item, e.target.value)}
            >
              <option value="">Select category</option>
              {question.categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>

      {/* Progress Indicator */}
      <div className="text-sm text-gray-600">
        Progress: {Object.keys(answer).length} of {question.items.length} items categorized
      </div>
    </div>
  );
}
