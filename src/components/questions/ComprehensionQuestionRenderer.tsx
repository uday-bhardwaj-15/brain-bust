import React from 'react';
import { ComprehensionQuestion } from '@/lib/types';

interface ComprehensionQuestionRendererProps {
  question: ComprehensionQuestion;
  answer: Record<string, string>;
  onChange: (answer: Record<string, string>) => void;
}

export function ComprehensionQuestionRenderer({ question, answer, onChange }: ComprehensionQuestionRendererProps) {
  const updateAnswer = (subQuestionId: string, value: string) => {
    const newAnswer = { ...answer };
    newAnswer[subQuestionId] = value;
    onChange(newAnswer);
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
          📝 <strong>Instructions:</strong> Read the passage carefully and answer the questions that follow. 
          Make sure to base your answers on the information provided in the text.
        </p>
      </div>

      {/* Reading Passage */}
      <div className="bg-white border-l-4 border-l-blue-500 rounded-lg p-6 shadow-sm">
        <h4 className="font-medium text-gray-900 mb-3 flex items-center">
          📖 Reading Passage
        </h4>
        <div className="prose prose-sm max-w-none">
          <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
            {question.comprehensionText}
          </p>
        </div>
      </div>

      {/* Questions */}
      <div className="space-y-6">
        <h4 className="font-medium text-gray-900 border-b pb-2">
          Questions ({question.questions.length})
        </h4>
        
        {question.questions.map((subQuestion, index) => (
          <div key={subQuestion.id} className="bg-gray-50 rounded-lg p-4 space-y-3">
            <div className="flex items-start gap-3">
              <span className="bg-blue-100 text-blue-800 font-medium px-2 py-1 rounded text-sm min-w-[28px] text-center">
                {index + 1}
              </span>
              <p className="font-medium text-gray-900 flex-1">{subQuestion.question}</p>
            </div>

            {/* Multiple Choice Options */}
            {subQuestion.type === 'mcq' && subQuestion.options && (
              <div className="ml-11 space-y-2">
                {subQuestion.options.map((option, optionIndex) => (
                  <label
                    key={option}
                    className="flex items-center gap-3 p-3 bg-white rounded border cursor-pointer hover:bg-blue-50 transition-colors"
                  >
                    <input
                      type="radio"
                      name={`question-${subQuestion.id}`}
                      value={option}
                      checked={answer[subQuestion.id] === option}
                      onChange={(e) => updateAnswer(subQuestion.id, e.target.value)}
                      className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="font-medium text-gray-600 min-w-[20px]">
                      {String.fromCharCode(65 + optionIndex)}.
                    </span>
                    <span className="text-gray-700">{option}</span>
                  </label>
                ))}
              </div>
            )}

            {/* Text Answer */}
            {subQuestion.type === 'text' && (
              <div className="ml-11">
                <textarea
                  value={answer[subQuestion.id] || ''}
                  onChange={(e) => updateAnswer(subQuestion.id, e.target.value)}
                  placeholder="Type your answer here..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 min-h-[80px] resize-y"
                />
              </div>
            )}

            {/* Answer Status */}
            <div className="ml-11 text-sm">
              {answer[subQuestion.id] ? (
                <span className="text-green-600 flex items-center gap-1">
                  <span className="w-4 h-4 bg-green-600 text-white rounded-full flex items-center justify-center text-xs">✓</span>
                  Answered
                </span>
              ) : (
                <span className="text-gray-500">Not answered</span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Progress Indicator */}
      <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
        <span className="text-sm text-blue-800">
          Progress: {Object.keys(answer).length} of {question.questions.length} questions answered
        </span>
        <div className="flex gap-1">
          {question.questions.map((subQuestion, index) => (
            <div
              key={subQuestion.id}
              className={`w-3 h-3 rounded-full ${
                answer[subQuestion.id] 
                  ? 'bg-green-500' 
                  : 'bg-gray-300'
              }`}
              title={`Question ${index + 1}: ${answer[subQuestion.id] ? 'Answered' : 'Not answered'}`}
            />
          ))}
        </div>
      </div>

      {/* Quick Navigation */}
      <div className="bg-white border rounded-lg p-4">
        <h5 className="font-medium text-gray-900 mb-3">Quick Navigation</h5>
        <div className="flex flex-wrap gap-2">
          {question.questions.map((subQuestion, index) => (
            <button
              key={subQuestion.id}
              onClick={() => {
                const element = document.querySelector(`[name="question-${subQuestion.id}"]`) || 
                              document.querySelector(`textarea[placeholder*="Type your answer"]`);
                if (element) {
                  element.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
              }}
              className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                answer[subQuestion.id]
                  ? 'bg-green-100 text-green-800 border border-green-300'
                  : 'bg-gray-100 text-gray-700 border border-gray-300 hover:bg-gray-200'
              }`}
            >
              Q{index + 1}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
