import { NextRequest, NextResponse } from 'next/server';
import { getTechniqueDetails } from '@/ai/flows/get-technique-details';

// In /app/api/technique/route.ts
// In /app/api/technique/route.ts
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    console.log('Received body:', body); // Add this
    
    const { techniqueName } = body;
    
    if (!techniqueName) {
      console.log('Missing techniqueName'); // Add this
      return NextResponse.json({ error: 'Technique name is required' }, { status: 400 });
    }

    const details = await getTechniqueDetails({ techniqueName });
    return NextResponse.json(details);
    
  } catch (error) {
    console.error('API route error:', error);
    return NextResponse.json({ error: 'Failed to fetch technique details' }, { status: 500 });
  }
}
