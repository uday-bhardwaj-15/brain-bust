import { NextRequest, NextResponse } from 'next/server';
import { DataAccess } from '@/lib/database';
import { ApiResponse } from '@/lib/types';

// GET /api/forms/[id]/responses - Get all responses for a form
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const responses = await DataAccess.getFormResponses(params.id);

    const response: ApiResponse = {
      success: true,
      data: responses,
    };
    
    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching responses:', error);
    const response: ApiResponse = {
      success: false,
      error: 'Failed to fetch responses',
    };
    return NextResponse.json(response, { status: 500 });
  }
}
