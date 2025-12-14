import jwt from "jsonwebtoken";

export const authorise = (req, res, next) => {
  try {
    let token = null;

    // Check Bearer token in headers
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    // Check token in query (optional)
    else if (req.query.token) {
      token = req.query.token;
    }

    // If no token → unauthorized
    if (!token) {
      return res.status(401).json({ message: "No token provided" });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach decoded user data to request
    req.user = decoded;

    next();
  } catch (err) {
    console.log("AUTH ERROR:", err);
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};
