// models/groupModel.js
const mongoose = require("mongoose");

const groupSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    inviteCode: { type: String, required: true, unique: true },
    members: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        role: { type: String, default: "보호자" },
      },
    ],
  },
  { timestamps: true },
);

module.exports = mongoose.model("Group", groupSchema);
