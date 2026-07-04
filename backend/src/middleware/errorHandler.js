const chalk = require("chalk").default;
const boxen = require("boxen").default;

// Centralized error handler
module.exports = (err, req, res, next) => {
  const status = err.status || 500;
  const message = err.message || "Internal Server Error";

  // Readable terminal output
  const header = chalk.white.bgRed.bold(` ERROR ${status} `);
  const body = chalk.red(message);
  // include stack in dev
  const stack = process.env.NODE_ENV !== "production" && err.stack ? `\n${chalk.gray(err.stack)}` : "";

  // Print boxed error to terminal
  const boxed = boxen(`${body}${stack}`, { padding: 1, margin: 1, borderStyle: "round" });
  console.error(header);
  console.error(boxed);

  // JSON response for clients
  res.status(status).json({
    error: {
      message,
      ...(process.env.NODE_ENV !== "production" && { stack: err.stack }),
    },
  });
};
