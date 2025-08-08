import React from 'react';
import { ClozeQuestion } from '@/lib/types';

interface ClozeQuestionRendererProps {
  question: ClozeQuestion;
  answer: Record<string, string>;
  onChange: (answer: Record<string, string>) => void;
}

export function ClozeQuestionRenderer({ question, answer, onChange }: ClozeQuestionRendererProps) {
  const updateBlankAnswer = (blankId: string, value: string) => {
    const newAnswer = { ...answer };
    newAnswer[blankId] = value;
    onChange(newAnswer);
  };

  const renderPassageWithBlanks = () => {
    let passage = question.passage;
    let blankIndex = 0;

    // Replace each _____ with a numbered blank selector
    while (passage.includes('_____') && blankIndex < question.blanks.length) {
      const blank = question.blanks[blankIndex];
      const blankElement = `[BLANK_${blank.id}]`;
      passage = passage.replace('_____', blankElement);
      blankIndex++;
    }

    // Split the passage and insert interactive blanks
    const parts = passage.split(/(\[BLANK_[^\]]+\])/);
    
    return parts.map((part, index) => {
      const blankMatch = part.match(/\[BLANK_([^\]]+)\]/);
      if (blankMatch) {
        const blankId = blankMatch[1];
        const blank = question.blanks.find(b => b.id === blankId);
        if (!blank) return part;

        return (
          <select
            key={index}
            value={answer[blankId] || ''}
            onChange={(e) => updateBlankAnswer(blankId, e.target.value)}
            className="mx-1 px-2 py-1 border border-blue-300 rounded bg-blue-50 text-blue-900 font-medium min-w-[120px] focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Choose...</option>
            {blank.options.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        );
      }
      return <span key={index}>{part}</span>;
    });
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
          📝 <strong>Instructions:</strong> Read the passage below and select the most appropriate word 
          for each blank from the dropdown options.
        </p>
      </div>

      {/* Passage with Interactive Blanks */}
      <div className="bg-white border rounded-lg p-6">
        <div className="text-gray-900 leading-relaxed text-base">
          {renderPassageWithBlanks()}
        </div>
      </div>

      {/* Alternative Input for Mobile/Better UX */}
      <div className="space-y-4">
        <h4 className="font-medium text-gray-700">Fill in the blanks:</h4>
        {question.blanks.map((blank, index) => (
          <div key={blank.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
            <span className="font-medium text-gray-700 min-w-[80px]">
              Blank {index + 1}:
            </span>
            <select
              value={answer[blank.id] || ''}
              onChange={(e) => updateBlankAnswer(blank.id, e.target.value)}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Select an option...</option>
              {blank.options.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            {answer[blank.id] && (
              <span className="text-green-600 text-sm">✓</span>
            )}
          </div>
        ))}
      </div>

      {/* Progress Indicator */}
      <div className="text-sm text-gray-600">
        Progress: {Object.keys(answer).length} of {question.blanks.length} blanks completed
      </div>

      {/* Passage Preview (Read-only for reference) */}
      <div className="border-t pt-4">
        <details className="cursor-pointer">
          <summary className="text-sm font-medium text-gray-600 hover:text-gray-800">
            📖 Show passage with current answers
          </summary>
          <div className="mt-2 p-3 bg-gray-100 rounded-lg text-sm">
            <div className="text-gray-700 leading-relaxed">
              {question.passage.split('_____').map((part, index) => {
                if (index === question.passage.split('_____').length - 1) {
                  return <span key={index}>{part}</span>;
                }
                
                const blank = question.blanks[index];
                const selectedAnswer = blank && answer[blank.id] ? answer[blank.id] : '___';
                
                return (
                  <span key={index}>
                    {part}
                    <span className="bg-yellow-200 px-1 rounded font-medium">
                      {selectedAnswer}
                    </span>
                  </span>
                );
              })}
            </div>
          </div>
        </details>
      </div>
    </div>
  );
}
