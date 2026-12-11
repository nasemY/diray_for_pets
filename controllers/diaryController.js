// controllers/diaryController.js
const asyncHandler = require("express-async-handler");
const Diary = require("../models/diaryModel");
const Pet = require("../models/petModel");
const User = require("../models/userModel");
const { createFamilyNotification } = require("./notificationController");

const alertBack = (res, message) =>
  res.send(`<script>alert('${message}'); history.back();</script>`);

// 현재 로그인한 사용자 표시 이름 가져오기
const getAuthorName = async (userId) => {
  if (!userId) return "보호자";
  const user = await User.findById(userId);
  if (!user) return "보호자";
  return user.name || user.username || "보호자";
};

// @desc 일상·여행 기록 목록
// @route GET /pets/:id/diaries
const getDiaries = asyncHandler(async (req, res) => {
  const pet = await Pet.findById(req.params.id);
  if (!pet) return alertBack(res, "반려동물 정보를 찾을 수 없습니다.");

  const diaries = await Diary.find({ petId: pet._id }).sort({
    date: -1,
    createdAt: -1,
  });
  res.render("diaries", { pet, diaries });
});

// @desc 일상·여행 기록 작성 페이지
// @route GET /pets/:id/diaries/add
const getAddDiaryPage = asyncHandler(async (req, res) => {
  const pet = await Pet.findById(req.params.id);
  if (!pet) return alertBack(res, "반려동물 정보를 찾을 수 없습니다.");

  res.render("addDiary", { pet });
});

// @desc 일상·여행 기록 저장 (Create + 다중 이미지)
// @route POST /pets/:id/diaries/add
const createDiary = asyncHandler(async (req, res) => {
  const pet = await Pet.findById(req.params.id);
  if (!pet) return alertBack(res, "반려동물 정보를 찾을 수 없습니다.");

  const { category, date, title, content } = req.body;
  if (!date || !title || !content) {
    return alertBack(res, "날짜, 제목, 내용을 모두 입력해 주세요.");
  }

  const user = await User.findById(req.user.id);
  const authorName = user?.name || req.user.name || "보호자";

  const toWebPath = (file) => {
    const normalized = file.path.replace(/\\/g, "/"); // Windows 역슬래시(\)를 슬래시(/)로 변환
    const idx = normalized.indexOf("/uploads/");
    if (idx !== -1) return normalized.slice(idx); // 예: /uploads/diaries/173...jpg
    return `/uploads/${file.filename}`;
  };

  let images = [];
  if (Array.isArray(req.files) && req.files.length > 0) {
    images = req.files.map((file) => `/uploads/${file.filename}`);
  } else if (req.file) {
    images = [`/uploads/${req.file.filename}`];
  }

  const createdDiary = await Diary.create({
    petId: pet._id,
    author: req.user.id,
    authorName,
    category: category || "일상",
    title: title.trim(),
    content: content.trim(),
    date,
    images,
  });

  await createFamilyNotification({
    groupId: pet.groupId,
    actorUserId: req.user.id,
    title: `${pet.name}의 새로운 ${createdDiary.category} 기록`,
    content: `${authorName}님이 "${createdDiary.title}" 기록을 남겼습니다.`,
    url: `/pets/${pet._id}/diaries/${createdDiary._id}`,
  });

  await createFamilyNotification({
    groupId: pet.groupId,
    actorUserId: req.user.id,
    title: `${pet.name}의 새로운 ${createdDiary.category} 기록`,
    content: `${authorName}님이 "${createdDiary.title}" 기록을 남겼습니다.`,
    url: `/pets/${pet._id}/diaries/${createdDiary._id}`,
  });

  res.redirect(`/pets/${pet._id}/diaries`);
});

// @desc 일상·여행 기록 상세 보기 (Read)
// @route GET /pets/:id/diaries/:diaryId
const getDiaryDetail = asyncHandler(async (req, res) => {
  const pet = await Pet.findById(req.params.id);
  const diary = await Diary.findById(req.params.diaryId);

  if (!pet || !diary) {
    return alertBack(res, "기록을 찾을 수 없습니다.");
  }

  const isLiked = (diary.likedBy || []).some(
    (userId) => userId.toString() === req.user.id,
  );

  res.render("diaryDetail", {
    pet,
    diary,
    comments: diary.comments || [],
    isLiked,
  });
});

