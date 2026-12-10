const mongoose = require("mongoose");

const petSchema = new mongoose.Schema(
  {
    groupId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Group",
      required: true,
    },
    photo: {
      type: String,
      default: "",
    },
    name: {
      type: String,
      required: [true, "반려동물 이름을 입력해 주세요."],
      trim: true,
    },
    species: {
      type: String,
      default: "강아지",
    },
    breed: {
      type: String,
      default: "",
      trim: true,
    },
    gender: {
      type: String,
      enum: ["여아", "남아"],
      default: "여아",
    },
    birthday: {
      type: Date,
      default: null,
    },
    weight: {
      type: Number,
      default: null,
      min: 0,
    },
    note: {
      type: String,
      default: "",
      trim: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

// 생일(birthday)로부터 현재 나이(살) 자동 계산 -> EJS에서 pet.age로 바로 사용 가능
petSchema.virtual("age").get(function () {
  if (!this.birthday) return 0;
  const today = new Date();
  const birth = new Date(this.birthday);
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return Math.max(0, age);
});

module.exports = mongoose.model("Pet", petSchema);
