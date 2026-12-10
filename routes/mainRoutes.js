// routes/mainRoutes.js
const express = require("express");
const { getMyGroup, formatMembers } = require("../controllers/groupController");
const { getMainFeed } = require("../controllers/feedController");
const router = express.Router();
const Pet = require("../models/petModel");
const Notice = require("../models/noticeModel");

const Anniversary = require("../models/anniversaryModel");
const {
  getAnniversaries,
  getAddAnniversaryPage,
  createAnniversary,
  getEditAnniversaryPage,
  updateAnniversary,
  deleteAnniversary,
} = require("../controllers/anniversaryController");

const {
  getNotices,
  getAddNoticePage,
  createNotice,
  getNoticeDetail,
  getEditNoticePage,
  updateNotice,
  deleteNotice,
} = require("../controllers/noticeController");

const {
  getPlaces,
  getAddPlacePage,
  createPlace,
  getPlaceDetail,
  getEditPlacePage,
  updatePlace,
  deletePlace,
} = require("../controllers/placeController");

const {
  getNotifications,
  markNotificationRead,
} = require("../controllers/notificationController");

// ==========================================
// 1. 가족 홈 (DB 연동)
// ==========================================
router.route("/family").get(async (req, res) => {
  try {
    const group = await getMyGroup(req.user?.id);
    if (!group) return res.redirect("/groups");

    const recentNotices = await Notice.find({ groupId: group._id })
      .sort({ date: -1, createdAt: -1 })
      .limit(2);
    const groupMembers = formatMembers(group);
    const groupPets = await Pet.find({ groupId: group._id });
    const groupAnniversaries = await Anniversary.find({
      groupId: group._id,
    }).sort({
      date: 1,
    });

    res.render("family", {
      pets: groupPets,
      notices: recentNotices,
      members: groupMembers,
      inviteCode: group.inviteCode,
      groupName: group.name,
      anniversaries: groupAnniversaries,
    });
  } catch (err) {
    console.error("가족 홈 조회 오류:", err);
    res.status(500).send("가족 홈을 불러오는 중 오류가 발생했습니다.");
  }
});
// ==========================================
// 2. 메인 통합 피드 (DB 연동: 일상 + 여행 + 돌봄 최신순 병합)
// ==========================================
router.get("/feed", getMainFeed);

// ==========================================
// 3. 가족 구성원 관리 (DB 연동)
// ==========================================
router.route("/family/members").get(async (req, res) => {
  const group = await getMyGroup(req.user.id);
  if (!group) return res.redirect("/groups");

  res.render("members", {
    members: formatMembers(group),
    inviteCode: group.inviteCode,
    groupName: group.name,
  });
});

// ==========================================
// 4. 장소 / 공지 / 기념일 / 마이페이지 / 알림
// ==========================================
router.route("/places").get((req, res) => {
  const selectedCategory = req.query.category || "전체";
  const selectedRegion = req.query.region || "전체";
  const keyword = String(req.query.keyword || "");
  const filteredPlaces = places.filter((place) => {
    const categoryMatch =
      selectedCategory === "전체" || place.category === selectedCategory;
    const regionMatch =
      selectedRegion === "전체" || place.region === selectedRegion;
    const keywordMatch =
      place.name.includes(keyword) ||
      place.address.includes(keyword) ||
      place.description.includes(keyword);
    return categoryMatch && regionMatch && keywordMatch;
  });

  res.render("places", {
    places: filteredPlaces,
    selectedCategory,
    selectedRegion,
    keyword,
  });
});

router.route("/places/add").get((req, res) => res.render("addPlace"));

router.route("/places/:id").get((req, res) => {
  const place = places.find((p) => p._id === req.params.id);
  if (!place) {
    return res.status(404).render("error", {
      statusCode: 404,
      message: "등록된 장소를 찾을 수 없습니다.",
    });
  }
  res.render("placeDetail", { place });
});

router.route("/places/:id/edit").get((req, res) => {
  const place = places.find((p) => p._id === req.params.id);
  if (!place) {
    return res.status(404).render("error", {
      statusCode: 404,
      message: "등록된 장소를 찾을 수 없습니다.",
    });
  }
  res.render("updatePlace", { place });
});

