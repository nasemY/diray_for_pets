const asyncHandler = require("express-async-handler");
const Care = require("../models/careModel");
const Pet = require("../models/petModel");
const User = require("../models/userModel");
const { createFamilyNotification } = require("./notificationController");

const alertBack = (res, message) =>
  res.send(`<script>alert('${message}'); history.back();</script>`);

// 로그인한 보호자 이름 자동 조회
const getMemberName = async (userId) => {
  if (!userId) return "보호자";
  const user = await User.findById(userId);
  if (!user) return "보호자";
  return user.name || user.username || "보호자";
};

// YYYY-MM-DD 문자열에서 year, month, day 분리
const parseDateParts = (dateStr) => {
  const [y, m, d] = dateStr.split("-").map((v) => parseInt(v, 10));
  return { year: y, month: m, day: d };
};

// @desc 돌봄 일정 전체 목록 (careList.ejs)
// @route GET /pets/:id/care
const getCareList = asyncHandler(async (req, res) => {
  const pet = await Pet.findById(req.params.id);
  if (!pet) return alertBack(res, "반려동물 정보를 찾을 수 없습니다.");

  const tasks = await Care.find({ petId: pet._id }).sort({
    date: -1,
    time: 1,
    createdAt: -1,
  });

  res.render("careList", { pet, tasks });
});

// @desc 돌봄 일정 추가 화면 (addCare.ejs)
// @route GET /pets/:id/care/add
const getAddCarePage = asyncHandler(async (req, res) => {
  const pet = await Pet.findById(req.params.id);
  if (!pet) return alertBack(res, "반려동물 정보를 찾을 수 없습니다.");

  const today = new Date().toISOString().split("T")[0];
  const selectedDate = req.query.date || today;

  res.render("addCare", { pet, selectedDate });
});

// @desc 돌봄 일정 등록 처리 (Create + 작성자 자동 기록)
// @route POST /pets/:id/care/add
const createCare = asyncHandler(async (req, res) => {
  const pet = await Pet.findById(req.params.id);
  if (!pet) return alertBack(res, "반려동물 정보를 찾을 수 없습니다.");

  const { category, title, date, time } = req.body;
  if (!title || !title.trim() || !date) {
    return alertBack(res, "일정 내용과 날짜를 입력해 주세요.");
  }

  const member = await getMemberName(req.user.id);
  const { year, month, day } = parseDateParts(date);

  await Care.create({
    petId: pet._id,
    author: req.user.id,
    member,
    category: category || "식사 · 생활",
    title: title.trim(),
    date,
    year,
    month,
    day,
    time: time || "",
    completed: false,
  });

  await createFamilyNotification({
    groupId: pet.groupId,
    actorUserId: req.user.id,
    title: "새로운 돌봄 일정 등록",
    content: `${pet.name}의 "${title.trim()}" (${date}) 일정이 등록되었습니다.`,
    url: `/pets/${pet._id}/care`,
  });

  res.redirect(`/pets/${pet._id}/care`);
});

// @desc 돌봄 일정 수정 화면
// @route GET /pets/:id/care/:careId/edit
const getEditCarePage = asyncHandler(async (req, res) => {
  const pet = await Pet.findById(req.params.id);
  const task = await Care.findById(req.params.careId);

  if (!pet || !task) {
    return alertBack(res, "돌봄 일정을 찾을 수 없습니다.");
  }

  res.render("updateCare", {
    pet,
    task,
    selectedDate: task.date, // updateCare.ejs의 value="<%= selectedDate %>"에 기존 날짜 표시
  });
});

// @desc 돌봄 일정 수정 처리 (Update)
// @route PUT /pets/:id/care/:careId
const updateCare = asyncHandler(async (req, res) => {
  const { category, title, date, time, completed } = req.body;
  const task = await Care.findById(req.params.careId);
  if (!task) return alertBack(res, "돌봄 일정을 찾을 수 없습니다.");

  if (date) {
    const { year, month, day } = parseDateParts(date);
    task.date = date;
    task.year = year;
    task.month = month;
    task.day = day;
  }

  task.category = category || task.category;
  task.title = (title || task.title).trim();
  task.time = time !== undefined ? time : task.time;
  if (completed !== undefined) {
    task.completed =
      completed === "true" || completed === "on" || completed === true;
  }

  await task.save();
  res.redirect(`/pets/${req.params.id}/care`);
});

// @desc 돌봄 일정 완료 상태 토글 (체크박스 클릭 시)
// @route PATCH /pets/:id/care/:careId/toggle
const toggleCareComplete = asyncHandler(async (req, res) => {
  const task = await Care.findById(req.params.careId);
  if (!task) return res.status(404).json({ ok: false });

  task.completed = !task.completed;
  await task.save();
  res.json({ ok: true, completed: task.completed });
});

// @desc 돌봄 일정 삭제 (Delete)
// @route DELETE /pets/:id/care/:careId
const deleteCare = asyncHandler(async (req, res) => {
  await Care.findByIdAndDelete(req.params.careId);
  res.redirect(`/pets/${req.params.id}/care`);
});

module.exports = {
  getCareList,
  getAddCarePage,
  createCare,
  getEditCarePage,
  updateCare,
  toggleCareComplete,
  deleteCare,
};
