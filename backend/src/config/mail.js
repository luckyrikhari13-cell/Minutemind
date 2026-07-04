require("dotenv").config();

const mailConfig = {
  get host() {
    return process.env.SMTP_HOST || process.env.EMAIL_HOST || "smtp.gmail.com";
  },
  get port() {
    return Number(process.env.SMTP_PORT || process.env.EMAIL_PORT || 587);
  },
  get secure() {
    return (process.env.SMTP_SECURE === "true") || (process.env.EMAIL_SECURE === "true");
  },
  get user() {
    return process.env.EMAIL_USER || process.env.SMTP_USER || "";
  },
  get pass() {
    return process.env.EMAIL_PASS || process.env.SMTP_PASS || "";
  },
  get from() {
    return process.env.SMTP_FROM || process.env.EMAIL_FROM || process.env.EMAIL_USER || process.env.SMTP_USER || "minutemind@example.com";
  },
};

module.exports = mailConfig;
