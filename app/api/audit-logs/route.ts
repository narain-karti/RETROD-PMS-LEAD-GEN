import { NextResponse } from 'next/server';
import { repository } from '@/lib/db/repository';

export async function GET() {
  const logs = repository.getAuditLogs();
  return NextResponse.json({ success: true, data: logs });
}
