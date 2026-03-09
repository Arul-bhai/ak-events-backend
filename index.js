const nodemailer = require('nodemailer');
const { v4: uuidv4 } = require('uuid');

const bookings = [];

const eventPackages = {
  'wedding':    { name: 'Royal Wedding',          price: 150000 },
  'corporate':  { name: 'Corporate Gala',          price: 80000  },
  'birthday':   { name: 'Birthday Extravaganza',   price: 40000  },
  'concert':    { name: 'Concert & Live Shows',    price: 200000 },
  'conference': { name: 'Conference & Seminar',    price: 60000  },
  'cultural':   { name: 'Cultural Celebration',    price: 50000  },
};

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: 'kartheebanaravindhan@gmail.com',
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});

module.exports = async function handler(req, res) {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();

  const url = req.url || '';

  // ─── GET /api/health ───────────────────────────────────────────────────────
  if (req.method === 'GET' && url.includes('/health')) {
    return res.json({ status: 'AK Events API running ✅', bookings: bookings.length });
  }

  // ─── GET /api/packages ────────────────────────────────────────────────────
  if (req.method === 'GET' && url.includes('/packages')) {
    return res.json({ success: true, packages: eventPackages });
  }

  // ─── GET /api/bookings ────────────────────────────────────────────────────
  if (req.method === 'GET' && url.includes('/bookings')) {
    return res.json({ success: true, bookings });
  }

  // ─── POST /api/book ───────────────────────────────────────────────────────
  if (req.method === 'POST' && url.includes('/book')) {
    const { name, email, phone, eventType, eventDate, venue, guests, message } = req.body;

    if (!name || !email || !phone || !eventType || !eventDate) {
      return res.status(400).json({ success: false, error: 'Missing required fields' });
    }

    const bookingId = 'AK-' + uuidv4().slice(0, 8).toUpperCase();
    const pkg = eventPackages[eventType] || { name: eventType, price: 0 };
    const booking = {
      id: bookingId, name, email, phone,
      eventType, eventTypeName: pkg.name,
      eventDate, venue: venue || 'TBD',
      guests: guests || 'TBD',
      message: message || '',
      price: pkg.price,
      status: 'Confirmed',
      createdAt: new Date().toISOString(),
    };
    bookings.push(booking);

    const formattedDate = new Date(eventDate).toLocaleDateString('en-IN', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    });

    // ── Customer email ──────────────────────────────────────────────────────
    const customerMail = {
      from: '"AK Events" <kartheebanaravindhan@gmail.com>',
      to: email,
      subject: `✅ Booking Confirmed! ${bookingId} — AK Events`,
      html: `
        <div style="font-family:'Helvetica Neue',Arial,sans-serif;max-width:600px;margin:0 auto;background:#0a0a0a;color:#fff;border-radius:16px;overflow:hidden;">
          <div style="background:linear-gradient(135deg,#d4af37,#f5d673,#d4af37);padding:40px;text-align:center;">
            <h1 style="margin:0;font-size:32px;color:#0a0a0a;font-weight:900;letter-spacing:-1px;">AK EVENTS</h1>
            <p style="margin:8px 0 0;color:#0a0a0a;font-size:14px;font-weight:600;letter-spacing:3px;">PREMIUM EVENT MANAGEMENT</p>
          </div>
          <div style="padding:40px;">
            <h2 style="color:#d4af37;margin:0 0 8px;">🎉 Booking Confirmed!</h2>
            <p style="color:#aaa;margin:0 0 30px;">Dear ${name}, your event has been successfully booked.</p>
            <div style="background:#1a1a1a;border:1px solid #d4af37;border-radius:12px;padding:24px;margin-bottom:24px;">
              <p style="color:#d4af37;font-size:12px;font-weight:700;letter-spacing:2px;margin:0 0 16px;">BOOKING DETAILS</p>
              <table style="width:100%;border-collapse:collapse;">
                <tr><td style="color:#888;padding:8px 0;border-bottom:1px solid #222;">Booking ID</td><td style="color:#fff;font-weight:700;text-align:right;border-bottom:1px solid #222;">${bookingId}</td></tr>
                <tr><td style="color:#888;padding:8px 0;border-bottom:1px solid #222;">Event Type</td><td style="color:#fff;font-weight:700;text-align:right;border-bottom:1px solid #222;">${pkg.name}</td></tr>
                <tr><td style="color:#888;padding:8px 0;border-bottom:1px solid #222;">Event Date</td><td style="color:#fff;font-weight:700;text-align:right;border-bottom:1px solid #222;">${formattedDate}</td></tr>
                <tr><td style="color:#888;padding:8px 0;border-bottom:1px solid #222;">Venue</td><td style="color:#fff;font-weight:700;text-align:right;border-bottom:1px solid #222;">${venue || 'To be confirmed'}</td></tr>
                <tr><td style="color:#888;padding:8px 0;border-bottom:1px solid #222;">Guests</td><td style="color:#fff;font-weight:700;text-align:right;border-bottom:1px solid #222;">${guests || 'TBD'}</td></tr>
                <tr><td style="color:#888;padding:8px 0;">Est. Price</td><td style="color:#d4af37;font-weight:700;font-size:18px;text-align:right;">₹${pkg.price.toLocaleString('en-IN')}</td></tr>
              </table>
            </div>
            <p style="color:#aaa;line-height:1.7;">Our team will contact you within <strong style="color:#fff;">24 hours</strong> to finalise your event details.</p>
            <div style="text-align:center;margin-top:32px;">
              <a href="mailto:kartheebanaravindhan@gmail.com" style="color:#d4af37;font-weight:700;">kartheebanaravindhan@gmail.com</a>
            </div>
          </div>
          <div style="background:#111;padding:20px;text-align:center;">
            <p style="color:#555;font-size:12px;margin:0;">© 2025 AK Events. All rights reserved.</p>
          </div>
        </div>`,
    };

    // ── Owner notification email ─────────────────────────────────────────────
    const ownerMail = {
      from: '"AK Events System" <kartheebanaravindhan@gmail.com>',
      to: 'kartheebanaravindhan@gmail.com',
      subject: `🔔 New Booking: ${bookingId} | ${pkg.name} | ${name}`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#fff;border:2px solid #d4af37;border-radius:12px;overflow:hidden;">
          <div style="background:#d4af37;padding:24px;text-align:center;">
            <h1 style="margin:0;font-size:22px;color:#000;font-weight:900;">🎊 NEW EVENT BOOKING</h1>
          </div>
          <div style="padding:32px;">
            <table style="width:100%;border-collapse:collapse;">
              <tr style="background:#f9f9f9;"><td style="padding:12px;font-weight:700;color:#555;border:1px solid #eee;">Booking ID</td><td style="padding:12px;font-weight:900;border:1px solid #eee;">${bookingId}</td></tr>
              <tr><td style="padding:12px;font-weight:700;color:#555;border:1px solid #eee;">Customer</td><td style="padding:12px;border:1px solid #eee;">${name}</td></tr>
              <tr style="background:#f9f9f9;"><td style="padding:12px;font-weight:700;color:#555;border:1px solid #eee;">Email</td><td style="padding:12px;border:1px solid #eee;"><a href="mailto:${email}">${email}</a></td></tr>
              <tr><td style="padding:12px;font-weight:700;color:#555;border:1px solid #eee;">Phone</td><td style="padding:12px;border:1px solid #eee;"><a href="tel:${phone}">${phone}</a></td></tr>
              <tr style="background:#f9f9f9;"><td style="padding:12px;font-weight:700;color:#555;border:1px solid #eee;">Event</td><td style="padding:12px;border:1px solid #eee;">${pkg.name}</td></tr>
              <tr><td style="padding:12px;font-weight:700;color:#555;border:1px solid #eee;">Date</td><td style="padding:12px;border:1px solid #eee;">${formattedDate}</td></tr>
              <tr style="background:#f9f9f9;"><td style="padding:12px;font-weight:700;color:#555;border:1px solid #eee;">Venue</td><td style="padding:12px;border:1px solid #eee;">${venue || 'Not specified'}</td></tr>
              <tr><td style="padding:12px;font-weight:700;color:#555;border:1px solid #eee;">Guests</td><td style="padding:12px;border:1px solid #eee;">${guests || 'Not specified'}</td></tr>
              <tr style="background:#fff3cd;"><td style="padding:12px;font-weight:700;color:#555;border:1px solid #eee;">Est. Revenue</td><td style="padding:12px;font-weight:900;font-size:20px;color:#d4af37;border:1px solid #eee;">₹${pkg.price.toLocaleString('en-IN')}</td></tr>
              <tr><td style="padding:12px;font-weight:700;color:#555;border:1px solid #eee;">Message</td><td style="padding:12px;border:1px solid #eee;">${message || 'None'}</td></tr>
            </table>
            <p style="margin-top:20px;color:#888;font-size:12px;">Received: ${new Date().toLocaleString('en-IN')}</p>
          </div>
        </div>`,
    };

    try {
      await transporter.sendMail(customerMail);
      await transporter.sendMail(ownerMail);
    } catch (err) {
      console.error('Email error:', err.message);
    }

    return res.json({ success: true, bookingId, booking });
  }

  return res.status(404).json({ error: 'Route not found' });
};
