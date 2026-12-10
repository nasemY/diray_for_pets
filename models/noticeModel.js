// models/noticeModel.js
const mongoose = require("mongoose");

const noticeSchema = new mongoose.Schema(
  {
    groupId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Group",
      required: true,
    },
    authorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    name: {
      type: String,
      required: true, // EJS에서 notice.name으로 출력
    },
    category: {
      type: String,
      enum: ["공지", "소통"],
      default: "공지",
    },
    title: {
      type: String,
      required: [true, "제목을 입력해 주세요."],
      trim: true,
    },
    content: {
      type: String,
      required: [true, "내용을 입력해 주세요."],
      trim: true,
    },
    date: {
      type: String, // YYYY-MM-DD
      required: true,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Notice", noticeSchema);
