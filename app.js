const express = require("express");
const path = require("path");
const fs = require("fs");

const app = express();
const port = 3000;

// EJS 설정
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// 정적 파일 등록
app.use(express.static(path.join(__dirname, "public")));

// 미들웨어 등록
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 라우터 등록
app.use("/", require("./routes/mainRoutes"));

// 서버 실행
app.listen(port, () => {
    console.log(`${port}번 포트에서 서버 실행 중`);
});