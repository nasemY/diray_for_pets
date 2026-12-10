// models/placeModel.js
const mongoose = require("mongoose");

const placeSchema = new mongoose.Schema(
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
    authorName: {
      type: String,
      required: true,
    },
    name: {
      type: String,
      required: [true, "장소 이름을 입력해 주세요."],
      trim: true,
    },
    category: {
      type: String,
      enum: ["카페", "공원", "숙소", "식당"],
      default: "카페",
    },
    region: {
      type: String,
      enum: ["경북", "부산", "서울", "기타"],
      default: "경북",
    },
    address: {
      type: String,
      required: [true, "주소를 입력해 주세요."],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "장소 소개 및 방문 후기를 입력해 주세요."],
      trim: true,
    },
    precautions: {
      type: String,
      default: "",
      trim: true,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Place", placeSchema);
