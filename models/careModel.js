// models/careModel.js
const mongoose = require("mongoose");

const careSchema = new mongoose.Schema(
  {
    petId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Pet",
      required: true,
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    // 로그인한 보호자 이름 자동 기록
    member: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      enum: ["식사 · 생활", "산책 · 활동", "건강 · 관리", "기타"],
      default: "식사 · 생활",
    },
    title: {
      type: String,
      required: [true, "일정 내용을 입력해 주세요."],
      trim: true,
    },
    date: {
      type: String, // YYYY-MM-DD
      required: [true, "날짜를 선택해 주세요."],
    },
    year: {
      type: Number,
      required: true,
    },
    month: {
      type: Number,
      required: true,
    },
    day: {
      type: Number,
      required: true,
    },
    time: {
      type: String,
      default: "",
    },
    completed: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Care", careSchema);
