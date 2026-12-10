// controllers/noticeController.js
const mongoose = require("mongoose");
const asyncHandler = require("express-async-handler");
const Notice = require("../models/noticeModel");
const User = require("../models/userModel");
const { getMyGroup } = require("./groupController");
const { createFamilyNotification } = require("./notificationController");

const alertBack = (res, message) =>
  res.send(`<script>alert('${message}'); history.back();</script>`);

// 오늘 날짜 YYYY-MM-DD 반환
const getTodayStr = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

// @desc 가족 공지·소통 목록 (notices.ejs)
// @route GET /notices
const getNotices = asyncHandler(async (req, res) => {
  const group = await getMyGroup(req.user?.id);
  if (!group) return res.redirect("/groups");

  const notices = await Notice.find({ groupId: group._id }).sort({
    date: -1,
    createdAt: -1,
  });

  res.render("notices", { notices });
});

// @desc 게시물 작성 화면 (addNotice.ejs)
// @route GET /notices/add
const getAddNoticePage = asyncHandler(async (req, res) => {
  const group = await getMyGroup(req.user?.id);
  if (!group) return res.redirect("/groups");

  res.render("addNotice");
});

// @desc 게시물 등록 (Create)
// @route POST /notices/add
const createNotice = asyncHandler(async (req, res) => {
  const group = await getMyGroup(req.user?.id);
  if (!group) return res.redirect("/groups");

  const { category, title, content } = req.body;
  if (!title || !title.trim() || !content || !content.trim()) {
    return alertBack(res, "제목과 내용을 모두 입력해 주세요.");
  }

  const user = await User.findById(req.user.id);
  const authorName = user?.name || req.user.name || "보호자";

  // ▼ 기존 Notice.create(...)를 변수에 담고
  const createdNotice = await Notice.create({
    groupId: group._id,
    authorId: req.user.id,
    name: authorName,
    category: category === "소통" ? "소통" : "공지",
    title: title.trim(),
    content: content.trim(),
    date: getTodayStr(),
  });

  // ▼ ② 바로 아래(res.redirect 위)에 알림 생성 함수 호출
  await createFamilyNotification({
    groupId: group._id,
    actorUserId: req.user.id,
    title: `새로운 가족 ${createdNotice.category}`,
    content: `${authorName}님이 "${createdNotice.title}" 게시물을 등록했습니다.`,
    url: `/notices/${createdNotice._id}`,
  });

  res.redirect("/notices");
});
// @desc 게시물 상세 보기 (noticeDetail.ejs)
// @route GET /notices/:id
const getNoticeDetail = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(404).render("error", {
      statusCode: 404,
      message: "게시물을 찾을 수 없습니다.",
    });
  }

  const group = await getMyGroup(req.user?.id);
  if (!group) return res.redirect("/groups");

  const notice = await Notice.findById(req.params.id);
  if (!notice) {
    return res.status(404).render("error", {
      statusCode: 404,
      message: "게시물을 찾을 수 없습니다.",
    });
  }

  // 다른 가족 게시물 접근 차단
  if (notice.groupId.toString() !== group._id.toString()) {
    return res.status(403).render("error", {
      statusCode: 403,
      message: "우리 가족의 게시물만 조회할 수 있습니다.",
    });
  }

  res.render("noticeDetail", { notice });
});

// @desc 게시물 수정 화면 (updateNotice.ejs)
// @route GET /notices/:id/edit
const getEditNoticePage = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(404).render("error", {
      statusCode: 404,
      message: "게시물을 찾을 수 없습니다.",
    });
  }

  const group = await getMyGroup(req.user?.id);
  const notice = await Notice.findById(req.params.id);

  if (!notice) {
    return res.status(404).render("error", {
      statusCode: 404,
      message: "게시물을 찾을 수 없습니다.",
    });
  }
  if (!group || notice.groupId.toString() !== group._id.toString()) {
    return res.status(403).render("error", {
      statusCode: 403,
      message: "수정 권한이 없습니다.",
    });
  }

  res.render("updateNotice", { notice });
});

// @desc 게시물 수정 처리 (Update)
// @route PUT /notices/:id
const updateNotice = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(404).render("error", {
      statusCode: 404,
      message: "게시물을 찾을 수 없습니다.",
    });
  }

  const group = await getMyGroup(req.user?.id);
  const notice = await Notice.findById(req.params.id);

  if (!notice) {
    return res.status(404).render("error", {
      statusCode: 404,
      message: "게시물을 찾을 수 없습니다.",
    });
  }
  if (!group || notice.groupId.toString() !== group._id.toString()) {
    return res.status(403).render("error", {
      statusCode: 403,
      message: "수정 권한이 없습니다.",
    });
  }

  const { category, title, content } = req.body;
  if (!title || !title.trim() || !content || !content.trim()) {
    return alertBack(res, "제목과 내용을 모두 입력해 주세요.");
  }

  notice.category = category === "소통" ? "소통" : "공지";
  notice.title = title.trim();
  notice.content = content.trim();
  await notice.save();

  res.redirect(`/notices/${notice._id}`);
});

// @desc 게시물 삭제 처리 (Delete)
// @route DELETE /notices/:id
const deleteNotice = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(404).render("error", {
      statusCode: 404,
      message: "게시물을 찾을 수 없습니다.",
    });
  }

  const group = await getMyGroup(req.user?.id);
  const notice = await Notice.findById(req.params.id);

  if (!notice) {
    return res.status(404).render("error", {
      statusCode: 404,
      message: "게시물을 찾을 수 없습니다.",
    });
  }
  if (!group || notice.groupId.toString() !== group._id.toString()) {
    return res.status(403).render("error", {
      statusCode: 403,
      message: "삭제 권한이 없습니다.",
    });
  }

  await Notice.findByIdAndDelete(req.params.id);
  res.redirect("/notices");
});

module.exports = {
  getNotices,
  getAddNoticePage,
  createNotice,
  getNoticeDetail,
  getEditNoticePage,
  updateNotice,
  deleteNotice,
};
