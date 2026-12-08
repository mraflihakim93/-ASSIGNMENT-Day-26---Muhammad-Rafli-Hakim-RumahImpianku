import jwt from "jsonwebtoken";

export const JWT_SECRET =
  process.env.JWT_SECRET || "dev-secret-ganti-di-produksi";

export function signToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES || "7d" }
  );
}

export function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");
  if (scheme !== "Bearer" || !token) {
    return res
      .status(401)
      .json({ success: false, message: "Token tidak ditemukan. Silakan login." });
  }
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    return res
      .status(401)
      .json({ success: false, message: "Token tidak valid atau sudah kedaluwarsa." });
  }
}
