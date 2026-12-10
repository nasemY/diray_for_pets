// models/diaryModel.js
const mongoose = require("mongoose");

const diarySchema = new mongoose.Schema(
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
    category: {
      type: String,
      enum: ["일상", "여행"],
      default: "일상",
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
      type: Date,
      default: Date.now,
    },
    location: {
      type: String,
      default: "",
      trim: true,
    },
    images: {
      type: [String],
      default: [],
    },
    likes: {
      type: Number,
      default: 0,
    },
    likedBy: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: "User",
      default: [],
    },
  },

  { timestamps: true },
);

module.exports = mongoose.model("Diary", diarySchema);
