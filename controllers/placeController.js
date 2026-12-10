// controllers/placeController.js
const mongoose = require("mongoose");
const asyncHandler = require("express-async-handler");
const Place = require("../models/placeModel");
const User = require("../models/userModel");
const { getMyGroup } = require("./groupController");

const alertBack = (res, message) =>
  res.send(`<script>alert('${message}'); history.back();</script>`);

// 검색어에 특수문자((, [, *, ? 등)가 들어와도 정규식 에러가 나지 않도록 이스케이프
const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// @desc 장소 목록 및 검색·필터링 (places.ejs)
// @route GET /places
const getPlaces = asyncHandler(async (req, res) => {
  const group = await getMyGroup(req.user?.id);
  if (!group) return res.redirect("/groups");

  const allowedCategories = ["전체", "카페", "공원", "숙소", "식당"];
  const allowedRegions = ["전체", "경북", "부산", "서울", "기타"];

  const selectedCategory = allowedCategories.includes(req.query.category)
    ? req.query.category
    : "전체";
  const selectedRegion = allowedRegions.includes(req.query.region)
    ? req.query.region
    : "전체";
  const keyword = String(req.query.keyword || "").trim();

  const query = { groupId: group._id };

  if (selectedCategory !== "전체") {
    query.category = selectedCategory;
  }
  if (selectedRegion !== "전체") {
    query.region = selectedRegion;
  }
  if (keyword) {
    const safeRegex = new RegExp(escapeRegex(keyword), "i");
    query.$or = [
      { name: safeRegex },
      { address: safeRegex },
      { description: safeRegex },
    ];
  }

  const places = await Place.find(query).sort({ createdAt: -1 });

  res.render("places", {
    places,
    selectedCategory,
    selectedRegion,
    keyword,
  });
});

// @desc 장소 등록 화면 (addPlace.ejs)
// @route GET /places/add
const getAddPlacePage = asyncHandler(async (req, res) => {
  const group = await getMyGroup(req.user?.id);
  if (!group) return res.redirect("/groups");

  res.render("addPlace");
});

// @desc 장소 등록 처리 (Create)
// @route POST /places/add
const createPlace = asyncHandler(async (req, res) => {
  const group = await getMyGroup(req.user?.id);
  if (!group) return res.redirect("/groups");

  const { name, category, region, address, description, precautions } =
    req.body;
  if (!name?.trim() || !address?.trim() || !description?.trim()) {
    return alertBack(res, "장소 이름, 주소, 소개 내용을 모두 입력해 주세요.");
  }

  const user = await User.findById(req.user.id);
  const authorName = user?.name || req.user.name || "보호자";

  await Place.create({
    groupId: group._id,
    authorId: req.user.id,
    authorName,
    name: name.trim(),
    category: category || "카페",
    region: region || "경북",
    address: address.trim(),
    description: description.trim(),
    precautions: (precautions || "").trim(),
  });

  res.redirect("/places");
});

// @desc 장소 상세 보기 (placeDetail.ejs)
// @route GET /places/:id
const getPlaceDetail = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(404).render("error", {
      statusCode: 404,
      message: "등록된 장소를 찾을 수 없습니다.",
    });
  }

  const group = await getMyGroup(req.user?.id);
  if (!group) return res.redirect("/groups");

  const place = await Place.findById(req.params.id);
  if (!place) {
    return res.status(404).render("error", {
      statusCode: 404,
      message: "등록된 장소를 찾을 수 없습니다.",
    });
  }

  if (place.groupId.toString() !== group._id.toString()) {
    return res.status(403).render("error", {
      statusCode: 403,
      message: "우리 가족이 등록한 장소만 조회할 수 있습니다.",
    });
  }

  res.render("placeDetail", { place });
});

// @desc 장소 수정 화면 (updatePlace.ejs)
// @route GET /places/:id/edit
const getEditPlacePage = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(404).render("error", {
      statusCode: 404,
      message: "등록된 장소를 찾을 수 없습니다.",
    });
  }

  const group = await getMyGroup(req.user?.id);
  const place = await Place.findById(req.params.id);

  if (!place) {
    return res.status(404).render("error", {
      statusCode: 404,
      message: "등록된 장소를 찾을 수 없습니다.",
    });
  }
  if (!group || place.groupId.toString() !== group._id.toString()) {
    return res.status(403).render("error", {
      statusCode: 403,
      message: "수정 권한이 없습니다.",
    });
  }

  res.render("updatePlace", { place });
});

// @desc 장소 수정 처리 (Update)
// @route PUT /places/:id
const updatePlace = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(404).render("error", {
      statusCode: 404,
      message: "등록된 장소를 찾을 수 없습니다.",
    });
  }

  const group = await getMyGroup(req.user?.id);
  const place = await Place.findById(req.params.id);

  if (!place) {
    return res.status(404).render("error", {
      statusCode: 404,
      message: "등록된 장소를 찾을 수 없습니다.",
    });
  }
  if (!group || place.groupId.toString() !== group._id.toString()) {
    return res.status(403).render("error", {
      statusCode: 403,
      message: "수정 권한이 없습니다.",
    });
  }

  const { name, category, region, address, description, precautions } =
    req.body;
  if (!name?.trim() || !address?.trim() || !description?.trim()) {
    return alertBack(res, "장소 이름, 주소, 소개 내용을 모두 입력해 주세요.");
  }

  place.name = name.trim();
  place.category = category || place.category;
  place.region = region || place.region;
  place.address = address.trim();
  place.description = description.trim();
  place.precautions = (precautions || "").trim();
  await place.save();

  res.redirect(`/places/${place._id}`);
});

// @desc 장소 삭제 처리 (Delete)
// @route DELETE /places/:id
const deletePlace = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(404).render("error", {
      statusCode: 404,
      message: "등록된 장소를 찾을 수 없습니다.",
    });
  }

  const group = await getMyGroup(req.user?.id);
  const place = await Place.findById(req.params.id);

  if (!place) {
    return res.status(404).render("error", {
      statusCode: 404,
      message: "등록된 장소를 찾을 수 없습니다.",
    });
  }
  if (!group || place.groupId.toString() !== group._id.toString()) {
    return res.status(403).render("error", {
      statusCode: 403,
      message: "삭제 권한이 없습니다.",
    });
  }

  await Place.findByIdAndDelete(req.params.id);
  res.redirect("/places");
});

module.exports = {
  getPlaces,
  getAddPlacePage,
  createPlace,
  getPlaceDetail,
  getEditPlacePage,
  updatePlace,
  deletePlace,
};
