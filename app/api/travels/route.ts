import { NextResponse } from 'next/server';
import { getAllTravelsWithTags } from '@/lib/queries';

/**
 * GET /api/travels
 * 获取旅行列表（带标签）
 */
export async function GET() {
  try {
    const travels = getAllTravelsWithTags('published');

    return NextResponse.json({
      data: travels,
      count: travels.length,
      error: null,
    }, { status: 200 });

  } catch (error) {
    console.error('[API Error] GET /api/travels:', error);

    return NextResponse.json({
      data: null,
      error: error instanceof Error ? error.message : 'Internal server error',
    }, { status: 500 });
  }
}
