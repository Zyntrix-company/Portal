import nodemailer from "nodemailer"

// ==============================
// Nodemailer Transport
// ==============================
const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false, // Use STARTTLS
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
})

const SENDER = `"Zyntrix" <no-reply@zyntrix.in>`

// ==============================
// Types
// ==============================
interface EmailOptions {
  to: string
  subject: string
  clientName: string
  portalLink?: string
  accessCode?: string
}

// ==============================
// Zyntrix Brand Config
// ==============================
const companyDetails = {
  name: "Zyntrix",
  email: "zyntrix.company@gmail.com",
  website: "https://www.zyntrix.in",
  phone: "+91 8273194768",
  logo: "https://www.zyntrix.in/logoo.png",

  // Brand colors (from logo)
  primary: "#2563EB", // Blue
  accent: "#22C55E",  // Green
  dark: "#0F172A",    // Text
  light: "#F8FAFC",   // Background
}

// ==============================
// Base Email Layout
// ==============================
function baseTemplate(content: string) {
  return `
  <!DOCTYPE html>
  <html>
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <style>
        body {
          margin: 0;
          padding: 0;
          background: #ffffff;
          font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
          color: ${companyDetails.dark};
          -webkit-font-smoothing: antialiased;
        }
        .wrapper {
          width: 100%;
          table-layout: fixed;
          background-color: #ffffff;
          padding-bottom: 40px;
        }
        .container {
          width: 100%;
          max-width: 800px;
          margin: 0 auto;
          background: #ffffff;
        }
        .header {
          padding: 60px 40px;
          text-align: left;
          background: ${companyDetails.dark};
        }
        .header img {
          max-width: 140px;
          filter: brightness(0) invert(1);
        }
        .content {
          padding: 60px 40px;
        }
        h1 {
          font-size: 32px;
          font-weight: 700;
          margin-bottom: 24px;
          color: ${companyDetails.dark};
          line-height: 1.2;
        }
        p {
          font-size: 16px;
          line-height: 1.8;
          margin-bottom: 20px;
          color: #475569;
        }
        .project-meta {
          margin: 40px 0;
          padding: 30px;
          background: ${companyDetails.light};
          border-left: 4px solid ${companyDetails.primary};
        }
        .project-meta h2 {
          font-size: 14px;
          text-transform: uppercase;
          letter-spacing: 1px;
          color: ${companyDetails.primary};
          margin: 0 0 10px 0;
        }
        .project-meta p {
          margin: 0;
          font-weight: 600;
          color: ${companyDetails.dark};
          font-size: 18px;
        }
        .highlight {
          color: ${companyDetails.primary};
          font-weight: 600;
        }
        .box {
          margin: 30px 0;
          padding: 30px;
          background: #F1F5F9;
          border-radius: 4px;
        }
        .cta {
          margin-top: 40px;
        }
        .cta a {
          display: inline-block;
          padding: 18px 36px;
          background: ${companyDetails.primary};
          color: #ffffff;
          text-decoration: none;
          font-weight: 600;
          font-size: 16px;
          border-radius: 4px;
        }
        .footer {
          padding: 60px 40px;
          background: #F8FAFC;
          text-align: left;
          font-size: 14px;
          color: #64748B;
          border-top: 1px solid #E2E8F0;
        }
        .footer-brand {
          font-weight: 700;
          color: ${companyDetails.dark};
          margin-bottom: 10px;
        }
        ul {
          padding-left: 20px;
          margin: 20px 0;
        }
        li {
          margin-bottom: 12px;
          color: #475569;
        }
      </style>
    </head>
    <body>
      <div class="wrapper">
        <div class="container">
          <div class="header">
            <img src="${companyDetails.logo}" alt="${companyDetails.name}" />
          </div>

          <div class="content">
            ${content}
          </div>

          <div class="footer">
            <div class="footer-brand">${companyDetails.name}</div>
            <p style="font-size: 13px; margin-bottom: 5px;">${companyDetails.website}</p>
            <p style="font-size: 13px; margin-bottom: 20px;">Support: ${companyDetails.email} | ${companyDetails.phone}</p>
            <p style="font-size: 12px; color: #94A3B8; margin: 0;">This is an automated message from Zyntrix. Please do not reply directly to this email.</p>
          </div>
        </div>
      </div>
    </body>
  </html>
  `
}

// ==============================
// Welcome / Onboarding Email
// ==============================
export async function sendWelcomeEmail({
  to,
  clientName,
  projectName,
  projectDescription,
}: {
  to: string
  clientName: string
  projectName: string
  projectDescription: string
}) {
  const content = `
    <h1>Hello ${clientName},</h1>

    <p>
      This is an official onboarding mail for your upcoming project with Zyntrix. 
      We are excited to begin this journey with you and help bring your vision to life.
    </p>

    <div class="project-meta">
      <h2>Project Name</h2>
      <p>${projectName}</p>
      <div style="margin-top: 20px;">
        <h2>Project Description</h2>
        <p style="font-size: 15px; font-weight: 400; color: #475569;">${projectDescription}</p>
      </div>
    </div>

    <p>
      Your project is scheduled to start soon. Our team is currently preparing the necessary resources
      to ensure a smooth and efficient execution of the scope defined.
    </p>

    <p>
      Once the project commences, you will receive a separate email with access credentials to your 
      <strong>Zyntrix Client Portal</strong>. This portal will serve as your central hub where you can:
    </p>

    <ul>
      <li>Monitor real-time project progress and milestones</li>
      <li>View and download project deliverables</li>
      <li>Provide feedback and communicate with our development team</li>
      <li>Track payment status and invoices</li>
    </ul>

    <div class="box">
      <p style="margin: 0;">
        At Zyntrix, we prioritize transparency and excellence. We believe in building lasting 
        relationships through exceptional service and digital solutions that deliver measurable results. 
        You are not just another project to us — you are a valued partner.
      </p>
    </div>

    <p>
      What happens next? Our team will reach out shortly to finalize any pending requirements. 
      In the meantime, if you have any questions, feel free to reach out to us.
    </p>

    <p style="margin-top: 40px;">
      Best regards,<br />
      <strong>Vansh</strong><br />
      Founder & Lead Developer, Zyntrix
    </p>
  `

  const html = baseTemplate(content)

  return transporter.sendMail({
    from: SENDER,
    to,
    subject: `Onboarding: ${projectName} - Zyntrix`,
    html,
  })
}

