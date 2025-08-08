import { NextRequest, NextResponse } from 'next/server';
import { DataAccess } from '@/lib/database';
import { ApiResponse, CreateFormRequest } from '@/lib/types';

// GET /api/forms/[id] - Get single form by ID
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const form = await DataAccess.getFormById(params.id);
    
    if (!form) {
      const response: ApiResponse = {
        success: false,
        error: 'Form not found',
      };
      return NextResponse.json(response, { status: 404 });
    }

    const response: ApiResponse = {
      success: true,
      data: form,
    };
    
    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching form:', error);
    const response: ApiResponse = {
      success: false,
      error: 'Failed to fetch form',
    };
    return NextResponse.json(response, { status: 500 });
  }
}

// PUT /api/forms/[id] - Update form
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const updateData: Partial<CreateFormRequest> = await request.json();
    const updatedForm = await DataAccess.updateForm(params.id, updateData);

    if (!updatedForm) {
      const response: ApiResponse = {
        success: false,
        error: 'Form not found',
      };
      return NextResponse.json(response, { status: 404 });
    }

    const response: ApiResponse = {
      success: true,
      data: updatedForm,
      message: 'Form updated successfully',
    };
    
    return NextResponse.json(response);
  } catch (error) {
    console.error('Error updating form:', error);
    const response: ApiResponse = {
      success: false,
      error: 'Failed to update form',
    };
    return NextResponse.json(response, { status: 500 });
  }
}

// DELETE /api/forms/[id] - Delete form
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const deletedForm = await DataAccess.deleteForm(params.id);

    if (!deletedForm) {
      const response: ApiResponse = {
        success: false,
        error: 'Form not found',
      };
      return NextResponse.json(response, { status: 404 });
    }

    const response: ApiResponse = {
      success: true,
      message: 'Form deleted successfully',
    };
    
    return NextResponse.json(response);
  } catch (error) {
    console.error('Error deleting form:', error);
    const response: ApiResponse = {
      success: false,
      error: 'Failed to delete form',
    };
    return NextResponse.json(response, { status: 500 });
  }
}
