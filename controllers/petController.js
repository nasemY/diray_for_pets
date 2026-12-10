const asyncHandler = require("express-async-handler");
const Pet = require("../models/petModel");
const User = require("../models/userModel");
const Diary = require("../models/diaryModel");
const Care = require("../models/careModel");

const alertBack = (res, message) =>
  res.send(`<script>alert('${message}'); history.back();</script>`);

const getUserGroupId = async (userId) => {
  if (!userId) return null;
  const user = await User.findById(userId);
  return user ? user.groupId : null;
};

// @desc 반려동물 등록 페이지
// @route GET /pets/add
const getAddPetPage = asyncHandler(async (req, res) => {
  const groupId = await getUserGroupId(req.user.id);
  if (!groupId) {
    return res.send(
      `<script>alert('먼저 가족을 생성하거나 참여해 주세요.'); location.href='/groups';</script>`,
    );
  }
  res.render("addPet");
});

// @desc 반려동물 등록 처리 (Create)
// @route POST /pets/add
const createPet = asyncHandler(async (req, res) => {
  const groupId = await getUserGroupId(req.user.id);
  if (!groupId) {
    return alertBack(res, "가족 정보를 찾을 수 없습니다.");
  }

  const { name, species, breed, gender, birthday, weight, note } = req.body;

  if (!name || !name.trim()) {
    return alertBack(res, "반려동물 이름을 입력해 주세요.");
  }

  await Pet.create({
    groupId,
    photo: req.file ? `/uploads/pets/${req.file.filename}` : "",
    name: name.trim(),
    species: species || "강아지",
    breed: (breed || "").trim(),
    gender: gender || "여아",
    birthday: birthday ? new Date(birthday) : null,
    weight: weight ? Number(weight) : null,
    note: (note || "").trim(),
  });

  res.redirect("/family");
});

// 날짜 YYYY-MM-DD 포맷 헬퍼
const formatDate = (year, month, day) => {
  const m = month < 10 ? `0${month}` : `${month}`;
  const d = day < 10 ? `0${day}` : `${day}`;
  return `${year}-${m}-${d}`;
};

// @desc 반려동물 상세 조회 (Read)
// @route GET /pets/:id
const getPetDetail = asyncHandler(async (req, res) => {
  const pet = await Pet.findById(req.params.id);
  if (!pet) {
    return alertBack(res, "반려동물 정보를 찾을 수 없습니다.");
  }

  const today = new Date();
  const year = Number(req.query.year) || today.getFullYear();
  const month = Number(req.query.month) || today.getMonth() + 1;
  const firstDay = (new Date(year, month - 1, 1).getDay() + 6) % 7;
  const lastDay = new Date(year, month, 0).getDate();

  let day = Number(req.query.day) || today.getDate();
  if (day < 1 || day > lastDay) day = 1;

  const days = [];
  for (let i = 0; i < firstDay; i++) days.push(0);
  for (let i = 1; i <= lastDay; i++) days.push(i);
  while (days.length % 7 !== 0) days.push(0);

  const prev = new Date(year, month - 2, 1);
  const next = new Date(year, month, 1);
  const weekdays = ["일", "월", "화", "수", "목", "금", "토"];
  const weekday = weekdays[new Date(year, month - 1, day).getDay()];

  const selectedDate = formatDate(year, month, day);

  // 1. 실제 DB(Care)에서 선택한 날짜의 돌봄 일정 조회
  const selectedTasks = await Care.find({
    petId: pet._id,
    date: selectedDate,
  }).sort({ time: 1, createdAt: 1 });

  const previewTasks = selectedTasks.slice(0, 3);
  const completedCount = selectedTasks.filter((t) => t.completed).length;

  // 2. 실제 DB(Diary)에서 최근 일상·여행 기록 3개 조회
  const recentDiaries = await Diary.find({ petId: pet._id })
    .sort({ date: -1, createdAt: -1 })
    .limit(3);

  res.render("pet", {
    pet,
    year,
    month,
    day,
    days,
    weekday,
    prev,
    next,
    selectedTasks,
    completedCount,
    recentDiaries,
    selectedDate,
    previewTasks,
  });
});

// @desc 반려동물 수정 페이지
// @route GET /pets/:id/edit
const getEditPetPage = asyncHandler(async (req, res) => {
  const pet = await Pet.findById(req.params.id);
  if (!pet) {
    return alertBack(res, "반려동물 정보를 찾을 수 없습니다.");
  }

  // <input type="date">에 기존 생일이 표시되도록 YYYY-MM-DD 형식으로 변환
  const petObj = pet.toObject();
  if (pet.birthday) {
    petObj.birthday = new Date(pet.birthday).toISOString().split("T")[0];
  } else {
    petObj.birthday = "";
  }

  res.render("updatePet", { pet: petObj });
});

// @desc 반려동물 정보 수정 (Update)
// @route POST /pets/:id/edit
const updatePet = asyncHandler(async (req, res) => {
  const { name, species, breed, gender, birthday, weight, note } = req.body;

  const updateData = {
    name: (name || "").trim(),
    species: species || "강아지",
    breed: (breed || "").trim(),
    gender: gender || "여아",
    birthday: birthday ? new Date(birthday) : null,
    weight: weight ? Number(weight) : null,
    note: (note || "").trim(),
  };

  if (req.file) {
    updateData.photo = `/uploads/pets/${req.file.filename}`;
  }

  await Pet.findByIdAndUpdate(req.params.id, updateData);
  res.redirect(`/pets/${req.params.id}`);
});

// @desc 반려동물 삭제 (Delete)
// @route POST /pets/:id/delete
const deletePet = asyncHandler(async (req, res) => {
  await Pet.findByIdAndDelete(req.params.id);
  res.redirect("/family");
});

// @desc 반려동물 메모 수정 페이지 (updateMemo.ejs)
// @route GET /pets/:id/memo/edit
const getEditMemoPage = asyncHandler(async (req, res) => {
  const pet = await Pet.findById(req.params.id);
  if (!pet) {
    return alertBack(res, "반려동물 정보를 찾을 수 없습니다.");
  }
  res.render("updateMemo", { pet });
});

// @desc 반려동물 메모 수정 처리 (Update)
// @route PUT /pets/:id/memo
const updateMemo = asyncHandler(async (req, res) => {
  const { note } = req.body;

  await Pet.findByIdAndUpdate(req.params.id, {
    note: (note || "").trim(),
  });

  res.redirect(`/pets/${req.params.id}`);
});

module.exports = {
  getAddPetPage,
  createPet,
  getPetDetail,
  getEditPetPage,
  updatePet,
  deletePet,
  getEditMemoPage,
  updateMemo,
};
