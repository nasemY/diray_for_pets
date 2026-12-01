const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: true,
  },
  name: {
    type: String,
    required: true, // 가족 홈에 표시될 보호자 이름 (예: 민지, 지민)
  },
});

module.exports = mongoose.model("User", userSchema);
