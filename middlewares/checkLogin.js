const jwt = require("jsonwebtoken");
require("dotenv").config();
const jwtSecret = process.env.JWT_SECRET;

// 로그인 없이 접근할 수 있는 주소
const publicPaths = ["/", "/register", "/logout"];

const checkLogin = (req, res, next) => {
  console.log(req.method, req.path);
  res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");

  if (publicPaths.includes(req.path)) {
    return next();
  }

  const token = req.cookies.token;
  if (!token) {
    return res.redirect("/");
  }

  try {
    const decoded = jwt.verify(token, jwtSecret);
    req.user = decoded; // /family 등에서 req.user.id를 씀
    req.username = decoded.username; // 기존 코드 호환용
    next();
  } catch (error) {
    res.clearCookie("token"); // 잘못된 토큰은 지우고 로그인으로
    return res.redirect("/");
  }
};

module.exports = checkLogin;
