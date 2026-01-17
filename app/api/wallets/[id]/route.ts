import { NextRequest, NextResponse } from 'next/server';
import { walletOps } from '@/lib/db';

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const walletId = parseInt(id);

    if (isNaN(walletId)) {
      return NextResponse.json(
        { success: false, error: 'Invalid wallet ID' },
        { status: 400 }
      );
    }

    walletOps.remove(walletId);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const walletId = parseInt(id);

    if (isNaN(walletId)) {
      return NextResponse.json(
        { success: false, error: 'Invalid wallet ID' },
        { status: 400 }
      );
    }

    walletOps.toggle(walletId);
    const wallet = walletOps.getById(walletId);
    return NextResponse.json({ success: true, wallet });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
