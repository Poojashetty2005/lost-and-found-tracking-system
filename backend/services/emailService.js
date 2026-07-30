const transporter = require('../config/email');

const baseWrapper = (title, bodyHtml) => `
  <div style="font-family: 'Segoe UI', Arial, sans-serif; background:#f4f4f7; padding:32px;">
    <div style="max-width:560px; margin:0 auto; background:#ffffff; border-radius:16px; overflow:hidden; box-shadow:0 4px 16px rgba(0,0,0,0.06);">
      <div style="background:linear-gradient(135deg,#6366f1,#8b5cf6); padding:24px; text-align:center;">
        <h1 style="color:#ffffff; margin:0; font-size:20px;">Lost &amp; Found</h1>
      </div>
      <div style="padding:32px; color:#1f2937;">
        <h2 style="margin-top:0; font-size:18px;">${title}</h2>
        ${bodyHtml}
      </div>
      <div style="padding:16px 32px; background:#f9fafb; text-align:center; font-size:12px; color:#9ca3af;">
        &copy; ${new Date().getFullYear()} Lost &amp; Found Item Tracking System
      </div>
    </div>
  </div>
`;

const sendEmail = async ({ to, subject, html }) => {
  await transporter.sendMail({
    from: `"${process.env.FROM_NAME}" <${process.env.FROM_EMAIL}>`,
    to,
    subject,
    html,
  });
};

const sendPasswordResetEmail = async (to, resetUrl, name) => {
  const html = baseWrapper(
    'Reset your password',
    `<p>Hi ${name},</p>
     <p>We received a request to reset your password. This link expires in 15 minutes.</p>
     <p style="text-align:center; margin:28px 0;">
       <a href="${resetUrl}" style="background:#6366f1; color:#fff; padding:12px 28px; border-radius:9999px; text-decoration:none; font-weight:600;">Reset Password</a>
     </p>
     <p>If you did not request this, you can safely ignore this email.</p>`
  );
  await sendEmail({ to, subject: 'Reset your Lost & Found password', html });
};

const sendClaimUpdateEmail = async (to, name, itemTitle, status) => {
  const statusMessages = {
    admin_verified: 'Your claim has been verified by an admin and is awaiting the owner\'s decision.',
    approved: 'Great news — your claim has been approved!',
    rejected: 'Your claim was not approved this time.',
  };
  const html = baseWrapper(
    `Update on your claim for "${itemTitle}"`,
    `<p>Hi ${name},</p><p>${statusMessages[status] || 'Your claim status has been updated.'}</p>`
  );
  await sendEmail({ to, subject: `Claim update: ${itemTitle}`, html });
};

const sendWelcomeEmail = async (to, name) => {
  const html = baseWrapper(
    'Welcome to Lost & Found!',
    `<p>Hi ${name},</p><p>Thanks for joining. You can now report lost or found items and track claims from your dashboard.</p>`
  );
  await sendEmail({ to, subject: 'Welcome to Lost & Found', html });
};

module.exports = { sendEmail, sendPasswordResetEmail, sendClaimUpdateEmail, sendWelcomeEmail };
