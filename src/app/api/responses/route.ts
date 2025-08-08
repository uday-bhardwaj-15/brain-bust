import { NextRequest, NextResponse } from 'next/server';
import { DataAccess } from '@/lib/database';
import { ApiResponse, SubmitResponseRequest } from '@/lib/types';

// POST /api/responses - Submit form response
export async function POST(request: NextRequest) {
  try {
    const responseData: SubmitResponseRequest = await request.json();
    
    // Verify form exists
    const form = await DataAccess.getFormById(responseData.formId);
    if (!form) {
      const response: ApiResponse = {
        success: false,
        error: 'Form not found',
      };
      return NextResponse.json(response, { status: 404 });
    }

    // Calculate score if possible
    let score = 0;
    for (const answer of responseData.answers) {
      const question = form.questions.find((q: any) => q.id === answer.questionId);
      if (question) {
        // Simple scoring logic - can be enhanced
        if (question.type === 'categorize') {
          // Check if mapping is correct
          const userAnswer = answer.answer as Record<string, string>;
          const correctMapping = question.correctMapping as any;
          let correctAnswers = 0;
          for (const [item, category] of Object.entries(userAnswer)) {
            if (correctMapping[item] === category) {
              correctAnswers++;
            }
          }
          score += (correctAnswers / Object.keys(correctMapping).length) * question.points;
        } else if (question.type === 'cloze') {
          const userAnswers = answer.answer as Record<string, string>;
          let correctAnswers = 0;
          for (const blank of question.blanks) {
            if (userAnswers[blank.id] === blank.correctAnswer) {
              correctAnswers++;
            }
          }
          score += (correctAnswers / question.blanks.length) * question.points;
        } else if (question.type === 'comprehension') {
          const userAnswers = answer.answer as Record<string, string>;
          let correctAnswers = 0;
          for (const subQuestion of question.questions) {
            if (userAnswers[subQuestion.id] === subQuestion.correctAnswer) {
              correctAnswers++;
            }
          }
          score += (correctAnswers / question.questions.length) * question.points;
        }
      }
    }

    const responsePayload = {
      formId: responseData.formId,
      submittedBy: responseData.submittedBy || 'anonymous',
      answers: responseData.answers,
      score: score,
      timeSpent: responseData.timeSpent || 0,
    };

    const savedResponse = await DataAccess.createResponse(responsePayload);

    const response: ApiResponse = {
      success: true,
      data: {
        ...savedResponse,
        score: form.settings.showResults ? score : undefined,
      },
      message: 'Response submitted successfully',
    };
    
    return NextResponse.json(response, { status: 201 });
  } catch (error) {
    console.error('Error submitting response:', error);
    const response: ApiResponse = {
      success: false,
      error: 'Failed to submit response',
    };
    return NextResponse.json(response, { status: 500 });
  }
}