router.route("/notices").get((req, res) => res.render("notices", { notices }));
router.route("/notices/add").get((req, res) => res.render("addNotice"));

router.route("/notices/:id").get((req, res) => {
  const notice = notices.find((n) => n._id === req.params.id);
  if (!notice) {
    return res.status(404).render("error", {
      statusCode: 404,
      message: "게시물을 찾을 수 없습니다.",
    });
  }
  res.render("noticeDetail", { notice });
});

router.route("/notices/:id/edit").get((req, res) => {
  const notice = notices.find((n) => n._id === req.params.id);
  if (!notice) {
    return res.status(404).render("error", {
      statusCode: 404,
      message: "게시물을 찾을 수 없습니다.",
    });
  }
  res.render("updateNotice", { notice });
});

router
  .route("/anniversaries")
  .get((req, res) => res.render("anniversaries", { anniversaries }));
router
  .route("/anniversaries/add")
  .get((req, res) => res.render("addAnniversary"));
router.route("/anniversaries/:id/edit").get((req, res) => {
  const anniversary = anniversaries.find((item) => item._id === req.params.id);
  if (!anniversary) {
    return res.status(404).render("error", {
      statusCode: 404,
      message: "기념일을 찾을 수 없습니다.",
    });
  }
  res.render("updateAnniversary", { anniversary });
});

router.route("/mypage").get((req, res) => {
  res.render("mypage", {
    user: {
      username: req.user?.username || "jimin",
      name: req.user?.name || "지민",
    },
  });
});

// routes/mainRoutes.js 내 /places 라우트 보완
router.route("/places").get((req, res) => {
  const selectedCategory = req.query.category || "전체";
  const selectedRegion = req.query.region || "전체";
  const keyword = String(req.query.keyword || "").trim();
  const lowerKeyword = keyword.toLowerCase();

  const filteredPlaces = places.filter((place) => {
    const categoryMatch =
      selectedCategory === "전체" || place.category === selectedCategory;
    const regionMatch =
      selectedRegion === "전체" || place.region === selectedRegion;
    const keywordMatch =
      !lowerKeyword ||
      place.name.toLowerCase().includes(lowerKeyword) ||
      place.address.toLowerCase().includes(lowerKeyword) ||
      place.description.toLowerCase().includes(lowerKeyword);

    return categoryMatch && regionMatch && keywordMatch;
  });

  res.render("places", {
    places: filteredPlaces,
    selectedCategory,
    selectedRegion,
    keyword,
  });
});

// ==========================================
// 가족 공지 · 소통 CRUD (DB 연동)
// ==========================================
router.get("/notices", getNotices);
router.get("/notices/add", getAddNoticePage);
router.post("/notices/add", createNotice);
router.get("/notices/:id", getNoticeDetail);
router.get("/notices/:id/edit", getEditNoticePage);
router.put("/notices/:id", updateNotice);
router.delete("/notices/:id", deleteNotice);

// ==========================================
// 반려동물 동반 장소 CRUD & 검색 (DB 연동)
// ==========================================
router.get("/places", getPlaces);
router.get("/places/add", getAddPlacePage);
router.post("/places/add", createPlace);
router.get("/places/:id", getPlaceDetail);
router.get("/places/:id/edit", getEditPlacePage);
router.put("/places/:id", updatePlace);
router.delete("/places/:id", deletePlace);

// ==========================================
// 우리 가족 기념일 CRUD (DB 연동)
// ==========================================
router.get("/anniversaries", getAnniversaries);
router.get("/anniversaries/add", getAddAnniversaryPage);
router.post("/anniversaries/add", createAnniversary);
router.get("/anniversaries/:id/edit", getEditAnniversaryPage);
router.put("/anniversaries/:id", updateAnniversary);
router.delete("/anniversaries/:id", deleteAnniversary);

// ==========================================
// 알림 목록 및 읽음 처리 (DB 연동)
// ==========================================
router.get("/notifications", getNotifications);
router.put("/notifications/:id", markNotificationRead);

router.route("/settings").get((req, res) => res.render("settings"));

router.route("/notifications").get((req, res) => {
  const unreadCount = notifications.filter((n) => !n.isRead).length;
  res.render("notifications", { notifications, unreadCount });
});

router.get("/feed", getMainFeed);

module.exports = router;
