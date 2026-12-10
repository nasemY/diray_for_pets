// controllers/growthController.js
const asyncHandler = require("express-async-handler");
const Growth = require("../models/growthModel");
const Pet = require("../models/petModel");

const alertBack = (res, message) =>
  res.send(`<script>alert('${message}'); history.back();</script>`);

// 가장 최근 날짜의 체중을 Pet 프로필(weight)에 자동 반영
const syncLatestPetWeight = async (petId) => {
  const latestRecord = await Growth.findOne({ petId }).sort({
    date: -1,
    createdAt: -1,
  });
  if (latestRecord) {
    await Pet.findByIdAndUpdate(petId, { weight: latestRecord.weight });
  }
};

// @desc 성장 기록 목록 및 그래프 데이터 조회 (growth.ejs)
// @route GET /pets/:id/growth
const getGrowthList = asyncHandler(async (req, res) => {
  const pet = await Pet.findById(req.params.id);
  if (!pet) return alertBack(res, "반려동물 정보를 찾을 수 없습니다.");

  // 날짜 오름차순 정렬 (과거 -> 최신순: 그래프 및 표 출력용)
  const records = await Growth.find({ petId: pet._id }).sort({
    date: 1,
    createdAt: 1,
  });

  const chartDates = JSON.stringify(records.map((r) => r.date));
  const weightValues = JSON.stringify(records.map((r) => r.weight));
  const heightValues = JSON.stringify(records.map((r) => r.height));

  res.render("growth", {
    pet,
    records,
    chartDates,
    weightValues,
    heightValues,
  });
});

// @desc 성장 기록 추가 화면 (addGrowth.ejs)
// @route GET /pets/:id/growth/add
const getAddGrowthPage = asyncHandler(async (req, res) => {
  const pet = await Pet.findById(req.params.id);
  if (!pet) return alertBack(res, "반려동물 정보를 찾을 수 없습니다.");

  res.render("addGrowth", { pet });
});

// @desc 성장 기록 저장 (Create)
// @route POST /pets/:id/growth/add
const createGrowth = asyncHandler(async (req, res) => {
  const pet = await Pet.findById(req.params.id);
  if (!pet) return alertBack(res, "반려동물 정보를 찾을 수 없습니다.");

  const { date, weight, height } = req.body;
  if (!date || weight === undefined || height === undefined) {
    return alertBack(res, "측정 날짜, 체중, 키를 모두 입력해 주세요.");
  }

  await Growth.create({
    petId: pet._id,
    date,
    weight: Number(weight),
    height: Number(height),
  });

  await syncLatestPetWeight(pet._id);
  res.redirect(`/pets/${pet._id}/growth`);
});

// @desc 성장 기록 수정 화면 (updateGrowth.ejs가 있을 경우 사용)
// @route GET /pets/:id/growth/:growthId/edit
const getEditGrowthPage = asyncHandler(async (req, res) => {
  const pet = await Pet.findById(req.params.id);
  const record = await Growth.findById(req.params.growthId);

  if (!pet || !record) {
    return alertBack(res, "성장 기록을 찾을 수 없습니다.");
  }

  res.render("updateGrowth", { pet, record });
});

// @desc 성장 기록 수정 처리 (Update)
// @route PUT /pets/:id/growth/:growthId
const updateGrowth = asyncHandler(async (req, res) => {
  const { date, weight, height } = req.body;
  const record = await Growth.findById(req.params.growthId);
  if (!record) return alertBack(res, "성장 기록을 찾을 수 없습니다.");

  record.date = date || record.date;
  record.weight = weight !== undefined ? Number(weight) : record.weight;
  record.height = height !== undefined ? Number(height) : record.height;

  await record.save();
  await syncLatestPetWeight(req.params.id);
  res.redirect(`/pets/${req.params.id}/growth`);
});

// @desc 성장 기록 삭제 (Delete)
// @route DELETE /pets/:id/growth/:growthId
const deleteGrowth = asyncHandler(async (req, res) => {
  await Growth.findByIdAndDelete(req.params.growthId);
  await syncLatestPetWeight(req.params.id);
  res.redirect(`/pets/${req.params.id}/growth`);
});

module.exports = {
  getGrowthList,
  getAddGrowthPage,
  createGrowth,
  getEditGrowthPage,
  updateGrowth,
  deleteGrowth,
};
