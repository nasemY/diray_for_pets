const express = require("express");
const router = express.Router();

const pets = [
    {
        _id: "dubu",
        name: "두부",
        breed: "푸들",
        gender: "여아",
        age: 3,
        weight: 4.2
    },
    {
        _id: "choco",
        name: "초코",
        breed: "닥스훈트",
        gender: "남아",
        age: 4,
        weight: 6.1
    },
    {
        _id: "somi",
        name: "솜이",
        breed: "비숑프리제",
        gender: "여아",
        age: 2,
        weight: 4.0
    }
];

const notices = [
    { name: "민지", content: "주말 나들이 준비물 확인해 주세요." },
    { name: "지민", content: "사료 주문했어요." }
];

const members = [
    { name: "민지", role: "대표 보호자" },
    { name: "지민", role: "보호자" }
];

const anniversaries = [
    { name: "두부 생일", date: "11월 21일" },
    { name: "초코 입양일", date: "12월 3일" }
];

const careTasks = [
    {
        petId: "dubu",
        year: 2026,
        month: 11,
        day: 29,
        category: "식사 · 생활",
        title: "아침 사료 주기",
        member: "민지",
        time: "08:00",
        completed: true
    },
    {
        petId: "dubu",
        year: 2026,
        month: 11,
        day: 29,
        category: "산책 · 활동",
        title: "저녁 산책",
        member: "지민",
        time: "18:00",
        completed: false
    },
    {
        petId: "dubu",
        year: 2026,
        month: 11,
        day: 29,
        category: "건강 · 관리",
        title: "양치하기",
        member: "민지",
        time: "20:00",
        completed: false
    }

    
];

// 일상 및 여행 기록 임시 데이터
const diaries = [
    {
        _id: "diary1",
        petId: "dubu",
        category: "일상",
        title: "오늘의 산책",
        date: "2026-11-29",
        content: "두부와 함께 공원을 산책했다.",
        authorName: "지민",
        images: ["/images/walk.jpg"]
    },
    {
        _id: "diary2",
        petId: "dubu",
        category: "여행",
        title: "바닷가 여행",
        date: "2026-11-21",
        content: "두부와 바닷가에 다녀왔다.",
        authorName: "민지",
        images: ["/images/travel.jpg"]
    }
];

const growthRecords = [
    { petId: "dubu", date: "2026-09-01", weight: 3.8, height: 27 },
    { petId: "dubu", date: "2026-10-01", weight: 4.0, height: 28 },
    { petId: "dubu", date: "2026-11-01", weight: 4.1, height: 28 },
    { petId: "dubu", date: "2026-11-29", weight: 4.2, height: 29 }
];

// 가족 홈
router.route("/family").get((req, res) => {
    res.render("family", {
        pets: pets,
        notices: notices,
        members: members,
        anniversaries: anniversaries
    });
});

// 반려동물 등록 화면
router.route("/pets/add").get((req, res) => {
    res.render("addPet");
});

// 반려동물 프로필 수정 화면
router.route("/pets/:id/edit").get((req, res) => {
    const pet = pets.find(pet => pet._id === req.params.id);

    if (!pet) {
        return res.status(404).send("반려동물을 찾을 수 없습니다.");
    }

    res.render("updatePet", { pet: pet });
});


// 반려동물 전용 홈
router.route("/pets/:id").get((req, res) => {

    const pet = pets.find(pet => pet._id === req.params.id);

    if (!pet) {
        return res.status(404).send("반려동물을 찾을 수 없습니다.");
    }

    // 현재 날짜
    const today = new Date();

    // URL에서 연도와 월 가져오기
    const year = Number(req.query.year) || today.getFullYear();
    const month = Number(req.query.month) || today.getMonth() + 1;

    // 해당 월의 첫 번째 요일과 마지막 날짜
    const firstDay = (new Date(year, month - 1, 1).getDay() + 6) % 7;
    const lastDay = new Date(year, month, 0).getDate();

    // 선택한 날짜
    let day = Number(req.query.day) || today.getDate();

    if (day < 1 || day > lastDay) {
        day = 1;
    }

    // 캘린더 날짜 배열
    const days = [];

    for (let i = 0; i < firstDay; i++) {
        days.push(0);
    }

    for (let i = 1; i <= lastDay; i++) {
        days.push(i);
    }

    // 마지막 줄의 빈칸
    while (days.length % 7 !== 0) {
        days.push(0);
    }

    // 이전 달과 다음 달
    const prev = new Date(year, month - 2, 1);
    const next = new Date(year, month, 1);

    const weekdays = ["일", "월", "화", "수", "목", "금", "토"];
    const weekday = weekdays[new Date(year, month - 1, day).getDay()];

    // 선택한 날짜의 돌봄 일정
    const selectedTasks = careTasks.filter(task =>
        task.petId === pet._id &&
        task.year === year &&
        task.month === month &&
        task.day === day
    );

    const completedCount = selectedTasks.filter(task =>
        task.completed === true
    ).length;

    // 해당 반려동물의 최근 기록
    const recentDiaries = diaries.filter(diary =>
        diary.petId === pet._id
    ).slice(0, 2);

    res.render("pet", {
        pet: pet,
        year: year,
        month: month,
        day: day,
        days: days,
        weekday: weekday,
        prev: prev,
        next: next,
        selectedTasks: selectedTasks,
        completedCount: completedCount,
        recentDiaries: recentDiaries
    });
});

