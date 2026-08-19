import { NextResponse } from 'next/server';
import { repository } from '@/lib/db/repository';
import { ResendEmailProvider } from '@/lib/providers/email/resend-provider';

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { toEmail, toName, subject, emailBody, verifiedEvidenceUsed, hotelId, contactId } = body;

    if (!toEmail || !subject || !emailBody) {
      return NextResponse.json(
        { success: false, error: 'toEmail, subject, and emailBody are required' },
        { status: 400 }
      );
    }

    const emailProvider = new ResendEmailProvider();
    const sentEmail = await emailProvider.sendEmail({
      leadId: id,
      contactId,
      hotelId: hotelId || '',
      toEmail,
      toName,
      subject,
      body: emailBody,
      verifiedEvidenceUsed: verifiedEvidenceUsed || [],
    });

    // Save in repository and log activity
    repository.saveEmail(sentEmail);

    // Update lead stage to 'contacted' if in earlier stage
    const lead = repository.getLeads().find((l) => l.id === id);
    if (lead && (lead.stage === 'new' || lead.stage === 'researching' || lead.stage === 'qualified')) {
      repository.updateLeadStage(id, 'contacted');
    }

    return NextResponse.json({ success: true, data: sentEmail });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
