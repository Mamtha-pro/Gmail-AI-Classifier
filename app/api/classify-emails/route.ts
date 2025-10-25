import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { emails } = await req.json();

    const classifiedEmails = emails.map((email: any) => {
      let category = 'General';
      
      const subject = email.subject.toLowerCase();
      const from = email.from.toLowerCase();
      const snippet = email.snippet.toLowerCase();
      const fullText = `${subject} ${from} ${snippet}`;

      // Rule-based classification
      if (from.includes('glassdoor') || from.includes('bayt.com') || from.includes('naukri')) {
        category = 'Marketing';
      } else if (from.includes('linkedin') && (subject.includes('job') || subject.includes('hiring'))) {
        category = 'Marketing';
      } else if (from.includes('linkedin') && subject.includes('invitation')) {
        category = 'Social';
      } else if (from.includes('freshersindia') || from.includes('urgent') || fullText.includes('lakhs package')) {
        category = 'Spam';
      } else if (from.includes('cadworks') && subject.includes('congratulations')) {
        category = 'Important';
      } else if (from.includes('akamai') && subject.includes('job notification')) {
        category = 'Important';
      } else if (subject.includes('discount') || subject.includes('sale') || subject.includes('offer')) {
        category = 'Promotions';
      } else if (from.includes('facebook') || from.includes('twitter') || from.includes('instagram')) {
        category = 'Social';
      }

      return {
        ...email,
        category,
      };
    });

    return NextResponse.json({ classifiedEmails });
  } catch (error) {
    console.error('Error in classify-emails:', error);
    return NextResponse.json({ error: 'Classification failed' }, { status: 500 });
  }
}