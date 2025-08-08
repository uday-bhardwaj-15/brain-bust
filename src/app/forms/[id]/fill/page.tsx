'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Form, FormAnswer, Question } from '@/lib/types';

// Question renderers
import { CategorizeQuestionRenderer } from '@/components/questions/CategorizeQuestionRenderer';
import { ClozeQuestionRenderer } from '@/components/questions/ClozeQuestionRenderer';
import { ComprehensionQuestionRenderer } from '@/components/questions/ComprehensionQuestionRenderer';

export default function FormFillPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  
  const [form, setForm] = useState<Form | null>(null);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [timeSpent, setTimeSpent] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submissionResult, setSubmissionResult] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [startTime] = useState(Date.now());

  // Timer
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeSpent(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);

    return () => clearInterval(timer);
  }, [startTime]);

  // Fetch form
  useEffect(() => {
    if (!id) return;
    
    fetchForm();
  }, [id]);

  const fetchForm = async () => {
    try {
      const response = await fetch(`/api/forms/${id}`);
      const data = await response.json();
      
      if (data.success) {
        setForm(data.data);
      } else {
        toast.error('Form not found');
        router.push('/');
      }
    } catch (error) {
      toast.error('Failed to load form');
      router.push('/');
    } finally {
      setLoading(false);
    }
  };

  const updateAnswer = (questionId: string, answer: any) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: answer
    }));
  };

  const isQuestionAnswered = (question: Question) => {
    const answer = answers[question.id];
    if (!answer) return false;

    // Check based on question type
    if (question.type === 'categorize') {
      return Object.keys(answer).length > 0;
    } else if (question.type === 'cloze') {
      return Object.keys(answer).length > 0;
    } else if (question.type === 'comprehension') {
      return Object.keys(answer).length > 0;
    }

    return false;
  };

  const canGoNext = () => {
    if (!form) return false;
    const currentQuestion = form.questions[currentQuestionIndex];
    return !currentQuestion.required || isQuestionAnswered(currentQuestion);
  };

  const nextQuestion = () => {
    if (currentQuestionIndex < (form?.questions.length || 0) - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  };

  const prevQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const submitForm = async () => {
    if (!form) return;

    setIsSubmitting(true);
    try {
      const formAnswers: FormAnswer[] = Object.entries(answers).map(([questionId, answer]) => ({
        questionId,
        answer
      }));

      const response = await fetch('/api/responses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          formId: form._id,
          answers: formAnswers,
          timeSpent,
          submittedBy: `anonymous_${Date.now()}`
        })
      });

      const data = await response.json();
      
      if (data.success) {
        setSubmissionResult(data.data);
        setIsSubmitted(true);
        toast.success('Form submitted successfully!');
      } else {
        toast.error(data.error || 'Failed to submit form');
      }
    } catch (error) {
      toast.error('Failed to submit form');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading form...</p>
        </div>
      </div>
    );
  }

  if (!form) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Form Not Found</h2>
          <p className="text-gray-600 mb-4">The form you're looking for doesn't exist or has been removed.</p>
          <Button onClick={() => router.push('/')}>Go Back</Button>
        </div>
      </div>
    );
  }

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50 flex items-center justify-center">
        <Card className="w-full max-w-md mx-4">
          <CardHeader className="text-center">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <CardTitle className="text-2xl">Form Submitted!</CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-gray-600">
              Thank you for completing the form. Your responses have been recorded.
            </p>
            
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="p-3 bg-gray-50 rounded">
                <p className="font-medium">Time Spent</p>
                <p className="text-lg">{formatTime(timeSpent)}</p>
              </div>
              <div className="p-3 bg-gray-50 rounded">
                <p className="font-medium">Questions</p>
                <p className="text-lg">{form.questions.length}</p>
              </div>
            </div>

            {form.settings.showResults && submissionResult?.score !== undefined && (
              <div className="p-4 bg-blue-50 rounded-lg">
                <p className="font-medium text-blue-900">Your Score</p>
                <p className="text-2xl font-bold text-blue-600">
                  {Math.round(submissionResult.score * 100) / 100} points
                </p>
              </div>
            )}

            <Button onClick={() => router.push('/')} className="w-full">
              Close
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const currentQuestion = form.questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / form.questions.length) * 100;
  const timeLimit = form.settings.timeLimit ? form.settings.timeLimit * 60 : null;
  const timeRemaining = timeLimit ? Math.max(0, timeLimit - timeSpent) : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <div className="bg-white border-b shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-semibold text-gray-900">{form.title}</h1>
              {form.description && (
                <p className="text-sm text-gray-600">{form.description}</p>
              )}
            </div>
            <div className="flex items-center gap-4 text-sm text-gray-600">
              <div className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                {timeRemaining !== null ? (
                  <span className={timeRemaining < 300 ? 'text-red-600 font-medium' : ''}>
                    {formatTime(timeRemaining)} left
                  </span>
                ) : (
                  <span>{formatTime(timeSpent)}</span>
                )}
              </div>
              <Badge variant="outline">
                {currentQuestionIndex + 1} of {form.questions.length}
              </Badge>
            </div>
          </div>
          
          {/* Progress bar */}
          <div className="mt-3">
            <Progress value={progress} className="h-2" />
          </div>
        </div>
      </div>

      {/* Form Header Image */}
      {form.headerImage && (
        <div className="container mx-auto px-4 py-6">
          <img 
            src={form.headerImage} 
            alt="Form header" 
            className="w-full max-w-2xl mx-auto rounded-lg shadow-sm"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
        </div>
      )}

      {/* Main Content */}
      <div className="container mx-auto px-4 py-6">
        <div className="max-w-4xl mx-auto">
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-lg">
                    Question {currentQuestionIndex + 1}
                  </CardTitle>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge variant="secondary" className="text-xs">
                      {currentQuestion.type}
                    </Badge>
                    {currentQuestion.required && (
                      <Badge variant="destructive" className="text-xs">
                        Required
                      </Badge>
                    )}
                    <span className="text-xs text-gray-500">
                      {currentQuestion.points} point{currentQuestion.points !== 1 ? 's' : ''}
                    </span>
                  </div>
                </div>
              </div>
            </CardHeader>
            
            <CardContent className="space-y-6">
              {/* Question Content */}
              {currentQuestion.type === 'categorize' && (
                <CategorizeQuestionRenderer
                  question={currentQuestion}
                  answer={answers[currentQuestion.id] || {}}
                  onChange={(answer) => updateAnswer(currentQuestion.id, answer)}
                />
              )}
              
              {currentQuestion.type === 'cloze' && (
                <ClozeQuestionRenderer
                  question={currentQuestion}
                  answer={answers[currentQuestion.id] || {}}
                  onChange={(answer) => updateAnswer(currentQuestion.id, answer)}
                />
              )}
              
              {currentQuestion.type === 'comprehension' && (
                <ComprehensionQuestionRenderer
                  question={currentQuestion}
                  answer={answers[currentQuestion.id] || {}}
                  onChange={(answer) => updateAnswer(currentQuestion.id, answer)}
                />
              )}

              {/* Navigation */}
              <div className="flex items-center justify-between pt-6 border-t">
                <Button 
                  variant="outline" 
                  onClick={prevQuestion}
                  disabled={currentQuestionIndex === 0}
                >
                  Previous
                </Button>
                
                <div className="flex gap-2">
                  {currentQuestionIndex === form.questions.length - 1 ? (
                    <Button 
                      onClick={submitForm} 
                      disabled={!canGoNext() || isSubmitting}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      {isSubmitting ? 'Submitting...' : 'Submit Form'}
                    </Button>
                  ) : (
                    <Button 
                      onClick={nextQuestion}
                      disabled={!canGoNext()}
                    >
                      Next
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
