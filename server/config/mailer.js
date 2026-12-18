import nodemailer from 'nodemailer';

// Sends the sales team an email for every new enquiry so leads don't sit unseen in the DB.
// Any SMTP works (Gmail app password, Zoho, Brevo...). No SMTP_HOST = feature is off.
let transporter;
function getTransporter() {
  if (!process.env.SMTP_HOST) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
  }
  return transporter;
}

const esc = (s = '') => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export async function notifyNewEnquiry(e) {
  const t = getTransporter();
  const to = process.env.LEAD_NOTIFY_EMAIL;
  if (!t || !to) return;
  const rows = [
    ['Name', e.name],
    ['Phone', e.phone],
    ['Email', e.email],
    ['Project', e.projectTitle],
    ['Budget', e.budget],
    ['Site visit', e.visitDate ? new Date(e.visitDate).toLocaleDateString('en-IN') : ''],
    ['Source', e.source],
    ['Message', e.message],
  ].filter(([, v]) => v);

  try {
    await t.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to,
      subject: `New enquiry: ${e.name}${e.projectTitle ? ` · ${e.projectTitle}` : ''}`,
      text: rows.map(([k, v]) => `${k}: ${v}`).join('\n'),
      html: `<h2>New website enquiry</h2><table>${rows.map(([k, v]) => `<tr><td><b>${k}</b></td><td>${esc(v)}</td></tr>`).join('')}</table>`,
    });
  } catch (err) {
    // email being down shouldn't break the form for the visitor, just log it
    console.error('Lead email failed:', err.message);
  }
}
