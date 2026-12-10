// middlewares/errorHandler.js
const mongoose = require("mongoose");

// URL 파라미터(:id, :diaryId, :careId, :growthId)의 ObjectId 형식 사전 검증 미들웨어
const validateObjectIds = (req, res, next) => {
  const idParams = ["id", "diaryId", "careId", "growthId", "commentId"];
  for (const param of idParams) {
    if (
      req.params[param] &&
      !mongoose.Types.ObjectId.isValid(req.params[param])
    ) {
      return res.status(404).render("error", {
        statusCode: 404,
        message: "요청하신 페이지를 찾을 수 없습니다. (잘못된 접근 경로)",
      });
    }
  }
  next();
};

// 404 Not Found 핸들러 (등록되지 않은 경로)
const notFoundHandler = (req, res, next) => {
  res.status(404).render("error", {
    statusCode: 404,
    message: "요청하신 페이지를 찾을 수 없습니다.",
  });
};

// 전역 에러 처리 미들웨어 (app.js 맨 마지막에 등록)
const errorHandler = (err, req, res, next) => {
  console.error("서버 에러 로그:", err);

  // 1. Mongoose CastError (잘못된 ObjectId 형식)
  if (err.name === "CastError") {
    return res.status(404).render("error", {
      statusCode: 404,
      message: "존재하지 않거나 잘못된 데이터 ID입니다.",
    });
  }

  // 2. Mongoose ValidationError (필수 항목 누락 등)
  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors)
      .map((e) => e.message)
      .join("\\n");
    return res.send(`<script>alert('${messages}'); history.back();</script>`);
  }

  // 3. Multer 파일 업로드 용량/형식 오류
  if (err.name === "MulterError") {
    return res.send(
      `<script>alert('파일 업로드 중 오류가 발생했습니다: ${err.message}'); history.back();</script>`,
    );
  }

  // 4. 그 외 일반 500 에러
  const statusCode = err.statusCode || 500;
  res.status(statusCode).render("error", {
    statusCode,
    message: err.message || "서버 내부 오류가 발생했습니다.",
  });
};

module.exports = {
  validateObjectIds,
  notFoundHandler,
  errorHandler,
};
