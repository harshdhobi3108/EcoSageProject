const { verifyToken } = require("@clerk/backend");

async function requireAuth(req, res, next) {
  try {
    const authorization = req.headers.authorization || "";

    if (!authorization.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const token = authorization.slice(7);

    const claims = await verifyToken(token, {
      secretKey: process.env.CLERK_SECRET_KEY,
    });

    if (!claims?.sub) {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication token.",
      });
    }

    req.auth = { userId: claims.sub };
    next();
  } catch (error) {
    console.error("Clerk verification failed:", error.message);

    return res.status(401).json({
      success: false,
      message: "Session expired or invalid.",
    });
  }
}

module.exports = requireAuth;
