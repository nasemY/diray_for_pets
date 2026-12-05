const express = require("express");
const cookieParser = require("cookie-parser");
const dbConnect = require("./config/dbConnect");
const path = require("path");
const methodOverride = require("method-override");

const app = express();
const port = 3000;

// EJS 설정
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

dbConnect();

// 정적 파일 등록
app.use(express.static(path.join(__dirname, "public")));

// 미들웨어 등록
// 미들웨어 등록
app.use(methodOverride("_method"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// 라우터 등록
app.use("/", require("./routes/loginRoutes"));
app.use("/", require("./routes/mainRoutes"));

// 404 오류 처리
app.use((req, res) => {
    res.status(404).render("error", {
        statusCode: 404,
        message: "페이지를 찾을 수 없습니다."
    });
});

// 서버 오류 처리
app.use((err, req, res, next) => {
    console.error(err);

    if (res.headersSent) {
        return next(err);
    }

    res.status(500).render("error", {
        statusCode: 500,
        message: "서버 오류가 발생했습니다."
    });
});

// 서버 실행
app.listen(port, () => {
  console.log(`${port}번 포트에서 서버 실행 중`);
});
