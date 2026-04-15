const transporter = require("../config/email");

async function sendBookingConfirmation(user, event, ticketsCount) {
  if (!transporter || !user?.email) {
    return { sent: false, reason: "Email transport not configured" };
  }

  await transporter.sendMail({
    from: process.env.SMTP_FROM || "no-reply@department-events.local",
    to: user.email,
    subject: `Booking Confirmed: ${event.title}`,
    html: `
      <h2>Booking Confirmed</h2>
      <p>Hello ${user.name},</p>
      <p>Your booking for <strong>${event.title}</strong> is confirmed.</p>
      <ul>
        <li>Date: ${new Date(event.date).toLocaleString()}</li>
        <li>Venue: ${event.venue}</li>
        <li>Tickets: ${ticketsCount}</li>
      </ul>
      <p>See you at the event.</p>
    `
  });

  return { sent: true };
}

module.exports = { sendBookingConfirmation };
