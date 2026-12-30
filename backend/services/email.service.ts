type ResendResponse = { id?: string; message?: string; error?: { message?: string } };

export async function sendOtpEmail(to: string, code: string) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM;
  if (!apiKey || !from) throw new Error("Email delivery is not configured. Set RESEND_API_KEY and RESEND_FROM in the backend environment.");

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [to],
      subject: "Your AIgency verification code",
      html: `<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;color:#17151a"><h1 style="font-size:22px">Verify your email</h1><p>Enter this code in AIgency to continue:</p><p style="font-size:32px;font-weight:700;letter-spacing:8px">${code}</p><p>This code expires in 10 minutes. If you did not request it, you can ignore this email.</p></div>`,
      text: `Your AIgency verification code is ${code}. It expires in 10 minutes. If you did not request it, ignore this email.`,
    }),
  });

  const result = await response.json().catch(() => ({})) as ResendResponse;
  if (!response.ok) throw new Error(result.message ?? result.error?.message ?? `Resend email request failed (${response.status}).`);
}
