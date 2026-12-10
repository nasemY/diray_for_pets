// models/anniversaryModel.js
const mongoose = require("mongoose");

const anniversarySchema = new mongoose.Schema(
  {
    groupId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Group",
      required: true,
    },
    name: {
      type: String,
      required: [true, "기념일 이름을 입력해 주세요."],
      trim: true,
    },
    date: {
      type: String, // YYYY-MM-DD
      required: [true, "날짜를 선택해 주세요."],
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Anniversary", anniversarySchema);