// ==============================
// Portal / Access Email
// ==============================
export async function sendPortalAccessEmail({
  to,
  subject,
  clientName,
  portalLink,
  accessCode,
}: EmailOptions) {
  const content = `
    <h1>Hello ${clientName},</h1>

    <p>
      Your project portal with <span class="highlight">Zyntrix</span> is now active. 
      This is where we will manage all communication, files, and progress tracking 
      moving forward.
    </p>

    ${accessCode
      ? `
      <div class="project-meta">
        <h2>Your Secure Access Code</h2>
        <p style="font-size: 32px; letter-spacing: 4px; font-weight: 800; color: ${companyDetails.primary};">${accessCode}</p>
        <p style="font-size: 13px; font-weight: 400; color: #64748B; margin-top: 10px;">
          Please keep this code secure as you'll need it for future logins.
        </p>
      </div>
    `
      : ""
    }

    ${portalLink
      ? `
      <div class="cta">
        <a href="${portalLink}">Access Your Client Portal</a>
      </div>
    `
      : ""
    }

    <div class="box">
      <p style="margin-top:0; font-weight:700; color: ${companyDetails.dark};">What's Inside Your Portal:</p>
      <ul style="margin-bottom:0;">
        <li><strong>Real-time Tracking:</strong> See exactly where we are in the pipeline.</li>
        <li><strong>Deliverables:</strong> Internal preview links and final asset downloads.</li>
        <li><strong>Feedback Loop:</strong> Direct communication with our development team.</li>
        <li><strong>Roadmap:</strong> A detailed view of completed and upcoming project stages.</li>
      </ul>
    </div>

    <p style="margin-top:40px;">
      If you encounter any issues logging in or have questions about using the portal, 
      simply reply to this email or reach out through your dashboard.
    </p>

    <p style="margin-top: 40px;">
      Best regards,<br />
      <strong>The Zyntrix Team</strong>
    </p>
  `

  const html = baseTemplate(content)

  return transporter.sendMail({
    from: SENDER,
    to,
    subject: subject || "Your Zyntrix Portal Access is Ready",
    html,
  })
}

// ==============================
// Almost Done (90%) Email
// ==============================
export async function sendAlmostDoneEmail({
  to,
  clientName,
  projectName,
  extraContent,
  portalLink,
}: {
  to: string
  clientName: string
  projectName: string
  extraContent: string
  portalLink: string
}) {
  const content = `
    <div style="margin-bottom: 24px;">
      <span style="font-size: 14px; font-weight: 800; color: ${companyDetails.primary}; letter-spacing: 2px; text-transform: uppercase;">Milestone Reached: 90% COMPLETE</span>
    </div>

    <h1>Almost There, ${clientName}!</h1>

    <p>
      We're thrilled to share that <span class="highlight">${projectName}</span> 
      has reached a major milestone — it is now <strong>90% complete</strong>.
    </p>

    <p>
      Our team has finalized the core development and we are now moving into the final 
      polishing and quality assurance phase. We're incredibly proud of what we've 
      built together.
    </p>

    <div class="project-meta">
      <h2>Project Update & Preview</h2>
      <div style="white-space: pre-wrap; font-size: 15px; line-height: 1.6; color: ${companyDetails.dark}; margin-top: 8px;">${extraContent}</div>
    </div>

    <p style="font-weight: 700; color: ${companyDetails.dark};">
       Final Steps to 100% Launch:
    </p>

    <ul>
      <li><strong>Final Review:</strong> Access your portal to review the latest deliverables.</li>
      <li><strong>Confirmation:</strong> Share any final minor adjustments or approvals.</li>
      <li><strong>Balance Clearance:</strong> Process the final payment to initiate full delivery.</li>
    </ul>

    <p>
      Once everything is confirmed, we'll immediately transition your project to 
      <strong>100% Live</strong> status and hand over all final assets.
    </p>

    <div class="cta">
      <a href="${portalLink}">Review Final Deliverables</a>
    </div>

    <p style="margin-top:40px;">
      Thank you for your continued trust. We are excited to cross the finish line with you!
    </p>

    <p style="margin-top: 40px;">
      Best regards,<br />
      <strong>Vansh & The Zyntrix Team</strong>
    </p>
  `

  const html = baseTemplate(content)

  return transporter.sendMail({
    from: SENDER,
    to,
    subject: `Almost There! ${projectName} is 90% Complete`,
    html,
  })
}