// 돌봄 일정 등록 화면
router.route("/pets/:id/care/add").get((req, res) => {
    const pet = pets.find(pet => pet._id === req.params.id);

    if (!pet) {
        return res.status(404).send("반려동물을 찾을 수 없습니다.");
    }

    res.render("addCare", {
        pet: pet,
        selectedDate: req.query.date || ""
    });
});

// 메모 수정 화면
router.route("/pets/:id/memo/edit").get((req, res) => {
    const pet = pets.find(pet => pet._id === req.params.id);

    if (!pet) {
        return res.status(404).send("반려동물을 찾을 수 없습니다.");
    }

    res.render("updateMemo", { pet: pet });
});

// 일상 및 여행 기록 목록
router.route("/pets/:id/diaries").get((req, res) => {
    const pet = pets.find(pet => pet._id === req.params.id);

    if (!pet) {
        return res.status(404).send("반려동물을 찾을 수 없습니다.");
    }

    const petDiaries = diaries.filter(diary =>
        diary.petId === pet._id
    );

    res.render("diaries", {
        pet: pet,
        diaries: petDiaries
    });
});

// 일상 및 여행 기록 작성 화면
router.route("/pets/:id/diaries/add").get((req, res) => {
    const pet = pets.find(pet => pet._id === req.params.id);

    if (!pet) {
        return res.status(404).send("반려동물을 찾을 수 없습니다.");
    }

    res.render("addDiary", { pet: pet });
});

// 일상 및 여행 기록 수정 화면
router.route("/pets/:id/diaries/:diaryId/edit").get((req, res) => {

    const pet = pets.find(pet => pet._id === req.params.id);

    const diary = diaries.find(diary =>
        diary._id === req.params.diaryId &&
        diary.petId === req.params.id
    );

    if (!pet || !diary) {
        return res.status(404).send("기록을 찾을 수 없습니다.");
    }

    res.render("updateDiary", {
        pet: pet,
        diary: diary
    });
});

// 일상 및 여행 기록 상세 보기
router.route("/pets/:id/diaries/:diaryId").get((req, res) => {

    const pet = pets.find(pet => pet._id === req.params.id);

    const diary = diaries.find(diary =>
        diary._id === req.params.diaryId &&
        diary.petId === req.params.id
    );

    if (!pet || !diary) {
        return res.status(404).send("기록을 찾을 수 없습니다.");
    }

    res.render("diaryDetail", {
        pet: pet,
        diary: diary
    });
});

// 성장 기록 목록
router.route("/pets/:id/growth").get((req, res) => {
    const pet = pets.find(pet => pet._id === req.params.id);

    if (!pet) {
        return res.status(404).send("반려동물을 찾을 수 없습니다.");
    }

    const records = growthRecords.filter(record =>
        record.petId === pet._id
    );

    let maxWeight = 1;
    let maxHeight = 1;

    records.forEach(record => {
        if (record.weight > maxWeight) {
            maxWeight = record.weight;
        }

        if (record.height > maxHeight) {
            maxHeight = record.height;
        }
    });

    res.render("growth", {
        pet: pet,
        records: records,
        maxWeight: maxWeight,
        maxHeight: maxHeight
    });
});

// 성장 기록 추가 화면
router.route("/pets/:id/growth/add").get((req, res) => {
    const pet = pets.find(pet => pet._id === req.params.id);

    if (!pet) {
        return res.status(404).send("반려동물을 찾을 수 없습니다.");
    }

    res.render("addGrowth", { pet: pet });
});

// 로그인 화면
router.route("/").get((req, res) => {
    res.render("home");
});

// 회원가입 화면
router.route("/register").get((req, res) => {
    res.render("register");
});

// 가족 그룹 생성 및 참여 화면
router.route("/groups").get((req, res) => {
    res.render("groups");
});

module.exports = router;