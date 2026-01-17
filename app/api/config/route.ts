import { NextRequest, NextResponse } from 'next/server';
import { polymarketService } from '@/lib/polymarket';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { privateKey } = body;

    if (!privateKey) {
      return NextResponse.json(
        { success: false, error: 'Private key is required' },
        { status: 400 }
      );
    }

    await polymarketService.initializeClobClient(privateKey);
    return NextResponse.json({
      success: true,
      message: 'Trading wallet configured successfully'
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
