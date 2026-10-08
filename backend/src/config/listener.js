const sendEmail = require("../service/email.service.js");


const sendEmailTo = async (email, otp) => {
  try {
    const subject = "Test Email from LinkTree Platform";
    const text = `This is a test email sent from the LinkTree platform. Your OTP is: ${otp}`;
    const html = `<p>This is a test email sent from the LinkTree platform.</p><p>Your OTP is: <strong>${otp}</strong></p>`;
    sendEmail(email, subject, text, html);
  } catch (error) {
    console.error("Error sending test email:", error);
  }
};

module.exports = { sendEmailTo };
