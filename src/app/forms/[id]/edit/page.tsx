"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import {
  Plus,
  Save,
  Eye,
  Settings,
  Upload,
  Image,
  Trash2,
  Copy,
  Edit3,
  Share2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Form, Question, QuestionType, FormSettings } from "@/lib/types";

// Question Type Components
import { CategorizeQuestionEditor } from "@/components/questions/CategorizeQuestionEditor";
import { ClozeQuestionEditor } from "@/components/questions/ClozeQuestionEditor";
import { ComprehensionQuestionEditor } from "@/components/questions/ComprehensionQuestionEditor";

export default function EditFormPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [currentForm, setCurrentForm] = useState<Form | null>(null);
  const [showNewQuestionDialog, setShowNewQuestionDialog] = useState(false);
  const [selectedQuestionType, setSelectedQuestionType] =
    useState<QuestionType>("categorize");
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  // Fetch form on component mount
  useEffect(() => {
    if (!id) return;
    fetchForm();
  }, [id]);

  const fetchForm = async () => {
    try {
      const response = await fetch(`/api/forms/${id}`);
      const data = await response.json();
      if (data.success) {
        setCurrentForm(data.data);
      } else {
        toast.error("Form not found");
        router.push("/");
      }
    } catch (error) {
      toast.error("Failed to fetch form");
      router.push("/");
    } finally {
      setInitialLoading(false);
    }
  };

  const saveForm = async () => {
    if (!currentForm) return;

    setLoading(true);
    try {
      const response = await fetch(`/api/forms/${currentForm._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(currentForm),
      });

      const data = await response.json();
      if (data.success) {
        toast.success("Form updated!");
        setCurrentForm(data.data);
      } else {
        toast.error(data.error || "Failed to save form");
      }
    } catch (error) {
      toast.error("Failed to save form");
    }
    setLoading(false);
  };

  const addQuestion = (type: QuestionType) => {
    if (!currentForm) return;

    const newQuestion: Question = {
      id: `q_${Date.now()}`,
      type,
      title: `New ${type.charAt(0).toUpperCase() + type.slice(1)} Question`,
      description: "",
      required: true,
      points: 1,
      // Type-specific defaults
      ...(type === "categorize" && {
        categories: ["Category 1", "Category 2"],
        items: ["Item 1", "Item 2"],
        correctMapping: { "Item 1": "Category 1", "Item 2": "Category 2" },
      }),
      ...(type === "cloze" && {
        passage: "This is a sample passage with _____ blanks.",
        blanks: [
          {
            id: "blank1",
            options: ["option1", "option2"],
            correctAnswer: "option1",
          },
        ],
      }),
      ...(type === "comprehension" && {
        comprehensionText: "Read the passage below and answer the questions.",
        questions: [
          {
            id: "comp1",
            question: "What is the main idea?",
            type: "mcq",
            options: ["Option 1", "Option 2"],
            correctAnswer: "Option 1",
          },
        ],
      }),
    } as Question;

    setCurrentForm({
      ...currentForm,
      questions: [...currentForm.questions, newQuestion],
    });
    setShowNewQuestionDialog(false);
  };

  const updateQuestion = (questionId: string, updates: Partial<Question>) => {
    if (!currentForm) return;

    setCurrentForm({
      ...currentForm,
      questions: currentForm.questions.map((q) => {
        if (q.id !== questionId) return q;
        // Type guard for categorize
        if (q.type === "categorize") {
          return { ...q, ...(updates as Partial<typeof q>) };
        }
        // Type guard for cloze
        if (q.type === "cloze") {
          return { ...q, ...(updates as Partial<typeof q>) };
        }
        // Type guard for comprehension
        if (q.type === "comprehension") {
          return { ...q, ...(updates as Partial<typeof q>) };
        }
        return q;
      }),
    });
  };

  const deleteQuestion = (questionId: string) => {
    if (!currentForm) return;

    setCurrentForm({
      ...currentForm,
      questions: currentForm.questions.filter((q) => q.id !== questionId),
    });
  };

  const previewForm = () => {
    if (!currentForm?._id) {
      toast.error("Please save the form first");
      return;
    }
    window.open(`/forms/${currentForm._id}/fill`, "_blank");
  };

  const shareForm = () => {
    if (!currentForm?._id) {
      toast.error("Please save the form first");
      return;
    }
    const url = `${window.location.origin}/forms/${currentForm._id}/fill`;
    navigator.clipboard
      .writeText(url)
      .then(() => {
        toast.success("Form URL copied to clipboard!");
      })
      .catch(() => {
        toast.error("Failed to copy URL");
      });
  };

  if (initialLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading form...</p>
        </div>
      </div>
    );
  }

  if (!currentForm) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-4">Form not found</p>
          <Button onClick={() => router.push("/")}>Go Back</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="border-b bg-white">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" onClick={() => router.push("/")}>
                ← Back to Forms
              </Button>
              <div>
                <h1 className="text-xl font-semibold">{currentForm?.title}</h1>
                <p className="text-sm text-gray-500">
                  {currentForm?.questions.length || 0} questions
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={previewForm}>
                <Eye className="w-4 h-4 mr-2" />
                Preview
              </Button>
              <Button variant="outline" size="sm" onClick={shareForm}>
                <Share2 className="w-4 h-4 mr-2" />
                Share
              </Button>
              <Button onClick={saveForm} disabled={loading} size="sm">
                <Save className="w-4 h-4 mr-2" />
                {loading ? "Saving..." : "Save"}
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6">
        <Tabs defaultValue="editor" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="editor">Form Editor</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="editor" className="space-y-6">
            {/* Form Header */}
            <Card>
              <CardHeader>
                <CardTitle>Form Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="title">Form Title</Label>
                  <Input
                    id="title"
                    value={currentForm?.title || ""}
                    onChange={(e) =>
                      setCurrentForm({
                        ...currentForm,
                        title: e.target.value,
                      })
                    }
                    placeholder="Enter form title"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={currentForm?.description || ""}
                    onChange={(e) =>
                      setCurrentForm({
                        ...currentForm,
                        description: e.target.value,
                      })
                    }
                    placeholder="Enter form description"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>Header Image</Label>
                  <div className="mt-1 flex gap-2">
                    <Input
                      value={currentForm?.headerImage || ""}
                      onChange={(e) =>
                        setCurrentForm({
                          ...currentForm,
                          headerImage: e.target.value,
                        })
                      }
                      placeholder="Image URL "
                    />
                    {/* <Button variant="outline" size="sm">
                      <Upload className="w-4 h-4 mr-2" />
                      Upload
                    </Button> */}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Questions */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Questions</h3>
                <Dialog
                  open={showNewQuestionDialog}
                  onOpenChange={setShowNewQuestionDialog}
                >
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="w-4 h-4 mr-2" />
                      Add Question
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Add New Question</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label>Question Type</Label>
                        <Select
                          value={selectedQuestionType}
                          onValueChange={(value: QuestionType) =>
                            setSelectedQuestionType(value)
                          }
                        >
                          <SelectTrigger className="mt-1">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="categorize">
                              Categorize
                            </SelectItem>
                            <SelectItem value="cloze">Cloze</SelectItem>
                            <SelectItem value="comprehension">
                              Comprehension
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <Button
                        onClick={() => addQuestion(selectedQuestionType)}
                        className="w-full"
                      >
                        Add Question
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>

              {currentForm?.questions.map((question, index) => (
                <Card
                  key={question.id}
                  className="border-l-4 border-l-blue-500"
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">{question.type}</Badge>
                        <span className="text-sm text-gray-500">
                          Question {index + 1}
                        </span>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteQuestion(question.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {question.type === "categorize" && (
                      <CategorizeQuestionEditor
                        question={question}
                        onChange={(updates) =>
                          updateQuestion(question.id, updates)
                        }
                      />
                    )}
                    {question.type === "cloze" && (
                      <ClozeQuestionEditor
                        question={question}
                        onChange={(updates) =>
                          updateQuestion(question.id, updates)
                        }
                      />
                    )}
                    {question.type === "comprehension" && (
                      <ComprehensionQuestionEditor
                        question={question}
                        onChange={(updates) =>
                          updateQuestion(question.id, updates)
                        }
                      />
                    )}
                  </CardContent>
                </Card>
              ))}

              {currentForm?.questions.length === 0 && (
                <div className="text-center py-8 border-2 border-dashed border-gray-300 rounded-lg">
                  <p className="text-gray-500 mb-4">No questions added yet</p>
                  <Button onClick={() => setShowNewQuestionDialog(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Your First Question
                  </Button>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="settings" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Form Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Public Form</Label>
                    <p className="text-sm text-gray-500">
                      Allow anyone to access this form
                    </p>
                  </div>
                  <Switch
                    checked={currentForm?.settings.isPublic || false}
                    onCheckedChange={(checked) =>
                      setCurrentForm({
                        ...currentForm,
                        settings: {
                          ...currentForm.settings,
                          isPublic: checked,
                        },
                      })
                    }
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Multiple Submissions</Label>
                    <p className="text-sm text-gray-500">
                      Allow users to submit multiple times
                    </p>
                  </div>
                  <Switch
                    checked={
                      currentForm?.settings.allowMultipleSubmissions || false
                    }
                    onCheckedChange={(checked) =>
                      setCurrentForm({
                        ...currentForm,
                        settings: {
                          ...currentForm.settings,
                          allowMultipleSubmissions: checked,
                        },
                      })
                    }
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Show Results</Label>
                    <p className="text-sm text-gray-500">
                      Display scores to users after submission
                    </p>
                  </div>
                  <Switch
                    checked={currentForm?.settings.showResults || false}
                    onCheckedChange={(checked) =>
                      setCurrentForm({
                        ...currentForm,
                        settings: {
                          ...currentForm.settings,
                          showResults: checked,
                        },
                      })
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="timeLimit">Time Limit (minutes)</Label>
                  <Input
                    id="timeLimit"
                    type="number"
                    value={currentForm?.settings.timeLimit || ""}
                    onChange={(e) =>
                      setCurrentForm({
                        ...currentForm,
                        settings: {
                          ...currentForm.settings,
                          timeLimit: e.target.value
                            ? parseInt(e.target.value)
                            : undefined,
                        },
                      })
                    }
                    placeholder="No time limit"
                    className="mt-1"
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
