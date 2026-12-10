// models/growthModel.js
const mongoose = require("mongoose");

const growthSchema = new mongoose.Schema(
  {
    petId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Pet",
      required: true,
    },
    date: {
      type: String, // YYYY-MM-DD
      required: [true, "측정 날짜를 선택해 주세요."],
    },
    weight: {
      type: Number,
      required: [true, "체중을 입력해 주세요."],
      min: 0,
    },
    height: {
      type: Number,
      required: [true, "키를 입력해 주세요."],
      min: 0,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Growth", growthSchema);
