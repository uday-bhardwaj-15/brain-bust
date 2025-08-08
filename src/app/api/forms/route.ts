import { NextRequest, NextResponse } from 'next/server';
import { DataAccess } from '@/lib/database';
import { ApiResponse, CreateFormRequest } from '@/lib/types';

// GET /api/forms - Get all forms
export async function GET() {
  try {
    const forms = await DataAccess.getAllForms();
    const storageInfo = DataAccess.getStorageInfo();
    
    const response: ApiResponse = {
      success: true,
      data: forms,
      meta: storageInfo
    };
    
    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching forms:', error);
    const response: ApiResponse = {
      success: false,
      error: 'Failed to fetch forms',
    };
    return NextResponse.json(response, { status: 500 });
  }
}

// POST /api/forms - Create new form
export async function POST(request: NextRequest) {
  try {
    const formData: CreateFormRequest = await request.json();
    const savedForm = await DataAccess.createForm(formData);

    const response: ApiResponse = {
      success: true,
      data: savedForm,
      message: 'Form created successfully',
    };
    
    return NextResponse.json(response, { status: 201 });
  } catch (error) {
    console.error('Error creating form:', error);
    const response: ApiResponse = {
      success: false,
      error: 'Failed to create form',
    };
    return NextResponse.json(response, { status: 500 });
  }
}
