const DEFAULT_RECIPIENT = "hillshkim@gmail.com";
const DEFAULT_FROM = "K Model Crew <noreply@kmodelcrew.com>";
const RESEND_EMAILS_URL = "https://api.resend.com/emails";

function normalizeField(value) {
  return typeof value === "string" ? value.trim() : "";
}

function escapeHtml(value) {
  return normalizeField(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function getRequestBody(request) {
  if (request.body && typeof request.body === "object") {
    return Promise.resolve(request.body);
  }

  if (typeof request.body === "string") {
    try {
      return Promise.resolve(JSON.parse(request.body));
    } catch {
      return Promise.resolve({});
    }
  }

  return new Promise((resolve) => {
    let rawBody = "";
    request.on("data", (chunk) => {
      rawBody += chunk;
    });
    request.on("end", () => {
      try {
        resolve(JSON.parse(rawBody || "{}"));
      } catch {
        resolve({});
      }
    });
    request.on("error", () => resolve({}));
  });
}

function validateInquiry(body) {
  const name = normalizeField(body.name);
  const phone = normalizeField(body.phone);
  const programTitle = normalizeField(body.programTitle) || "General Inquiry";
  const message = normalizeField(body.message);
  const privacyAgreed = body.privacyAgreed === true;

  if (!name || !phone || !message || !privacyAgreed) {
    return {
      ok: false,
      message: "Missing required inquiry fields.",
    };
  }

  return {
    ok: true,
    inquiry: {
      name,
      phone,
      programTitle,
      message,
      privacyAgreed,
      receivedAt: new Date().toLocaleString("ko-KR", {
        timeZone: "Asia/Seoul",
        hour12: false,
      }),
    },
  };
}

function buildEmail(inquiry) {
  const subjectProgram =
    inquiry.programTitle === "General Inquiry" ? "일반 문의" : inquiry.programTitle;
  const subject = `[K Model Crew] 새 상담 문의 - ${inquiry.name} (${subjectProgram})`;
  const text = [
    "K Model Crew 새 상담 문의가 접수되었습니다.",
    "",
    `이름: ${inquiry.name}`,
    `연락처: ${inquiry.phone}`,
    `프로그램: ${subjectProgram}`,
    `접수 시각: ${inquiry.receivedAt}`,
    `개인정보 동의: ${inquiry.privacyAgreed ? "동의" : "미동의"}`,
    "",
    "문의 내용:",
    inquiry.message,
  ].join("\n");
  const html = `
    <div style="font-family:Arial, sans-serif; color:#0b3d24; line-height:1.6;">
      <h2 style="margin:0 0 16px; color:#da3b8a;">K Model Crew 새 상담 문의</h2>
      <table style="width:100%; border-collapse:collapse; max-width:640px;">
        <tbody>
          <tr>
            <th align="left" style="width:120px; padding:10px; border:1px solid #d7e2d8; background:#f7fbf8;">이름</th>
            <td style="padding:10px; border:1px solid #d7e2d8;">${escapeHtml(inquiry.name)}</td>
          </tr>
          <tr>
            <th align="left" style="padding:10px; border:1px solid #d7e2d8; background:#f7fbf8;">연락처</th>
            <td style="padding:10px; border:1px solid #d7e2d8;">${escapeHtml(inquiry.phone)}</td>
          </tr>
          <tr>
            <th align="left" style="padding:10px; border:1px solid #d7e2d8; background:#f7fbf8;">프로그램</th>
            <td style="padding:10px; border:1px solid #d7e2d8;">${escapeHtml(subjectProgram)}</td>
          </tr>
          <tr>
            <th align="left" style="padding:10px; border:1px solid #d7e2d8; background:#f7fbf8;">접수 시각</th>
            <td style="padding:10px; border:1px solid #d7e2d8;">${escapeHtml(inquiry.receivedAt)}</td>
          </tr>
          <tr>
            <th align="left" style="padding:10px; border:1px solid #d7e2d8; background:#f7fbf8;">개인정보 동의</th>
            <td style="padding:10px; border:1px solid #d7e2d8;">${inquiry.privacyAgreed ? "동의" : "미동의"}</td>
          </tr>
          <tr>
            <th align="left" style="padding:10px; border:1px solid #d7e2d8; background:#f7fbf8; vertical-align:top;">문의 내용</th>
            <td style="padding:10px; border:1px solid #d7e2d8; white-space:pre-wrap;">${escapeHtml(inquiry.message)}</td>
          </tr>
        </tbody>
      </table>
    </div>
  `;

  return { subject, text, html };
}

export default async function handler(request, response) {
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    return response.status(405).json({ ok: false, message: "Method not allowed." });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return response.status(503).json({
      ok: false,
      message: "RESEND_API_KEY is not configured.",
    });
  }

  const validation = validateInquiry(await getRequestBody(request));
  if (!validation.ok) {
    return response.status(400).json({ ok: false, message: validation.message });
  }

  const to = process.env.INQUIRY_EMAIL_TO || DEFAULT_RECIPIENT;
  const from = process.env.INQUIRY_EMAIL_FROM || DEFAULT_FROM;
  const email = buildEmail(validation.inquiry);

  try {
    const resendResponse = await fetch(RESEND_EMAILS_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to,
        subject: email.subject,
        text: email.text,
        html: email.html,
      }),
    });

    if (!resendResponse.ok) {
      const errorText = await resendResponse.text();
      return response.status(502).json({
        ok: false,
        message: "Failed to send inquiry email.",
        details: errorText,
      });
    }

    const data = await resendResponse.json();
    return response.status(200).json({ ok: true, id: data.id });
  } catch (error) {
    return response.status(500).json({
      ok: false,
      message: error instanceof Error ? error.message : "Unknown email error.",
    });
  }
}
