function notFound(req, res) {
  res.status(404).json({ message: "API route not found." });
}

function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  if (error?.name === "ValidationError") {
    const message = Object.values(error.errors).map((item) => item.message).join(" ");
    return res.status(400).json({ message });
  }
  if (error?.name === "CastError") return res.status(400).json({ message: "The supplied ID or value is invalid." });
  if (error?.code === 11000) return res.status(409).json({ message: "An account with that email already exists." });
  if (error?.name === "MulterError") {
    const message = error.code === "LIMIT_FILE_SIZE" ? "Choose an image under 4 MB." : "The image could not be uploaded.";
    return res.status(400).json({ message });
  }
  const status = Number.isInteger(error.status) ? error.status : 500;
  if (status >= 500) console.error(error);
  return res.status(status).json({ message: status >= 500 ? "Something went wrong on the server." : error.message });
}

function httpError(status, message) {
  return Object.assign(new Error(message), { status });
}

module.exports = { notFound, errorHandler, httpError };
