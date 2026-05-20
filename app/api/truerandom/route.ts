import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const res = await fetch('https://qrng.anu.edu.au/API/jsonI.php?length=3&type=uint16');
    const data = await res.json();
    // Expected format: { type: 'uint16', length: number, data: number[] }
    if (data && Array.isArray(data.data)) {
      return NextResponse.json({ random: data.data });
    }
    return NextResponse.json({ error: 'Invalid response from QRNG' }, { status: 502 });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
