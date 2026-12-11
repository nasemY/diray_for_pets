const express = require("express");
const { getMyGroup, formatMembers } = require("../controllers/groupController");
const { getMainFeed } = require("../controllers/feedController");
const router = express.Router();
const Pet = require("../models/petModel");
const Notice = require("../models/noticeModel");
const Anniversary = require("../models/anniversaryModel");
const Place = require("../models/placeModel");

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
      const recentPlaces = await Place.find({ groupId: group._id })
        .sort({ createdAt: -1 })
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
      places: recentPlaces,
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
// 4. 가족 공지 · 소통 CRUD (DB 연동)
// ==========================================
router.get("/notices", getNotices);
router.get("/notices/add", getAddNoticePage);
router.post("/notices/add", createNotice);
router.get("/notices/:id", getNoticeDetail);
router.get("/notices/:id/edit", getEditNoticePage);
router.put("/notices/:id", updateNotice);
router.delete("/notices/:id", deleteNotice);

// ==========================================
// 5. 반려동물 동반 장소 CRUD & 검색 (DB 연동)
// ==========================================
router.get("/places", getPlaces);
router.get("/places/add", getAddPlacePage);
router.post("/places/add", createPlace);
router.get("/places/:id", getPlaceDetail);
router.get("/places/:id/edit", getEditPlacePage);
router.put("/places/:id", updatePlace);
router.delete("/places/:id", deletePlace);

// ==========================================
// 6. 우리 가족 기념일 CRUD (DB 연동)
// ==========================================
router.get("/anniversaries", getAnniversaries);
router.get("/anniversaries/add", getAddAnniversaryPage);
router.post("/anniversaries/add", createAnniversary);
router.get("/anniversaries/:id/edit", getEditAnniversaryPage);
router.put("/anniversaries/:id", updateAnniversary);
router.delete("/anniversaries/:id", deleteAnniversary);

// ==========================================
// 7. 알림 목록 및 읽음 처리 (DB 연동)
// ==========================================
router.get("/notifications", getNotifications);
router.put("/notifications/:id", markNotificationRead);

// ==========================================
// 8. 마이페이지 / 설정
// ==========================================
router.route("/mypage").get((req, res) => {
  res.render("mypage", {
    user: {
      username: req.user?.username || "jimin",
      name: req.user?.name || "지민",
    },
  });
});

router.route("/settings").get((req, res) => res.render("settings"));

module.exports = router;
