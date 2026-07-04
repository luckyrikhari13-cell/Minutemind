require("dotenv").config();

const calendarConfig = {
  get clientId() {
    return process.env.GOOGLE_CLIENT_ID || "";
  },
  get clientSecret() {
    return process.env.GOOGLE_CLIENT_SECRET || "";
  },
  get redirectUri() {
    return process.env.GOOGLE_REDIRECT_URI || "urn:ietf:wg:oauth:2.0:oob";
  },
  get refreshToken() {
    return process.env.GOOGLE_REFRESH_TOKEN || "";
  },
  get calendarId() {
    return process.env.GOOGLE_CALENDAR_ID || "primary";
  },
  get mockMode() {
    return process.env.GOOGLE_CALENDAR_MOCK_MODE === "true";
  },
};

module.exports = calendarConfig;
