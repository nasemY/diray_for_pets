// routes/mainRoutes.js
const express = require("express");
const { getMyGroup, formatMembers } = require("../controllers/groupController");
const { getMainFeed } = require("../controllers/feedController");
const router = express.Router();
const Pet = require("../models/petModel");

// 아직 DB 연동 전인 공지·기념일·장소용 임시 데이터
const notices = [
  {
    _id: "notice1",
    category: "공지",
    title: "주말 나들이 안내",
    name: "민지",
    content: "주말 나들이 준비물 확인해 주세요.",
    date: "2026-11-29",
  },
  {
    _id: "notice2",
    category: "소통",
    title: "사료 주문 완료",
    name: "지민",
    content: "사료 주문했어요.",
    date: "2026-11-28",
  },
];

const anniversaries = [
  { _id: "anniversary1", name: "두부 생일", date: "2026-11-21" },
  { _id: "anniversary2", name: "초코 입양일", date: "2026-12-03" },
];

const places = [
  {
    _id: "place1",
    name: "발자국 카페",
    category: "카페",
    region: "경북",
    address: "경북 포항시",
    description: "반려동물과 함께 이용할 수 있는 카페입니다.",
    precautions: "목줄 착용 필수",
    authorName: "지민",
  },
  {
    _id: "place2",
    name: "함께 걷는 공원",
    category: "공원",
    region: "경북",
    address: "경북 경주시",
    description: "반려동물과 산책하기 좋은 공원입니다.",
    precautions: "배변 봉투 지참",
    authorName: "민지",
  },
  {
    _id: "place3",
    name: "바다빛 펜션",
    category: "숙소",
    region: "부산",
    address: "부산광역시",
    description: "반려동물과 함께 숙박할 수 있는 펜션입니다.",
    precautions: "반려동물 동반 사전 문의",
    authorName: "지민",
  },
];

const notifications = [
  {
    _id: "notification1",
    title: "돌봄 일정 알림",
    content: "저녁 산책 일정이 있습니다.",
    date: "2026-12-05",
    isRead: false,
    url: "/feed",
  },
  {
    _id: "notification2",
    title: "새로운 가족 공지",
    content: "민지님이 가족 공지를 등록했습니다.",
    date: "2026-11-29",
    isRead: false,
    url: "/notices/notice1",
  },
];

// ==========================================
// 1. 가족 홈 (DB 연동)
// ==========================================
router.route("/family").get(async (req, res) => {
  try {
    const group = await getMyGroup(req.user?.id);
    if (!group) return res.redirect("/groups");

    const recentNotices = notices.slice(0, 2);
    const groupMembers = formatMembers(group);
    const groupPets = await Pet.find({ groupId: group._id });

    res.render("family", {
      pets: groupPets,
      notices: recentNotices,
      members: groupMembers,
      inviteCode: group.inviteCode,
      groupName: group.name,
      anniversaries,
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

router.route("/settings").get((req, res) => res.render("settings"));

router.route("/notifications").get((req, res) => {
  const unreadCount = notifications.filter((n) => !n.isRead).length;
  res.render("notifications", { notifications, unreadCount });
});

router.get("/feed", getMainFeed);

module.exports = router;
