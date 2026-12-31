import nodemailer from 'nodemailer';

export interface ContactEmailPayload {
  id: string;
  name: string;
  contact: string;
  topic: string;
  message: string;
  createdAt: string;
}

export interface ContactEmailResult {
  delivered: boolean;
  provider: 'resend' | 'brevo' | 'web3forms' | 'smtp' | 'none';
  error?: string;
}

const DEFAULT_TO_EMAIL = 'lienhe@thiep2t.id.vn';

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeHeaderValue(raw: string, maxLen = 200): string {
  return raw.replace(/[\r\n\0]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

function extractValidEmail(raw: string): string | undefined {
  const trimmed = sanitizeHeaderValue(raw, 160);
  if (/^[^\s@,;<>"]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/i.test(trimmed) && trimmed.length <= 160) {
    return trimmed;
  }
  return undefined;
}

function extractBareEmail(raw: string, fallback: string): string {
  const cleaned = sanitizeHeaderValue(raw, 200);
  const angleMatch = cleaned.match(/<([^<>]+)>/);
  const candidate = angleMatch ? angleMatch[1].trim() : cleaned;
  return extractValidEmail(candidate) || fallback;
}

function buildEmailHtml(payload: ContactEmailPayload): string {
  const timeDisplay = new Date(payload.createdAt).toLocaleString('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
  });
  return `
    <div style="font-family:Arial,Helvetica,sans-serif;max-width:600px;margin:0 auto;padding:24px;background:#faf7f2;color:#2c2420;border-radius:16px;border:1px solid #e6d5b8;">
      <p style="margin:0 0 6px;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#8a6522;font-weight:700;">
        THIỆP 2T • YÊU CẦU LIÊN HỆ MỚI
      </p>
      <h2 style="margin:0 0 16px;font-size:20px;color:#1e1713;">${escapeHtml(payload.topic)}</h2>
      <table style="width:100%;border-collapse:collapse;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #efe4d2;">
        <tr>
          <td style="padding:10px 14px;font-size:13px;color:#6e6259;width:140px;border-bottom:1px solid #f4ece0;"><strong>Họ tên khách:</strong></td>
          <td style="padding:10px 14px;font-size:14px;color:#1e1713;border-bottom:1px solid #f4ece0;">${escapeHtml(payload.name)}</td>
        </tr>
        <tr>
          <td style="padding:10px 14px;font-size:13px;color:#6e6259;border-bottom:1px solid #f4ece0;"><strong>Email / Zalo:</strong></td>
          <td style="padding:10px 14px;font-size:14px;color:#1e1713;border-bottom:1px solid #f4ece0;">${escapeHtml(payload.contact)}</td>
        </tr>
        <tr>
          <td style="padding:10px 14px;font-size:13px;color:#6e6259;border-bottom:1px solid #f4ece0;"><strong>Thời gian gửi:</strong></td>
          <td style="padding:10px 14px;font-size:13px;color:#4a4039;border-bottom:1px solid #f4ece0;">${escapeHtml(timeDisplay)}</td>
        </tr>
        <tr>
          <td style="padding:12px 14px;font-size:13px;color:#6e6259;vertical-align:top;"><strong>Nội dung:</strong></td>
          <td style="padding:12px 14px;font-size:14px;color:#1e1713;line-height:1.6;white-space:pre-wrap;">${escapeHtml(payload.message)}</td>
        </tr>
      </table>
      <p style="margin:14px 0 0;font-size:11px;color:#7a6e65;">
        Mã tin nhắn: ${escapeHtml(payload.id)} • Gửi tự động từ trang https://thiep2t.id.vn/lien-he
      </p>
    </div>
  `;
}

function buildEmailText(payload: ContactEmailPayload): string {
  const timeDisplay = new Date(payload.createdAt).toLocaleString('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
  });
  return [
    `[Thiệp 2T] Yêu cầu liên hệ mới: ${payload.topic}`,
    `Họ tên: ${payload.name}`,
    `Email / Zalo: ${payload.contact}`,
    `Thời gian: ${timeDisplay}`,
    '',
    'Nội dung:',
    payload.message,
    '',
    `Mã tin nhắn: ${payload.id}`,
  ].join('\n');
}

export async function sendContactNotificationEmail(
  payload: ContactEmailPayload
): Promise<ContactEmailResult> {
  const toEmail = sanitizeHeaderValue(process.env.CONTACT_TO_EMAIL || DEFAULT_TO_EMAIL, 160);
  const safeTopic = sanitizeHeaderValue(payload.topic, 120);
  const safeName = sanitizeHeaderValue(payload.name, 100);
  const subject = `[Thiệp 2T] ${safeTopic} — ${safeName}`;
  const replyTo = extractValidEmail(payload.contact);
  const html = buildEmailHtml(payload);
  const text = buildEmailText(payload);

  // Priority 1: Resend HTTPS API (never blocked by cloud firewalls)
  const resendKey = (process.env.RESEND_API_KEY || '').trim();
  if (resendKey) {
    try {
      const fromAddress = (process.env.CONTACT_FROM_EMAIL || `Thiệp 2T <${toEmail}>`).trim();
      const resp = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        signal: AbortSignal.timeout(5000),
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromAddress,
          to: [toEmail],
          subject,
          html,
          text,
          ...(replyTo ? { reply_to: replyTo } : {}),
        }),
      });
      if (resp.ok) {
        return { delivered: true, provider: 'resend' };
      }
      const errText = await resp.text().catch(() => '');
      console.error('[Thiep2T Contact] Resend error:', resp.status, errText);
    } catch (err) {
      console.error('[Thiep2T Contact] Resend exception:', err);
    }
  }

  // Priority 2: Brevo HTTPS API
  const brevoKey = (process.env.BREVO_API_KEY || '').trim();
  if (brevoKey) {
    try {
      const senderEmail = extractBareEmail(process.env.CONTACT_FROM_EMAIL || toEmail, toEmail);
      const resp = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        signal: AbortSignal.timeout(5000),
        headers: {
          'api-key': brevoKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sender: { name: 'Thiệp 2T Website', email: senderEmail },
          to: [{ email: toEmail, name: 'Thiệp 2T Support' }],
          subject,
          htmlContent: html,
          textContent: text,
          ...(replyTo ? { replyTo: { email: replyTo, name: safeName } } : {}),
        }),
      });
      if (resp.ok) {
        return { delivered: true, provider: 'brevo' };
      }
      const errText = await resp.text().catch(() => '');
      console.error('[Thiep2T Contact] Brevo error:', resp.status, errText);
    } catch (err) {
      console.error('[Thiep2T Contact] Brevo exception:', err);
    }
  }

  // Priority 3: Web3Forms HTTPS API (port 443 — works on Pro server-side; Free plan falls back to browser submit)
  const web3FormsKey = (process.env.WEB3FORMS_ACCESS_KEY || '').trim();
  if (web3FormsKey) {
    try {
      const resp = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        signal: AbortSignal.timeout(5000),
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Origin: 'https://thiep2t.id.vn',
          Referer: 'https://thiep2t.id.vn/lien-he',
        },
        body: JSON.stringify({
          access_key: web3FormsKey,
          subject: `[Thiep 2T] ${safeTopic} - ${safeName}`,
          from_name: `Thiep 2T - ${safeName}`,
          ...(replyTo ? { replyto: replyTo } : {}),
          'Khach hang': payload.name,
          'Zalo / Email': payload.contact,
          'Chu de': payload.topic,
          'Noi dung': payload.message,
          'Ma tin nhan': payload.id,
        }),
      });
      const json = (await resp.json().catch(() => null)) as { success?: boolean; message?: string } | null;
      if (resp.ok && json?.success) {
        console.log(`[Thiep2T Contact] Delivered via Web3Forms to ${toEmail}`);
        return { delivered: true, provider: 'web3forms' };
      }
      console.error('[Thiep2T Contact] Web3Forms server response:', resp.status, json?.message || '');
    } catch (err) {
      console.error('[Thiep2T Contact] Web3Forms exception:', err);
    }
  }

  // Priority 4: Direct SMTP (OxMail / Gmail / Zoho — works on VPS or Render Paid plans where ports 465/587 are open)
  const smtpUser = (process.env.SMTP_USER || '').trim();
  const smtpPass = (process.env.SMTP_PASS || '').trim();
  const smtpHost = (
    process.env.SMTP_HOST ||
    (smtpUser.endsWith('@thiep2t.id.vn') ? 'mail.oxmail.vn' : '')
  ).trim();
  if (smtpHost && smtpUser && smtpPass) {
    const primaryPort = Number(process.env.SMTP_PORT || 465);
    const primarySecure =
      process.env.SMTP_SECURE !== undefined
        ? process.env.SMTP_SECURE === 'true'
        : primaryPort === 465;

    const attempts: { port: number; secure: boolean }[] = [
      { port: primaryPort, secure: primarySecure },
    ];
    if (primaryPort === 465) {
      attempts.push({ port: 587, secure: false });
    } else if (primaryPort === 587) {
      attempts.push({ port: 465, secure: true });
    }

    const fromAddress = (process.env.CONTACT_FROM_EMAIL || `Thiệp 2T <${smtpUser}>`).trim();
    for (const attempt of attempts) {
      try {
        const transporter = nodemailer.createTransport({
          host: smtpHost,
          port: attempt.port,
          secure: attempt.secure,
          auth: {
            user: smtpUser,
            pass: smtpPass,
          },
          connectionTimeout: 3000,
          greetingTimeout: 3000,
          socketTimeout: 4000,
        });

        await transporter.sendMail({
          from: fromAddress,
          to: toEmail,
          subject,
          text,
          html,
          ...(replyTo ? { replyTo } : {}),
        });
        console.log(`[Thiep2T Contact] Delivered via SMTP ${smtpHost}:${attempt.port} to ${toEmail}`);
        return { delivered: true, provider: 'smtp' };
      } catch (err) {
        console.error(`[Thiep2T Contact] SMTP ${smtpHost}:${attempt.port} failed:`, err);
      }
    }
  }

  return { delivered: false, provider: 'none', error: 'No server email transport configured' };
}
