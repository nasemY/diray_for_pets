const asyncHandler = require("express-async-handler");
const crypto = require("crypto");
const Group = require("../models/groupModel");
const User = require("../models/userModel");

// 헷갈리는 글자(0, O, 1, I)를 뺀 초대 코드용 문자
const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

const alertBack = (res, message) =>
  res.send(`<script>alert('${message}'); history.back();</script>`);

// 6자리 코드 만들기
const makeCode = () => {
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += CODE_CHARS[crypto.randomInt(CODE_CHARS.length)];
  }
  return code;
};

// DB에 없는 코드가 나올 때까지 만들기
const createUniqueCode = async () => {
  for (let i = 0; i < 10; i++) {
    const code = makeCode();
    const exists = await Group.exists({ inviteCode: code });
    if (!exists) return code;
  }
  throw new Error("초대 코드를 만들지 못했습니다. 다시 시도해 주세요.");
};

// 로그인한 사용자가 속한 가족 가져오기 (구성원 이름까지 함께). 없으면 null
const getMyGroup = async (userId) => {
  if (!userId) return null;

  const user = await User.findById(userId);
  if (!user || !user.groupId) return null;

  return Group.findById(user.groupId).populate("members.user", "name username");
};

// 화면에 보여줄 구성원 목록: [{ name, role }]
const formatMembers = (group) =>
  group.members.map((m) => ({
    name: m.user ? m.user.name || m.user.username : "알 수 없음",
    role: m.role,
  }));

// @desc 가족 만들기/참여 화면
// @route GET /groups
const getGroupPage = asyncHandler(async (req, res) => {
  const group = await getMyGroup(req.user.id);

  // 이미 가족이 있으면 가족 관리 화면으로
  if (group) return res.redirect("/family/members");

  res.render("groups");
});

// @desc 가족 만들기
// @route POST /groups
const createGroup = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const familyName = (req.body.familyName || "").trim();

  if (!familyName) {
    return alertBack(res, "가족 이름을 입력해 주세요.");
  }

  const user = await User.findById(userId);
  if (!user) {
    return alertBack(
      res,
      "사용자 정보를 찾을 수 없습니다. 다시 로그인해 주세요.",
    );
  }
  if (user.groupId) {
    return alertBack(res, "이미 가족에 속해 있습니다.");
  }

  const group = await Group.create({
    name: familyName,
    inviteCode: await createUniqueCode(),
    owner: userId,
    members: [{ user: userId, role: "대표 보호자" }],
  });

  await User.findByIdAndUpdate(userId, { groupId: group._id });

  res.redirect("/family");
});

// @desc 초대 코드로 가족 참여
// @route POST /groups/join
const joinGroup = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const inviteCode = (req.body.inviteCode || "").trim().toUpperCase();

  if (!inviteCode) {
    return alertBack(res, "초대 코드를 입력해 주세요.");
  }

  const user = await User.findById(userId);
  if (!user) {
    return alertBack(
      res,
      "사용자 정보를 찾을 수 없습니다. 다시 로그인해 주세요.",
    );
  }
  if (user.groupId) {
    return alertBack(res, "이미 가족에 속해 있습니다.");
  }

  const group = await Group.findOne({ inviteCode });
  if (!group) {
    return alertBack(res, "초대 코드가 올바르지 않습니다.");
  }

  // 이미 구성원이 아닐 때만 추가
  await Group.updateOne(
    { _id: group._id, "members.user": { $ne: userId } },
    { $push: { members: { user: userId, role: "보호자" } } },
  );

  await User.findByIdAndUpdate(userId, { groupId: group._id });

  res.redirect("/family");
});

module.exports = {
  getGroupPage,
  createGroup,
  joinGroup,
  getMyGroup,
  formatMembers,
};
