import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { count = 15, accessToken } = await req.json();
    
    if (!accessToken) {
      return NextResponse.json({ error: 'Access token required' }, { status: 401 });
    }
    
    const response = await fetch(
      `https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=${count}`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Gmail API error:', errorText);
      throw new Error('Failed to fetch emails');
    }

    const data = await response.json();
    const messages = data.messages || [];

    if (messages.length === 0) {
      return NextResponse.json({ emails: [] });
    }

    const emailPromises = messages.map(async (message: any) => {
      const emailResponse = await fetch(
        `https://gmail.googleapis.com/gmail/v1/users/me/messages/${message.id}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );
      return emailResponse.json();
    });

    const emails = await Promise.all(emailPromises);

    const parsedEmails = emails.map((email: any) => {
      const headers = email.payload.headers;
      const subject = headers.find((h: any) => h.name === 'Subject')?.value || 'No Subject';
      const from = headers.find((h: any) => h.name === 'From')?.value || 'Unknown';
      const date = headers.find((h: any) => h.name === 'Date')?.value || '';
      
      let body = '';
      if (email.payload.body.data) {
        body = Buffer.from(email.payload.body.data, 'base64').toString();
      } else if (email.payload.parts) {
        const textPart = email.payload.parts.find((part: any) => part.mimeType === 'text/plain');
        if (textPart && textPart.body.data) {
          body = Buffer.from(textPart.body.data, 'base64').toString();
        }
      }

      return {
        id: email.id,
        subject,
        from,
        date,
        snippet: email.snippet,
        body: body.substring(0, 500),
      };
    });

    return NextResponse.json({ emails: parsedEmails });
  } catch (error) {
    console.error('Error fetching emails:', error);
    return NextResponse.json({ error: 'Failed to fetch emails' }, { status: 500 });
  }
}