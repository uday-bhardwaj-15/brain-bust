import { NextRequest, NextResponse } from 'next/server';
import { DataAccess } from '@/lib/database';
import { ApiResponse } from '@/lib/types';

// POST /api/forms/[id]/duplicate - Duplicate form
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const savedForm = await DataAccess.duplicateForm(params.id);
    
    if (!savedForm) {
      const response: ApiResponse = {
        success: false,
        error: 'Form not found',
      };
      return NextResponse.json(response, { status: 404 });
    }

    const response: ApiResponse = {
      success: true,
      data: savedForm,
      message: 'Form duplicated successfully',
    };
    
    return NextResponse.json(response, { status: 201 });
  } catch (error) {
    console.error('Error duplicating form:', error);
    const response: ApiResponse = {
      success: false,
      error: 'Failed to duplicate form',
    };
    return NextResponse.json(response, { status: 500 });
  }
}
