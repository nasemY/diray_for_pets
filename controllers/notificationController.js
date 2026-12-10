// controllers/notificationController.js
const mongoose = require("mongoose");
const asyncHandler = require("express-async-handler");
const Notification = require("../models/notificationModel");
const Group = require("../models/groupModel");

const getTodayStr = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

// 헬퍼: 작성자(actorUserId)를 제외한 같은 가족 구성원 전원에게 알림 생성
const createFamilyNotification = async ({
  groupId,
  actorUserId,
  title,
  content,
  url,
}) => {
  try {
    const group = await Group.findById(groupId);
    if (!group || !group.members) return;

    const targetUserIds = group.members
      .map((m) => (m.user?._id || m.user)?.toString())
      .filter((id) => id && id !== actorUserId?.toString());

    if (targetUserIds.length === 0) return;

    const today = getTodayStr();
    const docs = targetUserIds.map((uid) => ({
      userId: uid,
      groupId,
      title,
      content,
      url: url || "/family",
      date: today,
      isRead: false,
    }));

    await Notification.insertMany(docs);
  } catch (err) {
    console.error("알림 생성 오류:", err);
  }
};

// @desc 내 알림 목록 조회 (notifications.ejs)
// @route GET /notifications
const getNotifications = asyncHandler(async (req, res) => {
  const notifications = await Notification.find({ userId: req.user.id }).sort({
    isRead: 1, // 안 읽은 알림 먼저
    createdAt: -1, // 최신순
  });

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  res.render("notifications", {
    notifications,
    unreadCount,
  });
});

// @desc 개별 알림 읽음 처리
// @route PUT /notifications/:id
const markNotificationRead = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.redirect("/notifications");
  }

  await Notification.findOneAndUpdate(
    { _id: req.params.id, userId: req.user.id },
    { isRead: true },
  );

  res.redirect("/notifications");
});

module.exports = {
  createFamilyNotification,
  getNotifications,
  markNotificationRead,
};
