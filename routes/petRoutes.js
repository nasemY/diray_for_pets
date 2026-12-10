const express = require("express");
const router = express.Router();
const path = require("path");
const fs = require("fs");
const multer = require("multer");
const Pet = require("../models/petModel");

const { validateObjectIds } = require("../middlewares/errorHandler");
const checkPetAccess = require("../middlewares/checkPetAccess");

const {
  getAddPetPage,
  createPet,
  getPetDetail,
  getEditPetPage,
  updatePet,
  deletePet,
  getEditMemoPage,
  updateMemo,
} = require("../controllers/petController");
const {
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
} = require("../controllers/diaryController");

const {
  getCareList,
  getAddCarePage,
  createCare,
  getEditCarePage,
  updateCare,
  toggleCareComplete,
  deleteCare,
} = require("../controllers/careController");

const {
  getGrowthList,
  getAddGrowthPage,
  createGrowth,
  getEditGrowthPage,
  updateGrowth,
  deleteGrowth,
} = require("../controllers/growthController");

// Multer 저장소 생성 헬퍼 (폴더 자동 생성)
const createUploader = (subDir) => {
  const uploadDir = path.join(__dirname, "../public/uploads", subDir);
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }
  const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname);
      cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`);
    },
  });
  return multer({ storage });
};

const uploadPet = createUploader("pets");
const uploadDiary = createUploader("diaries");

// ==========================================
// 1. 반려동물 등록 (Create)
// ==========================================
router.get("/add", getAddPetPage);
router.post("/add", uploadPet.single("photo"), createPet);

router.use("/:id", validateObjectIds, checkPetAccess);

// ==========================================
// 2. 일상 · 여행 기록 CRUD & 댓글 (다중 이미지 업로드)
// ==========================================
router.get("/:id/diaries", getDiaries);
router.get("/:id/diaries/add", getAddDiaryPage);
router.post("/:id/diaries/add", uploadDiary.array("images", 10), createDiary);
router.get("/:id/diaries/:diaryId", getDiaryDetail);
router.get("/:id/diaries/:diaryId/edit", getEditDiaryPage);
router.put(
  "/:id/diaries/:diaryId",
  uploadDiary.array("images", 10),
  updateDiary,
);
router.delete("/:id/diaries/:diaryId", deleteDiary);

// 댓글 등록 및 삭제
router.post("/:id/diaries/:diaryId/comments", createComment);
router.delete("/:id/diaries/:diaryId/comments/:commentId", deleteComment);

// ==========================================
// 3. 돌봄 일정 CRUD (급여·산책·투약)
// ==========================================
router.get("/:id/care", getCareList);
router.get("/:id/care/add", getAddCarePage);
router.post("/:id/care/add", createCare);
router.get("/:id/care/:careId/edit", getEditCarePage);
router.put("/:id/care/:careId", updateCare);
router.patch("/:id/care/:careId/toggle", toggleCareComplete);
router.delete("/:id/care/:careId", deleteCare);

// ==========================================
// 4. 성장 기록 CRUD (체중·키)
// ==========================================
router.get("/:id/growth", getGrowthList);
router.get("/:id/growth/add", getAddGrowthPage);
router.post("/:id/growth/add", createGrowth);
router.get("/:id/growth/:growthId/edit", getEditGrowthPage);
router.put("/:id/growth/:growthId", updateGrowth);
router.delete("/:id/growth/:growthId", deleteGrowth);

// ==========================================
// 5. 아직 DB 연동 전인 하위 EJS 화면 미리 열어두기
// ==========================================
router.get("/:id/memo/edit", async (req, res) => {
  const pet = await Pet.findById(req.params.id);
  res.render("updateMemo", { pet });
});

// ==========================================
// 6. 반려동물 상세·수정·삭제 (Read / Update / Delete)
// ==========================================
router.get("/:id", getPetDetail);
router.get("/:id/edit", getEditPetPage);
router.put("/:id", uploadPet.single("photo"), updatePet);
router.delete("/:id", deletePet);

// ==========================================
// 7. 반려동물 메모 수정 (Read / Update)
// ==========================================
router.get("/:id/memo/edit", getEditMemoPage);
router.put("/:id/memo", updateMemo);

// ==========================================
// 8. 좋아요 토글 라우트 연결
// ==========================================
router.post("/:id/diaries/:diaryId/like", toggleDiaryLike);

module.exports = router;
