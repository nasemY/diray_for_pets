const express = require("express");
const cookieParser = require("cookie-parser");
const dbConnect = require("./config/dbConnect");
const checkLogin = require("./middlewares/checkLogin");
const { notFoundHandler, errorHandler } = require("./middlewares/errorHandler");
const mainRoutes = require("./routes/mainRoutes");
const loginRoutes = require("./routes/loginRoutes");
const groupRoutes = require("./routes/groupRoutes");
const petRoutes = require("./routes/petRoutes");
const methodOverride = require("method-override");

const path = require("path");
const fs = require("fs");

const app = express();
const port = 3000;

// EJS 설정
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

dbConnect();

// 정적 파일 등록
app.use(express.static(path.join(__dirname, "public")));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// 미들웨어 등록
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(methodOverride("_method"));

app.use((req, res, next) => {
  console.log(req.method, req.originalUrl);
  next();
});

// 라우터 등록
app.use("/", loginRoutes);
app.use("/", checkLogin);
app.use("/groups", groupRoutes);
app.use("/pets", petRoutes);
app.use("/", mainRoutes);

//  모든 라우터 뒤에 404 및 전역 에러 핸들러 배치
app.use(notFoundHandler);
app.use(errorHandler);

// 서버 실행
app.listen(port, () => {
  console.log(`${port}번 포트에서 서버 실행 중`);
});
