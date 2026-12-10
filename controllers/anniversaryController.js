const mongoose = require("mongoose");
const asyncHandler = require("express-async-handler");
const Anniversary = require("../models/anniversaryModel");
const { getMyGroup } = require("./groupController");
const { createFamilyNotification } = require("./notificationController");

const alertBack = (res, message) =>
  res.send(`<script>alert('${message}'); history.back();</script>`);

// @desc 기념일 목록 (anniversaries.ejs)
// @route GET /anniversaries
const getAnniversaries = asyncHandler(async (req, res) => {
  const group = await getMyGroup(req.user?.id);
  if (!group) return res.redirect("/groups");

  const anniversaries = await Anniversary.find({ groupId: group._id }).sort({
    date: 1,
    createdAt: 1,
  });

  res.render("anniversaries", { anniversaries });
});

// @desc 기념일 등록 화면 (addAnniversary.ejs)
// @route GET /anniversaries/add
const getAddAnniversaryPage = asyncHandler(async (req, res) => {
  const group = await getMyGroup(req.user?.id);
  if (!group) return res.redirect("/groups");

  res.render("addAnniversary");
});

// @desc 기념일 등록 처리 (Create)
// @route POST /anniversaries/add
const createAnniversary = asyncHandler(async (req, res) => {
  const group = await getMyGroup(req.user?.id);
  if (!group) return res.redirect("/groups");

  const { name, date } = req.body;
  if (!name?.trim() || !date?.trim()) {
    return alertBack(res, "기념일 이름과 날짜를 모두 입력해 주세요.");
  }

  await Anniversary.create({
    groupId: group._id,
    name: name.trim(),
    date: date.trim(),
  });

  // ▼ ② 바로 아래(res.redirect 위)에 알림 생성 함수 호출
  await createFamilyNotification({
    groupId: group._id,
    actorUserId: req.user.id,
    title: "새로운 가족 기념일 등록",
    content: `"${name.trim()}" (${date.trim()}) 기념일이 등록되었습니다.`,
    url: "/anniversaries",
  });

  res.redirect("/anniversaries");
});

// @desc 기념일 수정 화면 (updateAnniversary.ejs)
// @route GET /anniversaries/:id/edit
const getEditAnniversaryPage = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(404).render("error", {
      statusCode: 404,
      message: "기념일을 찾을 수 없습니다.",
    });
  }

  const group = await getMyGroup(req.user?.id);
  const anniversary = await Anniversary.findById(req.params.id);

  if (!anniversary) {
    return res.status(404).render("error", {
      statusCode: 404,
      message: "기념일을 찾을 수 없습니다.",
    });
  }
  if (!group || anniversary.groupId.toString() !== group._id.toString()) {
    return res.status(403).render("error", {
      statusCode: 403,
      message: "수정 권한이 없습니다.",
    });
  }

  res.render("updateAnniversary", { anniversary });
});

// @desc 기념일 수정 처리 (Update)
// @route PUT /anniversaries/:id
const updateAnniversary = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(404).render("error", {
      statusCode: 404,
      message: "기념일을 찾을 수 없습니다.",
    });
  }

  const group = await getMyGroup(req.user?.id);
  const anniversary = await Anniversary.findById(req.params.id);

  if (!anniversary) {
    return res.status(404).render("error", {
      statusCode: 404,
      message: "기념일을 찾을 수 없습니다.",
    });
  }
  if (!group || anniversary.groupId.toString() !== group._id.toString()) {
    return res.status(403).render("error", {
      statusCode: 403,
      message: "수정 권한이 없습니다.",
    });
  }

  const { name, date } = req.body;
  if (!name?.trim() || !date?.trim()) {
    return alertBack(res, "기념일 이름과 날짜를 모두 입력해 주세요.");
  }

  anniversary.name = name.trim();
  anniversary.date = date.trim();
  await anniversary.save();

  res.redirect("/anniversaries");
});

// @desc 기념일 삭제 처리 (Delete)
// @route DELETE /anniversaries/:id
const deleteAnniversary = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(404).render("error", {
      statusCode: 404,
      message: "기념일을 찾을 수 없습니다.",
    });
  }

  const group = await getMyGroup(req.user?.id);
  const anniversary = await Anniversary.findById(req.params.id);

  if (!anniversary) {
    return res.status(404).render("error", {
      statusCode: 404,
      message: "기념일을 찾을 수 없습니다.",
    });
  }
  if (!group || anniversary.groupId.toString() !== group._id.toString()) {
    return res.status(403).render("error", {
      statusCode: 403,
      message: "삭제 권한이 없습니다.",
    });
  }

  await Anniversary.findByIdAndDelete(req.params.id);
  res.redirect("/anniversaries");
});

module.exports = {
  getAnniversaries,
  getAddAnniversaryPage,
  createAnniversary,
  getEditAnniversaryPage,
  updateAnniversary,
  deleteAnniversary,
};
