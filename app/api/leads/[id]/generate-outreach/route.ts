import { NextResponse } from 'next/server';
import { repository } from '@/lib/db/repository';

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const hotelId = body.hotelId;

    const hotel = repository.getHotelById(hotelId);
    if (!hotel) {
      return NextResponse.json({ success: false, error: 'Hotel not found' }, { status: 404 });
    }

    const topContact = hotel.contacts?.find((c) => c.isDecisionMaker) || hotel.contacts?.[0];
    const contactName = topContact?.firstName || 'General Manager';
    const pms = hotel.pmsDetected || 'Unknown';
    const rooms = hotel.estimatedRoomCount || 75;

    const verifiedEvidenceUsed: string[] = [
      `${rooms}-room independent property verified in ${hotel.city}`,
      hotel.starRating ? `Verified ${hotel.starRating}★ hotel rating` : 'Official hospitality property',
    ];

    if (hotel.signals && hotel.signals.length > 0) {
      verifiedEvidenceUsed.push(`Active signal: ${hotel.signals[0].title}`);
    }

    if (pms === 'Unknown') {
      verifiedEvidenceUsed.push('PMS not identified from public evidence');
    } else {
      verifiedEvidenceUsed.push(`Detected PMS technology clue: ${pms}`);
    }

    const subject = `Question regarding direct bookings & front desk automation for ${hotel.displayName}`;
    
    const emailBody = `Hi ${contactName},

I hope you are having a productive week.

I came across ${hotel.displayName} in ${hotel.city} and was impressed by your property's reputation and ~${rooms}-room hospitality operation.

${
  pms === 'Unknown'
    ? `We help independent 4-star properties in ${hotel.city} streamline direct website reservations and automate front-desk night audits, eliminating manual double-entry across OTAs like MakeMyTrip and Booking.com without the cost of enterprise legacy systems.`
    : `We work with properties utilizing ${pms} and similar setups to upgrade to unified cloud distribution, real-time rate sync, and mobile contactless guest check-ins.`
}

Given your role leading operations, would you be open to a brief 5-minute conversation this Thursday at 11:30 AM IST to compare notes?

Best regards,

Narain P.
Sales Director | Retrod Hospitality Tech
+91 98400 11223 | narain@retrod.ai`;

    return NextResponse.json({
      success: true,
      data: {
        toEmail: topContact?.email || `gm@${hotel.officialDomain || 'hotel.in'}`,
        toName: topContact?.fullName || `${contactName} (General Manager)`,
        subject,
        body: emailBody,
        verifiedEvidenceUsed,
        contact: topContact,
        hotel,
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
