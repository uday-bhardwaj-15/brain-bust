import React from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Plus, Trash2, Upload } from "lucide-react";
import { ClozeQuestion } from "@/lib/types";

interface ClozeQuestionEditorProps {
  question: ClozeQuestion;
  onChange: (updates: Partial<ClozeQuestion>) => void;
}

export function ClozeQuestionEditor({
  question,
  onChange,
}: ClozeQuestionEditorProps) {
  const addBlank = () => {
    const newBlank = {
      id: `blank_${Date.now()}`,
      options: ["Option 1", "Option 2", "Option 3"],
      correctAnswer: "Option 1",
    };

    onChange({
      blanks: [...question.blanks, newBlank],
    });
  };

  const updateBlank = (
    blankId: string,
    updates: Partial<(typeof question.blanks)[0]>,
  ) => {
    onChange({
      blanks: question.blanks.map((blank) =>
        blank.id === blankId ? { ...blank, ...updates } : blank,
      ),
    });
  };

  const removeBlank = (blankId: string) => {
    onChange({
      blanks: question.blanks.filter((blank) => blank.id !== blankId),
    });
  };

  const addOption = (blankId: string) => {
    const blank = question.blanks.find((b) => b.id === blankId);
    if (!blank) return;

    const newOption = `Option ${blank.options.length + 1}`;
    updateBlank(blankId, {
      options: [...blank.options, newOption],
    });
  };

  const updateOption = (
    blankId: string,
    optionIndex: number,
    value: string,
  ) => {
    const blank = question.blanks.find((b) => b.id === blankId);
    if (!blank) return;

    const newOptions = [...blank.options];
    newOptions[optionIndex] = value;

    updateBlank(blankId, {
      options: newOptions,
      // Update correct answer if it was the old value
      correctAnswer:
        blank.correctAnswer === blank.options[optionIndex]
          ? value
          : blank.correctAnswer,
    });
  };

  const removeOption = (blankId: string, optionIndex: number) => {
    const blank = question.blanks.find((b) => b.id === blankId);
    if (!blank || blank.options.length <= 2) return;

    const optionToRemove = blank.options[optionIndex];
    const newOptions = blank.options.filter((_, i) => i !== optionIndex);

    updateBlank(blankId, {
      options: newOptions,
      // Reset correct answer if we removed it
      correctAnswer:
        blank.correctAnswer === optionToRemove
          ? newOptions[0]
          : blank.correctAnswer,
    });
  };

  const renderPassageWithBlanks = (
    passage: string,
    blanks: typeof question.blanks,
  ) => {
    let result = passage;
    blanks.forEach((blank, index) => {
      const placeholder = `_____`;
      const blankNumber = index + 1;
      result = result.replace("_____", `[Blank ${blankNumber}]`);
    });
    return result;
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

      {/* Passage */}
      <div>
        <Label htmlFor="passage">Passage Text</Label>
        <Textarea
          id="passage"
          value={question.passage}
          onChange={(e) => onChange({ passage: e.target.value })}
          placeholder="Enter the passage text. Use _____ to indicate where blanks should be placed."
          className="mt-1 min-h-[120px]"
        />
        <p className="text-sm text-gray-500 mt-1">
          Use _____ (5 underscores) to mark where blanks should appear in the
          text.
        </p>
      </div>

      {/* Blanks Configuration */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <Label>Blanks Configuration</Label>
          <Button variant="outline" size="sm" onClick={addBlank}>
            <Plus className="w-4 h-4 mr-2" />
            Add Blank
          </Button>
        </div>

        <div className="space-y-4">
          {question.blanks.map((blank, blankIndex) => (
            <div key={blank.id} className="p-4 border rounded-lg space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-medium">Blank {blankIndex + 1}</h4>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => removeBlank(blank.id)}
                  className="text-red-600 hover:text-red-700"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>

              {/* Options */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <Label className="text-sm">Answer Options</Label>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => addOption(blank.id)}
                  >
                    <Plus className="w-3 h-3 mr-1" />
                    Add Option
                  </Button>
                </div>

                <div className="space-y-2">
                  {blank.options.map((option, optionIndex) => (
                    <div key={optionIndex} className="flex gap-2 items-center">
                      <Input
                        value={option}
                        onChange={(e) =>
                          updateOption(blank.id, optionIndex, e.target.value)
                        }
                        placeholder={`Option ${optionIndex + 1}`}
                        className="flex-1"
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => removeOption(blank.id, optionIndex)}
                        disabled={blank.options.length <= 2}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Correct Answer */}
              <div>
                <Label className="text-sm">Correct Answer</Label>
                <select
                  value={blank.correctAnswer}
                  onChange={(e) =>
                    updateBlank(blank.id, { correctAnswer: e.target.value })
                  }
                  className="mt-1 w-full px-3 py-2 border rounded"
                >
                  {blank.options.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ))}
        </div>

        {question.blanks.length === 0 && (
          <div className="text-center py-6 border-2 border-dashed border-gray-300 rounded-lg">
            <p className="text-gray-500 mb-3">No blanks configured yet</p>
            <Button variant="outline" onClick={addBlank}>
              <Plus className="w-4 h-4 mr-2" />
              Add Your First Blank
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
          <div className="mb-4">
            <p className="text-sm text-gray-600 mb-2">
              Fill in the blanks with the correct options:
            </p>
            <div className="p-3 bg-white rounded border">
              <p className="leading-relaxed">
                {renderPassageWithBlanks(question.passage, question.blanks)}
              </p>
            </div>
          </div>

          {question.blanks.length > 0 && (
            <div className="space-y-3">
              {question.blanks.map((blank, index) => (
                <div key={blank.id} className="flex items-center gap-3">
                  <span className="text-sm font-medium">
                    Blank {index + 1}:
                  </span>
                  <select className="px-3 py-1 border rounded text-sm">
                    <option value="">Select an option</option>
                    {blank.options.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
