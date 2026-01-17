import { NextRequest, NextResponse } from 'next/server';
import { walletOps } from '@/lib/db';
import { ethers } from 'ethers';

export async function GET() {
  try {
    const wallets = walletOps.getAll();
    return NextResponse.json({ success: true, wallets });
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
    const { address, label } = body;

    if (!address) {
      return NextResponse.json(
        { success: false, error: 'Address is required' },
        { status: 400 }
      );
    }

    // Validate address
    if (!ethers.isAddress(address)) {
      return NextResponse.json(
        { success: false, error: 'Invalid Ethereum address' },
        { status: 400 }
      );
    }

    // Check if wallet already exists
    const existing = walletOps.getByAddress(address);
    if (existing) {
      return NextResponse.json(
        { success: false, error: 'Wallet already tracked' },
        { status: 400 }
      );
    }

    const wallet = walletOps.add(address, label);
    return NextResponse.json({ success: true, wallet }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
