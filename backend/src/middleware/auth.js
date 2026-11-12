const jwt = require("jsonwebtoken");
const { User } = require("../models/User.js");
async function authenticate(req, res, next) {
  try {
    const bearerToken = (req.get("authorization") || "").match(/^Bearer\s+(.+)$/i)?.[1];
    const token = bearerToken || req.cookies?.foodshare_token;
    if (!token) return res.status(401).json({ message: "Please sign in to continue." });
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.sub);
    if (!user) return res.status(401).json({ message: "Your account is no longer available." });
    req.user = user;
    return next();
  } catch {
    return res.status(401).json({ message: "Your session is invalid or expired. Please sign in again." });
  }
}

function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ message: "Please sign in to continue." });
    if (!roles.includes(req.user.role)) return res.status(403).json({ message: "You do not have permission to do that." });
    return next();
  };
}

const publicUser = (user) => ({ _id: user._id, id: user._id, name: user.name, email: user.email, role: user.role });

module.exports = { authenticate, authorize, publicUser };
