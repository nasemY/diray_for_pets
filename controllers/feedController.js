// controllers/feedController.js
const asyncHandler = require("express-async-handler");
const { getMyGroup } = require("./groupController");
const Pet = require("../models/petModel");
const Diary = require("../models/diaryModel");
const Care = require("../models/careModel");

// Date 객체나 문자열 어떤 형태든 'YYYY-MM-DD' 문자열로 통일하는 헬퍼
const normalizeDateStr = (val) => {
  if (!val) return "";
  if (val instanceof Date) {
    return val.toISOString().split("T")[0];
  }
  const str = String(val);
  // ISO 문자열('2026-12-10T00:00:00.000Z')일 경우 앞 10자리만 추출
  return str.length >= 10 ? str.slice(0, 10) : str;
};

// @desc 메인 통합 피드 (일상 + 여행 + 돌봄 최신순 병합 및 카테고리 필터링)
// @route GET /feed
const getMainFeed = asyncHandler(async (req, res) => {
  const allowedCategories = ["전체", "일상", "여행", "돌봄"];
  const selectedCategory = allowedCategories.includes(req.query.category)
    ? req.query.category
    : "전체";

  // 1. 가족 홈(/family)과 동일한 방식으로 내 가족 그룹 및 반려동물 조회
  const group = await getMyGroup(req.user?.id);
  const pets = group ? await Pet.find({ groupId: group._id }) : [];

  if (pets.length === 0) {
    return res.render("feed", {
      feed: [],
      selectedCategory,
    });
  }

  const petIds = pets.map((p) => p._id);
  const petNameMap = {};
  pets.forEach((p) => {
    petNameMap[p._id.toString()] = p.name;
  });

  let mergedFeed = [];

  // 2. 일상 · 여행 (Diary) 조회 및 정규화
  if (
    selectedCategory === "전체" ||
    selectedCategory === "일상" ||
    selectedCategory === "여행"
  ) {
    const diaryQuery = { petId: { $in: petIds } };
    if (selectedCategory === "일상" || selectedCategory === "여행") {
      diaryQuery.category = selectedCategory;
    }

    const diaries = await Diary.find(diaryQuery);
    const normalizedDiaries = diaries.map((d) => ({
      url: `/pets/${d.petId}/diaries/${d._id}`,
      category: d.category,
      petName: petNameMap[d.petId.toString()] || "반려동물",
      title: d.title,
      content: d.content,
      authorName: d.authorName,
      date: normalizeDateStr(d.date),
      image: d.images && d.images.length > 0 ? d.images[0] : null,
      createdAt: d.createdAt,
    }));

    mergedFeed.push(...normalizedDiaries);
  }

  // 3. 돌봄 (Care) 조회 및 정규화
  if (selectedCategory === "전체" || selectedCategory === "돌봄") {
    const cares = await Care.find({ petId: { $in: petIds } });
    const normalizedCares = cares.map((c) => {
      const statusText = c.completed ? "완료" : "예정";
      const timeText = c.time ? ` · ${c.time}` : "";
      return {
        url: `/pets/${c.petId}/care`,
        category: "돌봄",
        petName: petNameMap[c.petId.toString()] || "반려동물",
        title: c.title,
        content: `[${c.category}]${timeText} · ${statusText}`,
        authorName: c.member,
        date: normalizeDateStr(c.date),
        image: null,
        createdAt: c.createdAt,
      };
    });

    mergedFeed.push(...normalizedCares);
  }

  // 4. 날짜(YYYY-MM-DD) 최신순 -> 같은 날짜면 생성시각(createdAt) 최신순 병합 정렬
  mergedFeed.sort((a, b) => {
    if (a.date !== b.date) {
      return b.date.localeCompare(a.date);
    }
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  res.render("feed", {
    feed: mergedFeed,
    selectedCategory,
  });
});

module.exports = { getMainFeed };
