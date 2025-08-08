import React from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Plus, Trash2, Upload } from "lucide-react";
import { ComprehensionQuestion } from "@/lib/types";

interface ComprehensionQuestionEditorProps {
  question: ComprehensionQuestion;
  onChange: (updates: Partial<ComprehensionQuestion>) => void;
}

export function ComprehensionQuestionEditor({
  question,
  onChange,
}: ComprehensionQuestionEditorProps) {
  const addSubQuestion = () => {
    const newSubQuestion = {
      id: `subq_${Date.now()}`,
      question: "New question",
      type: "mcq" as const,
      options: ["Option 1", "Option 2", "Option 3"],
      correctAnswer: "Option 1",
    };

    onChange({
      questions: [...question.questions, newSubQuestion],
    });
  };

  const updateSubQuestion = (
    subQuestionId: string,
    updates: Partial<(typeof question.questions)[0]>,
  ) => {
    onChange({
      questions: question.questions.map((subQ) =>
        subQ.id === subQuestionId ? { ...subQ, ...updates } : subQ,
      ),
    });
  };

  const removeSubQuestion = (subQuestionId: string) => {
    onChange({
      questions: question.questions.filter((subQ) => subQ.id !== subQuestionId),
    });
  };

  const addOption = (subQuestionId: string) => {
    const subQuestion = question.questions.find((q) => q.id === subQuestionId);
    if (!subQuestion || !subQuestion.options) return;

    const newOption = `Option ${subQuestion.options.length + 1}`;
    updateSubQuestion(subQuestionId, {
      options: [...subQuestion.options, newOption],
    });
  };

  const updateOption = (
    subQuestionId: string,
    optionIndex: number,
    value: string,
  ) => {
    const subQuestion = question.questions.find((q) => q.id === subQuestionId);
    if (!subQuestion || !subQuestion.options) return;

    const newOptions = [...subQuestion.options];
    newOptions[optionIndex] = value;

    updateSubQuestion(subQuestionId, {
      options: newOptions,
      // Update correct answer if it was the old value
      correctAnswer:
        subQuestion.correctAnswer === subQuestion.options[optionIndex]
          ? value
          : subQuestion.correctAnswer,
    });
  };

  const removeOption = (subQuestionId: string, optionIndex: number) => {
    const subQuestion = question.questions.find((q) => q.id === subQuestionId);
    if (!subQuestion || !subQuestion.options || subQuestion.options.length <= 2)
      return;

    const optionToRemove = subQuestion.options[optionIndex];
    const newOptions = subQuestion.options.filter((_, i) => i !== optionIndex);

    updateSubQuestion(subQuestionId, {
      options: newOptions,
      // Reset correct answer if we removed it
      correctAnswer:
        subQuestion.correctAnswer === optionToRemove
          ? newOptions[0]
          : subQuestion.correctAnswer,
    });
  };

  return (
    <div className="space-y-6">
      {/* Basic Question Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2">
          <Label htmlFor="title">Question Title</Label>
          <Input
            id="title"
            value={question.title}
            onChange={(e) => onChange({ title: e.target.value })}
            placeholder="Enter question title"
            className="mt-1"
          />
        </div>

        <div className="md:col-span-2">
          <Label htmlFor="description">Description (optional)</Label>
          <Textarea
            id="description"
            value={question.description || ""}
            onChange={(e) => onChange({ description: e.target.value })}
            placeholder="Enter question description"
            className="mt-1"
          />
        </div>

        <div>
          <Label htmlFor="points">Points</Label>
          <Input
            id="points"
            type="number"
            value={question.points}
            onChange={(e) =>
              onChange({ points: parseInt(e.target.value) || 1 })
            }
            min={1}
            className="mt-1"
          />
        </div>

        <div className="flex items-center space-x-2">
          <Switch
            checked={question.required}
            onCheckedChange={(checked) => onChange({ required: checked })}
          />
          <Label>Required Question</Label>
        </div>
      </div>

      {/* Question Image */}
      <div>
        <Label>Question Image (optional)</Label>
        <div className="mt-1 flex gap-2">
          <Input
            value={question.image || ""}
            onChange={(e) => onChange({ image: e.target.value })}
            placeholder="Image URL "
          />
          {/* <Button variant="outline" size="sm">
            <Upload className="w-4 h-4 mr-2" />
            Upload
          </Button> */}
        </div>
        {question.image && (
          <div className="mt-2">
            <img
              src={question.image}
              alt="Question"
              className="max-w-xs rounded-lg border"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          </div>
        )}
      </div>

      {/* Comprehension Text */}
      <div>
        <Label htmlFor="comprehensionText">Reading Passage</Label>
        <Textarea
          id="comprehensionText"
          value={question.comprehensionText}
          onChange={(e) => onChange({ comprehensionText: e.target.value })}
          placeholder="Enter the reading passage that students will need to comprehend"
          className="mt-1 min-h-[150px]"
        />
      </div>

      {/* Sub Questions */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <Label>Comprehension Questions</Label>
          <Button variant="outline" size="sm" onClick={addSubQuestion}>
            <Plus className="w-4 h-4 mr-2" />
            Add Question
          </Button>
        </div>

        <div className="space-y-4">
          {question.questions.map((subQuestion, index) => (
            <div
              key={subQuestion.id}
              className="p-4 border rounded-lg space-y-4"
            >
              <div className="flex items-center justify-between">
                <h4 className="font-medium">Question {index + 1}</h4>
                <div className="flex items-center gap-2">
                  <select
                    value={subQuestion.type}
                    onChange={(e) =>
                      updateSubQuestion(subQuestion.id, {
                        type: e.target.value as "mcq" | "text",
                        ...(e.target.value === "text" && {
                          options: undefined,
                        }),
                      })
                    }
                    className="px-2 py-1 border rounded text-sm"
                  >
                    <option value="mcq">Multiple Choice</option>
                    <option value="text">Text Answer</option>
                  </select>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => removeSubQuestion(subQuestion.id)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {/* Question Text */}
              <div>
                <Label className="text-sm">Question Text</Label>
                <Input
                  value={subQuestion.question}
                  onChange={(e) =>
                    updateSubQuestion(subQuestion.id, {
                      question: e.target.value,
                    })
                  }
                  placeholder="Enter the question"
                  className="mt-1"
                />
              </div>

              {/* MCQ Options */}
              {subQuestion.type === "mcq" && subQuestion.options && (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Label className="text-sm">Answer Options</Label>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => addOption(subQuestion.id)}
                    >
                      <Plus className="w-3 h-3 mr-1" />
                      Add Option
                    </Button>
                  </div>

                  <div className="space-y-2">
                    {subQuestion.options.map((option, optionIndex) => (
                      <div
                        key={optionIndex}
                        className="flex gap-2 items-center"
                      >
                        <span className="text-sm min-w-[20px]">
                          {String.fromCharCode(65 + optionIndex)}.
                        </span>
                        <Input
                          value={option}
                          onChange={(e) =>
                            updateOption(
                              subQuestion.id,
                              optionIndex,
                              e.target.value,
                            )
                          }
                          placeholder={`Option ${String.fromCharCode(
                            65 + optionIndex,
                          )}`}
                          className="flex-1"
                        />
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            removeOption(subQuestion.id, optionIndex)
                          }
                          disabled={subQuestion.options!.length <= 2}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Correct Answer */}
              <div>
                <Label className="text-sm">Correct Answer</Label>
                {subQuestion.type === "mcq" && subQuestion.options ? (
                  <select
                    value={subQuestion.correctAnswer}
                    onChange={(e) =>
                      updateSubQuestion(subQuestion.id, {
                        correctAnswer: e.target.value,
                      })
                    }
                    className="mt-1 w-full px-3 py-2 border rounded"
                  >
                    {subQuestion.options.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                ) : (
                  <Input
                    value={subQuestion.correctAnswer}
                    onChange={(e) =>
                      updateSubQuestion(subQuestion.id, {
                        correctAnswer: e.target.value,
                      })
                    }
                    placeholder="Enter the correct answer"
                    className="mt-1"
                  />
                )}
              </div>
            </div>
          ))}
        </div>

        {question.questions.length === 0 && (
          <div className="text-center py-6 border-2 border-dashed border-gray-300 rounded-lg">
            <p className="text-gray-500 mb-3">No questions added yet</p>
            <Button variant="outline" onClick={addSubQuestion}>
              <Plus className="w-4 h-4 mr-2" />
              Add Your First Question
            </Button>
          </div>
        )}
      </div>

      {/* Preview */}
      <div className="border-t pt-4">
        <Label className="text-sm font-medium text-gray-600">Preview:</Label>
        <div className="mt-2 p-4 bg-gray-50 rounded-lg">
          <h4 className="font-medium mb-2">{question.title}</h4>
          {question.description && (
            <p className="text-sm text-gray-600 mb-3">{question.description}</p>
          )}
          {question.image && (
            <img
              src={question.image}
              alt="Question"
              className="max-w-xs rounded mb-3"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          )}

          {/* Reading Passage */}
          <div className="mb-4">
            <h5 className="font-medium mb-2">Reading Passage:</h5>
            <div className="p-3 bg-white rounded border">
              <p className="leading-relaxed whitespace-pre-wrap">
                {question.comprehensionText}
              </p>
            </div>
          </div>

          {/* Questions */}
          {question.questions.length > 0 && (
            <div className="space-y-4">
              <h5 className="font-medium">Questions:</h5>
              {question.questions.map((subQuestion, index) => (
                <div
                  key={subQuestion.id}
                  className="p-3 bg-white rounded border"
                >
                  <p className="font-medium mb-2">
                    {index + 1}. {subQuestion.question}
                  </p>
                  {subQuestion.type === "mcq" && subQuestion.options ? (
                    <div className="space-y-1">
                      {subQuestion.options.map((option, optionIndex) => (
                        <label
                          key={option}
                          className="flex items-center gap-2 text-sm"
                        >
                          <input
                            type="radio"
                            name={`preview-${subQuestion.id}`}
                            className="w-3 h-3"
                          />
                          <span>
                            {String.fromCharCode(65 + optionIndex)}. {option}
                          </span>
                        </label>
                      ))}
                    </div>
                  ) : (
                    <input
                      type="text"
                      placeholder="Type your answer here..."
                      className="w-full px-3 py-2 border rounded text-sm"
                      disabled
                    />
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