// @desc 발바닥(좋아요) 카운트 토글
// @route POST /pets/:id/diaries/:diaryId/like
const toggleDiaryLike = asyncHandler(async (req, res) => {
  const diary = await Diary.findById(req.params.diaryId);
  if (!diary) {
    return res
      .status(404)
      .json({ ok: false, message: "기록을 찾을 수 없습니다." });
  }

  const userId = req.user.id;
  const alreadyLiked = diary.likedBy.some((id) => id.toString() === userId);

  if (alreadyLiked) {
    diary.likedBy = diary.likedBy.filter((id) => id.toString() !== userId);
  } else {
    diary.likedBy.push(userId);
  }

  diary.likes = diary.likedBy.length;
  await diary.save();

  res.json({
    ok: true,
    likes: diary.likes,
    liked: !alreadyLiked,
  });
});

// @desc 일상·여행 기록 수정 페이지
// @route GET /pets/:id/diaries/:diaryId/edit
const getEditDiaryPage = asyncHandler(async (req, res) => {
  const pet = await Pet.findById(req.params.id);
  const diary = await Diary.findById(req.params.diaryId);

  if (!pet || !diary) {
    return alertBack(res, "기록을 찾을 수 없습니다.");
  }

  res.render("updateDiary", { pet, diary });
});

// @desc 일상·여행 기록 수정 처리 (Update)
// @route PUT /pets/:id/diaries/:diaryId
const updateDiary = asyncHandler(async (req, res) => {
  const diary = await Diary.findById(req.params.diaryId);
  if (!diary) return alertBack(res, "기록을 찾을 수 없습니다.");

  const { category, date, title, content } = req.body;

  diary.category = category || diary.category;
  diary.date = date || diary.date;
  diary.title = (title || diary.title).trim();
  diary.content = (content || diary.content).trim();

  // 새 사진이 첨부된 경우 새 사진 목록으로 교체 (첨부 안 하면 기존 사진 유지)
  if (req.files && req.files.length > 0) {
    diary.images = req.files.map((file) => `/uploads/diaries/${file.filename}`);
  }

  await diary.save();
  res.redirect(`/pets/${req.params.id}/diaries/${req.params.diaryId}`);
});

// @desc 일상·여행 기록 삭제 처리 (Delete)
// @route DELETE /pets/:id/diaries/:diaryId
const deleteDiary = asyncHandler(async (req, res) => {
  await Diary.findByIdAndDelete(req.params.diaryId);
  res.redirect(`/pets/${req.params.id}/diaries`);
});

// @desc 댓글 작성
// @route POST /pets/:id/diaries/:diaryId/comments
const createComment = asyncHandler(async (req, res) => {
  const { content } = req.body;
  if (!content || !content.trim()) {
    return alertBack(res, "댓글 내용을 입력해 주세요.");
  }

  const diary = await Diary.findById(req.params.diaryId);
  if (!diary) {
    return alertBack(res, "기록을 찾을 수 없습니다.");
  }

  const user = await User.findById(req.user.id);
  const authorName = user?.name || req.user.name || "보호자";

  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

  // 기존 문서에 comments 필드가 없을 경우 대비
  if (!Array.isArray(diary.comments)) {
    diary.comments = [];
  }

  diary.comments.push({
    author: req.user.id,
    authorName,
    content: content.trim(),
    date: today,
  });

  await diary.save();
  res.redirect(`/pets/${req.params.id}/diaries/${req.params.diaryId}`);
});

// @desc 댓글 삭제
// @route DELETE /pets/:id/diaries/:diaryId/comments/:commentId
const deleteComment = asyncHandler(async (req, res) => {
  const diary = await Diary.findById(req.params.diaryId);
  if (!diary) return alertBack(res, "기록을 찾을 수 없습니다.");

  diary.comments = diary.comments.filter(
    (c) => c._id.toString() !== req.params.commentId,
  );

  await diary.save();
  res.redirect(`/pets/${req.params.id}/diaries/${req.params.diaryId}`);
});

module.exports = {
  getDiaries,
  getAddDiaryPage,
  createDiary,
  getDiaryDetail,
  getEditDiaryPage,
  updateDiary,
  deleteDiary,
  createComment,
  deleteComment,
  toggleDiaryLike,
};
