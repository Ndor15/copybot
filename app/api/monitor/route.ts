import { NextRequest, NextResponse } from 'next/server';
import { walletMonitor } from '@/lib/monitor';

export async function GET() {
  try {
    const isActive = walletMonitor.isActive();
    return NextResponse.json({ success: true, isActive });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, interval } = body;

    if (action === 'start') {
      await walletMonitor.start();
      return NextResponse.json({ success: true, message: 'Monitor started' });
    } else if (action === 'stop') {
      walletMonitor.stop();
      return NextResponse.json({ success: true, message: 'Monitor stopped' });
    } else if (action === 'set_interval' && interval) {
      walletMonitor.setCheckInterval(interval);
      return NextResponse.json({ success: true, message: 'Interval updated' });
    } else {
      return NextResponse.json(
        { success: false, error: 'Invalid action' },
        { status: 400 }
      );
    }
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
