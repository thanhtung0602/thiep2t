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
  provider: 'resend' | 'brevo' | 'smtp' | 'formsubmit' | 'none';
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

function extractValidEmail(raw: string): string | undefined {
  const trimmed = raw.trim();
  if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(trimmed) && trimmed.length <= 160) {
    return trimmed;
  }
  return undefined;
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
  return [
    `[Thiệp 2T] Yêu cầu liên hệ mới: ${payload.topic}`,
    `Họ tên: ${payload.name}`,
    `Email / Zalo: ${payload.contact}`,
    `Thời gian: ${payload.createdAt}`,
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
  const toEmail = (process.env.CONTACT_TO_EMAIL || DEFAULT_TO_EMAIL).trim();
  const subject = `[Thiệp 2T] ${payload.topic} — ${payload.name}`;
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
      const senderEmail = (process.env.CONTACT_FROM_EMAIL || toEmail).trim();
      const resp = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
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
          ...(replyTo ? { replyTo: { email: replyTo, name: payload.name } } : {}),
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

  // Priority 3: Direct SMTP (OxMail / Gmail / Zoho — e.g. mail.thiep2t.id.vn)
  const smtpHost = (process.env.SMTP_HOST || '').trim();
  const smtpUser = (process.env.SMTP_USER || '').trim();
  const smtpPass = (process.env.SMTP_PASS || '').trim();
  if (smtpHost && smtpUser && smtpPass) {
    try {
      const smtpPort = Number(process.env.SMTP_PORT || 465);
      const smtpSecure =
        process.env.SMTP_SECURE !== undefined
          ? process.env.SMTP_SECURE === 'true'
          : smtpPort === 465;

      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpSecure,
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
        connectionTimeout: 10000,
        greetingTimeout: 10000,
        socketTimeout: 12000,
      });

      const fromAddress = (process.env.CONTACT_FROM_EMAIL || `Thiệp 2T <${smtpUser}>`).trim();
      await transporter.sendMail({
        from: fromAddress,
        to: toEmail,
        subject,
        text,
        html,
        ...(replyTo ? { replyTo } : {}),
      });
      return { delivered: true, provider: 'smtp' };
    } catch (err) {
      console.error('[Thiep2T Contact] SMTP send failed:', err);
    }
  }

  // Priority 4: Zero-config HTTPS relay to target inbox (works immediately after 1-click inbox activation)
  if (process.env.DISABLE_FORMSUBMIT_FALLBACK !== 'true') {
    try {
      const resp = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(toEmail)}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Origin: 'https://thiep2t.id.vn',
          Referer: 'https://thiep2t.id.vn/lien-he',
        },
        body: JSON.stringify({
          _subject: subject,
          _template: 'table',
          _captcha: 'false',
          'Họ tên khách': payload.name,
          'Email hoặc Zalo': payload.contact,
          'Chủ đề': payload.topic,
          'Nội dung chi tiết': payload.message,
          ...(replyTo ? { _replyto: replyTo } : {}),
        }),
      });
      if (resp.ok) {
        return { delivered: true, provider: 'formsubmit' };
      }
      const errText = await resp.text().catch(() => '');
      console.error('[Thiep2T Contact] FormSubmit fallback error:', resp.status, errText);
      return {
        delivered: false,
        provider: 'formsubmit',
        error: `HTTP ${resp.status}`,
      };
    } catch (err) {
      console.error('[Thiep2T Contact] FormSubmit fallback exception:', err);
      return {
        delivered: false,
        provider: 'none',
        error: err instanceof Error ? err.message : 'Unknown error',
      };
    }
  }

  return { delivered: false, provider: 'none', error: 'No email transport configured' };
}
