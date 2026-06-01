'use strict';

const BRAND = '#e11d48';

function layout(title, inner) {
  return `<!doctype html><html><body style="margin:0;background:#f5f5f7;font-family:Segoe UI,Arial,sans-serif;color:#1f2937">
  <div style="max-width:560px;margin:24px auto;background:#fff;border-radius:14px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,.06)">
    <div style="background:${BRAND};padding:20px 28px;color:#fff;font-size:20px;font-weight:700">🔥 FEMS — Fire Extinguisher Management</div>
    <div style="padding:28px">
      <h2 style="margin:0 0 12px;font-size:18px">${title}</h2>
      ${inner}
    </div>
    <div style="padding:16px 28px;background:#fafafa;color:#9ca3af;font-size:12px">This is an automated message from FEMS. Please do not reply.</div>
  </div></body></html>`;
}

function codeBox(code) {
  return `<div style="font-size:30px;letter-spacing:10px;font-weight:800;background:#f3f4f6;border-radius:10px;padding:16px;text-align:center;margin:18px 0">${code}</div>`;
}

const templates = {
  otp: ({ fullName, code, minutes }) => ({
    subject: 'Verify your FEMS account',
    html: layout(
      `Hi ${fullName || 'there'}, verify your email`,
      `<p>Use the code below to verify your FEMS account.</p>${codeBox(code)}<p>This code expires in <b>${minutes} minutes</b>. If you didn't sign up, ignore this email.</p>`
    ),
    text: `Your FEMS verification code is ${code} (expires in ${minutes} minutes).`,
  }),

  reset: ({ fullName, code, minutes }) => ({
    subject: 'Your FEMS password reset code',
    html: layout(
      `Hi ${fullName || 'there'}, reset your password`,
      `<p>Use this code to reset your FEMS password.</p>${codeBox(code)}<p>Expires in <b>${minutes} minutes</b>. If you didn't request this, you can ignore it.</p>`
    ),
    text: `Your FEMS password reset code is ${code} (expires in ${minutes} minutes).`,
  }),

  welcome: ({ fullName }) => ({
    subject: 'Welcome to FEMS',
    html: layout(`Welcome, ${fullName || ''}!`, `<p>Your FEMS account is ready. You can now manage your fire-safety compliance.</p>`),
    text: `Welcome to FEMS, ${fullName || ''}.`,
  }),

  reminder: ({ customerName, serialNumber, type, expiryDate, days, stage }) => {
    const overdue = days < 0;
    const headline = overdue
      ? `URGENT: Extinguisher ${serialNumber} has expired`
      : `Reminder: Extinguisher ${serialNumber} expires in ${days} day(s)`;
    return {
      subject: overdue ? `⚠️ Final Warning — ${serialNumber} expired` : `Reminder — ${serialNumber} expiring soon`,
      html: layout(
        headline,
        `<p>Dear ${customerName || 'Customer'},</p>
         <p>This is a ${stage.replace('_', ' ').toLowerCase()} notice regarding your fire extinguisher:</p>
         <ul>
           <li><b>Serial:</b> ${serialNumber}</li>
           <li><b>Type:</b> ${type}</li>
           <li><b>Expiry date:</b> ${expiryDate}</li>
         </ul>
         <p>${
           overdue
             ? 'Your extinguisher is <b style="color:#e11d48">expired</b>. Please arrange a renewal/inspection immediately to remain compliant. Continued non-compliance may be escalated to authorities.'
             : 'Please schedule a renewal or inspection to stay compliant with fire-safety regulations.'
         }</p>`
      ),
      text: `${headline}. Type ${type}, expiry ${expiryDate}.`,
    };
  },
};

module.exports = templates;
