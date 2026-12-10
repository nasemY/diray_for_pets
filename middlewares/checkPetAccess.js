// middlewares/checkPetAccess.js
const asyncHandler = require("express-async-handler");
const { getMyGroup } = require("../controllers/groupController");
const Pet = require("../models/petModel");

const checkPetAccess = asyncHandler(async (req, res, next) => {
  // /pets/add 경로는 파라미터 검증 제외
  if (!req.params.id) {
    return next();
  }

  const group = await getMyGroup(req.user?.id);
  if (!group) {
    return res.redirect("/groups");
  }

  const pet = await Pet.findById(req.params.id);
  if (!pet) {
    return res.status(404).render("error", {
      statusCode: 404,
      message: "반려동물 정보를 찾을 수 없습니다.",
    });
  }

  // 다른 가족 그룹의 반려동물일 경우 접근 차단
  if (pet.groupId.toString() !== group._id.toString()) {
    return res.status(403).render("error", {
      statusCode: 403,
      message: "우리 가족의 반려동물만 조회하거나 수정할 수 있습니다.",
    });
  }

  req.pet = pet; // 이후 컨트롤러에서 재사용 가능
  next();
});

module.exports = checkPetAccess;
