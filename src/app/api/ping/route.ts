import { NextResponse } from 'next/server';
import { DataAccess } from '@/lib/database';

// GET /api/ping - Health check
export async function GET() {
  try {
    const ping = process.env.PING_MESSAGE ?? "Form Builder API is running!";
    const storageInfo = DataAccess.getStorageInfo();
    
    return NextResponse.json({ 
      message: ping,
      storage: storageInfo,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Health check failed' },
      { status: 500 }
    );
  }
}
