import express from "express";
import nodemailer from "nodemailer";
import bodyParser from "body-parser";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(cors());
app.use(bodyParser.json());

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

app.get("/", (req, res) => {
  res.send("OTP Email Service is running");
});

// ✅ POST endpoint to send OTP
app.post("/send-otp", async (req, res) => {
  const { username, email } = req.body;

  if (!username || !email)
    return res.status(400).json({ success: false, error: "Missing fields" });

  const otp = Math.floor(1000 + Math.random() * 9000);

  const mailOptions = {
    from: `"My Secure App" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: "Your OTP Code",
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;border:1px solid #ddd;padding:20px;border-radius:8px;">
        <h2 style="color:#007bff;text-align:center;">Your OTP Code</h2>
        <p>Hi <b>${username}</b>,</p>
        <p>Use this One-Time Password (OTP) to verify your email. It’s valid for the next 10 minutes.</p>
        <div style="font-size:28px;letter-spacing:6px;text-align:center;color:#007bff;font-weight:bold;margin:30px 0;">
          ${otp}
        </div>
        <p>If you didn’t request this, please ignore this email.</p>
        <p>Thank you,<br><b>My Secure App</b></p>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(` OTP sent to ${email}`);
    res.json({ success: true });
  } catch (err) {
    console.error(" Email sending failed:", err);
    res.json({ success: false, error: err.message });
  }
});

const PORT = 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
