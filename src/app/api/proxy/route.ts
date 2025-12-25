// src/app/api/proxy/route.ts
import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { url, method, headers, data } = body;

    // Frontend se aaye headers array ko object mein badle
    const formattedHeaders: Record<string, string> = {};
    if (Array.isArray(headers)) {
      headers.forEach((h: { key: string; value: string }) => {
        if (h.key && h.value) formattedHeaders[h.key.trim()] = h.value.trim();
      });
    }

    // Node.js DNS resolution fix ke liye IP use karein
    const targetUrl = url.replace('localhost', '127.0.0.1');

    const response = await axios({
      url: targetUrl,
      method: method || 'GET',
      headers: formattedHeaders,
      data: method !== 'GET' ? data : undefined,
      validateStatus: () => true,
      timeout: 5000,
    });

    return NextResponse.json({
      status: response.status,
      statusText: response.statusText,
      data: response.data,
    });
  } catch (error: any) {
    // Empty {} ko fix karne ke liye error ke pieces extract karein
    const errorDetails = {
      message: error.message || 'Unknown error occurred',
      code: error.code || 'ERR_PROXY',
      response: error.response?.data || 'No response from target server',
    };

    console.error('Internal Proxy Error:', errorDetails);
    return NextResponse.json(errorDetails, { status: 500 });
  }
}
