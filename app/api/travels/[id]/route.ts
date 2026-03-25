import { NextResponse } from 'next/server';
import { getTravelWithTags } from '@/lib/queries';

/**
 * GET /api/travels/[id]
 * 获取单条旅行详情（带标签）
 */
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id, 10);

    // 参数校验
    if (isNaN(id) || id <= 0) {
      return NextResponse.json({
        data: null,
        error: 'Invalid travel ID',
      }, { status: 400 });
    }

    const travel = getTravelWithTags(id);

    // 未找到资源
    if (!travel) {
      return NextResponse.json({
        data: null,
        error: 'Travel not found',
      }, { status: 404 });
    }

    return NextResponse.json({
      data: travel,
      error: null,
    }, { status: 200 });

  } catch (error) {
    console.error(`[API Error] GET /api/travels/${params.id}:`, error);

    return NextResponse.json({
      data: null,
      error: error instanceof Error ? error.message : 'Internal server error',
    }, { status: 500 });
  }
}
