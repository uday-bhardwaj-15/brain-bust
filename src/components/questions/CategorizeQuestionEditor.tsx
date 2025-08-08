import React from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Plus, Trash2, Upload } from "lucide-react";
import { CategorizeQuestion } from "@/lib/types";

interface CategorizeQuestionEditorProps {
  question: CategorizeQuestion;
  onChange: (updates: Partial<CategorizeQuestion>) => void;
}

export function CategorizeQuestionEditor({
  question,
  onChange,
}: CategorizeQuestionEditorProps) {
  const addCategory = () => {
    const newCategory = `Category ${question.categories.length + 1}`;
    onChange({
      categories: [...question.categories, newCategory],
    });
  };

  const updateCategory = (index: number, value: string) => {
    const newCategories = [...question.categories];
    newCategories[index] = value;
    onChange({ categories: newCategories });
  };

  const removeCategory = (index: number) => {
    const categoryToRemove = question.categories[index];
    const newCategories = question.categories.filter((_, i) => i !== index);

    // Remove items mapped to this category
    const newMapping = { ...question.correctMapping };
    Object.keys(newMapping).forEach((item) => {
      if (newMapping[item] === categoryToRemove) {
        delete newMapping[item];
      }
    });

    onChange({
      categories: newCategories,
      correctMapping: newMapping,
    });
  };

  const addItem = () => {
    const newItem = `Item ${question.items.length + 1}`;
    onChange({
      items: [...question.items, newItem],
      correctMapping: {
        ...question.correctMapping,
        [newItem]: question.categories[0] || "",
      },
    });
  };

  const updateItem = (index: number, value: string) => {
    const oldItem = question.items[index];
    const newItems = [...question.items];
    newItems[index] = value;

    // Update mapping if item name changed
    const newMapping = { ...question.correctMapping };
    if (oldItem !== value && newMapping[oldItem]) {
      newMapping[value] = newMapping[oldItem];
      delete newMapping[oldItem];
    }

    onChange({
      items: newItems,
      correctMapping: newMapping,
    });
  };

  const removeItem = (index: number) => {
    const itemToRemove = question.items[index];
    const newItems = question.items.filter((_, i) => i !== index);

    // Remove from mapping
    const newMapping = { ...question.correctMapping };
    delete newMapping[itemToRemove];

    onChange({
      items: newItems,
      correctMapping: newMapping,
    });
  };

  const updateItemMapping = (item: string, category: string) => {
    onChange({
      correctMapping: {
        ...question.correctMapping,
        [item]: category,
      },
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

      {/* Categories */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <Label>Categories</Label>
          <Button variant="outline" size="sm" onClick={addCategory}>
            <Plus className="w-4 h-4 mr-2" />
            Add Category
          </Button>
        </div>
        <div className="space-y-2">
          {question.categories.map((category, index) => (
            <div key={index} className="flex gap-2">
              <Input
                value={category}
                onChange={(e) => updateCategory(index, e.target.value)}
                placeholder={`Category ${index + 1}`}
              />
              <Button
                variant="outline"
                size="sm"
                onClick={() => removeCategory(index)}
                disabled={question.categories.length <= 1}
                className="text-red-600 hover:text-red-700"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          ))}
        </div>
      </div>

      {/* Items */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <Label>Items to Categorize</Label>
          <Button variant="outline" size="sm" onClick={addItem}>
            <Plus className="w-4 h-4 mr-2" />
            Add Item
          </Button>
        </div>
        <div className="space-y-3">
          {question.items.map((item, index) => (
            <div key={index} className="p-3 border rounded-lg space-y-2">
              <div className="flex gap-2">
                <Input
                  value={item}
                  onChange={(e) => updateItem(index, e.target.value)}
                  placeholder={`Item ${index + 1}`}
                  className="flex-1"
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => removeItem(index)}
                  className="text-red-600 hover:text-red-700"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
              <div className="flex items-center gap-2">
                <Label className="text-sm">Correct Category:</Label>
                <select
                  value={question.correctMapping[item] || ""}
                  onChange={(e) => updateItemMapping(item, e.target.value)}
                  className="px-3 py-1 border rounded text-sm"
                >
                  <option value="">Select category</option>
                  {question.categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ))}
        </div>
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
          <p className="text-sm text-gray-600 mb-3">
            Drag and drop the items into the correct categories:
          </p>
          <div className="grid grid-cols-2 gap-4">
            {question.categories.map((category) => (
              <div
                key={category}
                className="border-2 border-dashed border-gray-300 p-3 rounded min-h-[100px]"
              >
                <h5 className="font-medium text-center mb-2">{category}</h5>
              </div>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {question.items.map((item) => (
              <div
                key={item}
                className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm cursor-move"
              >
                {item}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
