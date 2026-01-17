import { NextRequest, NextResponse } from 'next/server';
import { tradeOps } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const limit = parseInt(searchParams.get('limit') || '50');

    const trades = tradeOps.getRecent(limit);
    return NextResponse.json({ success: true, trades });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
