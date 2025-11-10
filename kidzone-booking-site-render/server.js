import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import helmet from "helmet";
import morgan from "morgan";
import dotenv from "dotenv";
import { Resend } from "resend";
import { z } from "zod";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 10000;
const SITE_NAME = process.env.SITE_NAME || "KidZone KW";

// Security & middleware
app.use(helmet({
  contentSecurityPolicy: {
    useDefaults: true,
    directives: {
      "img-src": ["'self'", "data:"],
      "script-src": ["'self'"],
      "font-src": ["'self'", "https://fonts.gstatic.com"],
      "style-src": ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      "style-src": ["'self'", "'unsafe-inline'"],
      "connect-src": ["'self'"]
    }
  }
}));
app.use(morgan("tiny"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files
app.use(express.static(path.join(__dirname, "public")));

// Health check
app.get("/health", (req, res) => res.json({ ok: true, at: new Date().toISOString() }));

const bookingSchema = z.object({
  service: z.enum(["Escape Room", "Swimming Classes", "Piano Classes"]),
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(7).max(20),
  date: z.string().min(8),
  time: z.string().min(3),
  attendees: z.coerce.number().min(1).max(20),
  notes: z.string().max(1000).optional().default("")
});

app.post("/api/book", async (req, res) => {
  try {
    const data = bookingSchema.parse(req.body);

    const resend = new Resend(process.env.RESEND_API_KEY);
    const toOwner = process.env.MAIL_TO;
    const fromAddr = process.env.MAIL_FROM;

    if (!process.env.RESEND_API_KEY) {
      return res.status(500).json({ ok: false, error: "Missing RESEND_API_KEY" });
    }
    if (!toOwner || !fromAddr) {
      return res.status(500).json({ ok: false, error: "Missing MAIL_TO or MAIL_FROM" });
    }

    const subject = `New Booking • ${data.service} • ${data.name} • ${data.date} ${data.time}`;

    const html = `
      <div style="font-family:system-ui,Segoe UI,Arial,sans-serif;max-width:640px;margin:auto">
        <h2>${SITE_NAME} — Booking Details</h2>
        <p><strong>Service:</strong> ${data.service}</p>
        <p><strong>Name:</strong> ${data.name}</p>
        <p><strong>Email:</strong> ${data.email}</p>
        <p><strong>Phone:</strong> ${data.phone}</p>
        <p><strong>Date:</strong> ${data.date}</p>
        <p><strong>Time:</strong> ${data.time}</p>
        <p><strong>Attendees:</strong> ${data.attendees}</p>
        <p><strong>Notes:</strong> ${data.notes || "-"}</p>
        <hr/>
        <p>Sent from ${SITE_NAME} booking form.</p>
      </div>
    `;

    // send to owner
    const ownerResult = await resend.emails.send({
      from: fromAddr,
      to: [toOwner],
      subject,
      replyTo: data.email,
      html
    });
    console.log('Owner email sent:', ownerResult?.id || ownerResult);

    // confirmation to customer (best-effort)
    try {
      await resend.emails.send({
        from: fromAddr,
        to: [data.email],
        subject: `Your ${SITE_NAME} booking request: ${data.service} on ${data.date} ${data.time}`,
        replyTo: toOwner,
        html: `
          <div style="font-family:system-ui,Segoe UI,Arial,sans-serif;max-width:640px;margin:auto">
            <h2>Thanks, ${data.name}!</h2>
            <p>We received your booking request for <strong>${data.service}</strong>.</p>
            <p><strong>Date:</strong> ${data.date} &nbsp; <strong>Time:</strong> ${data.time}</p>
            <p><strong>Attendees:</strong> ${data.attendees}</p>
            <p>We'll get back to you to confirm shortly.</p>
            <p style="margin-top:24px">— ${SITE_NAME} Team</p>
          </div>
        `
      });
    } catch (e) {
      // ignore confirmation failure
    }

    res.json({ ok: true });
  } catch (err) {
    if (err?.issues) {
      return res.status(400).json({ ok: false, error: "Validation failed", details: err.issues });
    }
    console.error('Booking error:', err?.message || err);
    res.status(500).json({ ok: false, error: err?.message || "Server error" });
  }
});

// Fallback to index.html (single-page style routing)
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
