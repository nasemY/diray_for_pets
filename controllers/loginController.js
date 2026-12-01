const asyncHandler = require("express-async-handler");
const User = require("../models/userModel"); // ← 파일명 맞춤
const bcrypt = require("bcrypt");
require("dotenv").config();
const jwt = require("jsonwebtoken");
const jwtSecret = process.env.JWT_SECRET;

// @desc 회원가입 화면
// @route GET /register
const getRegister = (req, res) => {
  res.render("register");
};

// @desc 회원가입 처리
// @route POST /register
const registerUser = asyncHandler(async (req, res) => {
  const { username, password, password2, name } = req.body;

  if (password !== password2) {
    return res.send(
      "<script>alert('비밀번호가 일치하지 않습니다.'); history.back();</script>",
    );
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  await User.create({
    username,
    password: hashedPassword,
    name: name || username, // register.ejs에 name 필드가 없으면 아이디를 이름으로 사용
  });

  res.redirect("/");
});

// @desc 로그인 화면
// @route GET /
const getlogin = (req, res) => {
  res.render("home");
};

// @desc 로그인 처리
// @route POST /
const loginUser = asyncHandler(async (req, res) => {
  const { username, password } = req.body;

  const user = await User.findOne({ username });
  if (!user) {
    return res.send(
      "<script>alert('일치하는 사용자가 없습니다.'); history.back();</script>",
    );
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    return res.send(
      "<script>alert('비밀번호가 일치하지 않습니다.'); history.back();</script>",
    );
  }

  const token = jwt.sign({ id: user._id, name: user.name }, jwtSecret);
  res.cookie("token", token, { httpOnly: true });
  res.redirect("/family");
});

// @desc 로그아웃 처리
// @route GET /logout
const logout = (req, res) => {
  res.clearCookie("token");
  res.redirect("/");
};

module.exports = {
  getRegister,
  registerUser,
  getlogin,
  loginUser,
  logout,
};
