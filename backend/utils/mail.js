import nodemailer from "nodemailer";

const createTransporter = () => {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const secure = String(process.env.SMTP_SECURE || "false") === "true";

  if (!host || !user || !pass) {
    throw new Error("Missing SMTP configuration: SMTP_HOST, SMTP_USER, SMTP_PASS are required");
  }

  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
  });
};

export const sendHrApplicationNotification = async ({ recipients, candidateName, candidateEmail, positionApplied }) => {
  if (!Array.isArray(recipients) || recipients.length === 0) {
    throw new Error("No HR email recipients provided");
  }

  const frontendUrl = process.env.FRONTEND_URL || "http://localhost:3000";
  const dashboardUrl = `${frontendUrl.replace(/\/$/, "")}/hr-dashboard`;

  const transporter = createTransporter();

  const fromAddress = process.env.SMTP_FROM || process.env.SMTP_USER;
  const subject = `New Candidate Application: ${candidateName}`;
  const text = [
    `A new candidate has applied.`,
    ``,
    `Candidate Name: ${candidateName}`,
    `Candidate Email: ${candidateEmail}`,
    `Position Applied: ${positionApplied || "N/A"}`,
    ``,
    `Open HR Dashboard: ${dashboardUrl}`,
  ].join("\n");

  const html = `
    <p>A new candidate has applied.</p>
    <p><strong>Candidate Name:</strong> ${candidateName}</p>
    <p><strong>Candidate Email:</strong> ${candidateEmail}</p>
    <p><strong>Position Applied:</strong> ${positionApplied || "N/A"}</p>
    <p><a href="${dashboardUrl}">Open HR Dashboard</a></p>
  `;

  await transporter.sendMail({
    from: fromAddress,
    to: recipients.join(","),
    subject,
    text,
    html,
  });
};

export const sendApplicationSubmissionEmail = async ({ recipient, candidateName, positionApplied, trackingId }) => {
  if (!recipient) {
    throw new Error("No candidate email recipient provided");
  }

  const transporter = createTransporter();
  const fromAddress = process.env.SMTP_FROM || process.env.SMTP_USER;
  const subject = `Application submitted successfully - Tracking ID ${trackingId}`;
  const text = [
    `Dear ${candidateName || "Candidate"},`,
    ``,
    `Your application for the ${positionApplied || "position"} role has been submitted successfully.`,
    ``,
    `Your application tracking ID is: ${trackingId}`,
    ``,
    `Please save this ID for future status tracking.`,
    ``,
    `Best regards,`,
    `The Recruitment Team`,
  ].join("\n");

  const html = `
    <p>Dear <strong>${candidateName || "Candidate"}</strong>,</p>
    <p>Your application for the <strong>${positionApplied || "position"}</strong> role has been submitted successfully.</p>
    <p><strong>Your application tracking ID is:</strong> ${trackingId}</p>
    <p>Please save this ID for future status tracking.</p>
    <p>Best regards,<br/>The Recruitment Team</p>
  `;

  await transporter.sendMail({
    from: fromAddress,
    to: recipient,
    subject,
    text,
    html,
  });
};

export const sendCandidateSelectionEmail = async ({ recipient, candidateName, positionApplied }) => {
  if (!recipient) {
    throw new Error("No candidate email recipient provided");
  }

  const transporter = createTransporter();
  const fromAddress = process.env.SMTP_FROM || process.env.SMTP_USER;
  const subject = `Your application has been shortlisted`;
  const text = [
    `Dear ${candidateName || "Candidate"},`,
    ``,
    `Thank you for applying for the ${positionApplied || "position"} role. We are pleased to inform you that your application has been shortlisted for further consideration.`,
    ``,
    `A member of our recruitment team will contact you soon with the next steps.`,
    ``,
    `If you have any questions, reply to this email and we'll get back to you.`,
    ``,
    `Best regards,`,
    `The Recruitment Team`,
  ].join("\n");

  const html = `
    <p>Dear <strong>${candidateName || "Candidate"}</strong>,</p>
    <p>Thank you for applying for the <strong>${positionApplied || "position"}</strong> role. We are pleased to inform you that your application has been <strong>shortlisted</strong> for further consideration.</p>
    <p>A member of our recruitment team will contact you soon with the next steps.</p>
    <p>If you have any questions, please reply to this email.</p>
    <p>Best regards,<br/>The Recruitment Team</p>
  `;

  await transporter.sendMail({
    from: fromAddress,
    to: recipient,
    subject,
    text,
    html,
  });
};
