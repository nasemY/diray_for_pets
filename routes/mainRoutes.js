const express = require("express");
const router = express.Router();

// 날짜 형식 변환
function formatDate(year, month, day) {
    let monthText = month;
    let dayText = day;
    if (month < 10) {
        monthText = "0" + month;
    }
    if (day < 10) {
        dayText = "0" + day;
    }
    return `${year}-${monthText}-${dayText}`;
}


// 임시 데이터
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
    {
        _id: "notice1",
        category: "공지",
        title: "주말 나들이 안내",
        name: "민지",
        content: "주말 나들이 준비물 확인해 주세요.",
        date: "2026-11-29"
    },
    {
        _id: "notice2",
        category: "소통",
        title: "사료 주문 완료",
        name: "지민",
        content: "사료 주문했어요.",
        date: "2026-11-28"
    }
];

const members = [
    { name: "민지", role: "대표 보호자" },
    { name: "지민", role: "보호자" }
];

const anniversaries = [
    {
        _id: "anniversary1",
        name: "두부 생일",
        date: "2026-11-21"
    },
    {
        _id: "anniversary2",
        name: "초코 입양일",
        date: "2026-12-03"
    }
];

const careTasks = [
    {
        _id: "care1",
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
        _id: "care2",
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
        _id: "care3",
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

const diaries = [
    {
        _id: "diary1",
        petId: "dubu",
        category: "일상",
        title: "오늘의 산책",
        date: "2026-11-29",
        content: "두부와 함께 공원을 산책했다.",
        authorName: "지민",
        likes: 2,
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
        likes: 1,
        images: ["/images/travel.jpg"]
    }
];

const growthRecords = [
    { _id: "growth1", petId: "dubu", date: "2026-09-01", weight: 3.8, height: 27 },
    { _id: "growth2", petId: "dubu", date: "2026-10-01", weight: 4.0, height: 28 },
    { _id: "growth3", petId: "dubu", date: "2026-11-01", weight: 4.1, height: 28 },
    { _id: "growth4", petId: "dubu", date: "2026-11-29", weight: 4.2, height: 29 }
];

const comments = [
    {
        _id: "comment1",
        diaryId: "diary1",
        authorName: "민지",
        content: "두부가 정말 신나 보인다!",
        date: "2026-11-29"
    },
    {
        _id: "comment2",
        diaryId: "diary1",
        authorName: "지민",
        content: "다음에 같이 산책하자!",
        date: "2026-11-29"
    }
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
        authorName: "지민"
    },
    {
        _id: "place2",
        name: "함께 걷는 공원",
        category: "공원",
        region: "경북",
        address: "경북 경주시",
        description: "반려동물과 산책하기 좋은 공원입니다.",
        precautions: "배변 봉투 지참",
        authorName: "민지"
    },
    {
        _id: "place3",
        name: "바다빛 펜션",
        category: "숙소",
        region: "부산",
        address: "부산광역시",
        description: "반려동물과 함께 숙박할 수 있는 펜션입니다.",
        precautions: "반려동물 동반 사전 문의",
        authorName: "지민"
    }
];

const notifications = [
    {
        _id: "notification1",
        title: "돌봄 일정 알림",
        content: "두부의 저녁 산책 일정이 있습니다.",
        date: "2026-12-05",
        isRead: false,
        url: "/pets/dubu/care"
    },
    {
        _id: "notification2",
        title: "새로운 가족 공지",
        content: "민지님이 가족 공지를 등록했습니다.",
        date: "2026-11-29",
        isRead: false,
        url: "/notices/notice1"
    },
    {
        _id: "notification3",
        title: "기념일 알림",
        content: "초코의 입양일입니다.",
        date: "2026-12-03",
        isRead: true,
        url: "/anniversaries"
    }
];


// 가족 홈
router.route("/family").get((req, res) => {
    const recentNotices = [];

    notices.forEach(notice => {
        if (recentNotices.length < 2) {
            recentNotices.push(notice);
        }
    });

    res.render("family", {
        pets: pets,
        notices: recentNotices,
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
    const pet = pets.find((pet) => pet._id === req.params.id);
    if (!pet) {
        return res.status(404).send("반려동물을 찾을 수 없습니다.");
    }
    res.render("updatePet", { pet: pet });
});

// 반려동물 전용 홈
router.route("/pets/:id").get((req, res) => {
    const pet = pets.find((pet) => pet._id === req.params.id);
    if (!pet) {
        return res.status(404).send("반려동물을 찾을 수 없습니다.");
    }

    const today = new Date();

    const year = Number(req.query.year) || today.getFullYear();
    const month = Number(req.query.month) || today.getMonth() + 1;
    const firstDay = (new Date(year, month - 1, 1).getDay() + 6) % 7;
    const lastDay = new Date(year, month, 0).getDate();

    let day = Number(req.query.day) || today.getDate();

    if (day < 1 || day > lastDay) {
        day = 1;
    }
    const days = [];
    for (let i = 0; i < firstDay; i++) {
        days.push(0);
    }
    for (let i = 1; i <= lastDay; i++) {
        days.push(i);
    }
    while (days.length % 7 !== 0) {
        days.push(0);
    }

    const prev = new Date(year, month - 2, 1);
    const next = new Date(year, month, 1);

    const weekdays = ["일", "월", "화", "수", "목", "금", "토"];
    const weekday = weekdays[new Date(year, month - 1, day).getDay()];

    const selectedTasks = [];
    const previewTasks = [];
    let completedCount = 0;

    careTasks.forEach(task => {
        if (task.petId === pet._id && task.year === year && task.month === month && task.day === day) {
            selectedTasks.push(task);
            if (previewTasks.length < 3) {
                previewTasks.push(task);
            }
            if (task.completed === true) {
                completedCount++;
            }
        }
    });

    const recentDiaries = [];

    diaries.forEach(diary => {
        if (diary.petId === pet._id && recentDiaries.length < 2) {
            recentDiaries.push(diary);
        }
    });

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
        recentDiaries: recentDiaries,
        selectedDate: formatDate(year, month, day),
        previewTasks: previewTasks
    });

});

// 돌봄 일정 등록 화면
router.route("/pets/:id/care/add").get((req, res) => {
    const pet = pets.find((pet) => pet._id === req.params.id);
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
    const pet = pets.find((pet) => pet._id === req.params.id);
    if (!pet) {
        return res.status(404).send("반려동물을 찾을 수 없습니다.");
    }
    res.render("updateMemo", { pet: pet });
});

// 일상 및 여행 기록 목록
router.route("/pets/:id/diaries").get((req, res) => {
    const pet = pets.find((pet) => pet._id === req.params.id);
    if (!pet) {
        return res.status(404).send("반려동물을 찾을 수 없습니다.");
    }
    const petDiaries = [];
    diaries.forEach(diary => {
        if (diary.petId === pet._id) {
            petDiaries.push(diary);
        }
    });
    res.render("diaries", {
        pet: pet,
        diaries: petDiaries
    });
});

// 일상 및 여행 기록 작성 화면
router.route("/pets/:id/diaries/add").get((req, res) => {
    const pet = pets.find((pet) => pet._id === req.params.id);
    if (!pet) {
        return res.status(404).send("반려동물을 찾을 수 없습니다.");
    }
    res.render("addDiary", { pet: pet });
});

// 일상 및 여행 기록 수정 화면
router.route("/pets/:id/diaries/:diaryId/edit").get((req, res) => {
    const pet = pets.find((pet) => pet._id === req.params.id);
    const diary = diaries.find((diary) => diary._id === req.params.diaryId && diary.petId === req.params.id);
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
    const diary = diaries.find(diary => diary._id === req.params.diaryId && diary.petId === req.params.id);
    if (!pet || !diary) {
        return res.status(404).send("기록을 찾을 수 없습니다.");
    }
    const diaryComments = [];

    comments.forEach(comment => {
        if (comment.diaryId === diary._id) {
            diaryComments.push(comment);
        }
    });
    res.render("diaryDetail", {
        pet: pet,
        diary: diary,
        comments: diaryComments
    });
});

// 성장 기록 목록
router.route("/pets/:id/growth").get((req, res) => {
    const pet = pets.find(pet => pet._id === req.params.id);
    if (!pet) {
        return res.status(404).send("반려동물을 찾을 수 없습니다.");
    }

    const records = [];
    const chartDates = [];
    const weightValues = [];
    const heightValues = [];

    growthRecords.forEach(record => {
        if (record.petId === pet._id) {
            records.push(record);
            chartDates.push(record.date);
            weightValues.push(record.weight);
            heightValues.push(record.height);
        }
    });
    res.render("growth", {
        pet: pet,
        records: records,
        chartDates: JSON.stringify(chartDates),
        weightValues: JSON.stringify(weightValues),
        heightValues: JSON.stringify(heightValues)
    });
});

// 성장 기록 추가 화면
router.route("/pets/:id/growth/add").get((req, res) => {
    const pet = pets.find((pet) => pet._id === req.params.id);
    if (!pet) {
        return res.status(404).send("반려동물을 찾을 수 없습니다.");
    }
    res.render("addGrowth", { pet: pet });
});

// 가족 그룹 생성 및 참여 화면
router.route("/groups").get((req, res) => {
    res.render("groups");
});

// 돌봄 일정 전체 목록
router.route("/pets/:id/care").get((req, res) => {
    const pet = pets.find(pet => pet._id === req.params.id);
    if (!pet) {
        return res.status(404).send("반려동물을 찾을 수 없습니다.");
    }
    const tasks = [];
    careTasks.forEach(task => {
        if (task.petId === pet._id) {
            tasks.push(task);
        }
    });
    res.render("careList", {
        pet: pet,
        tasks: tasks
    });
});

// 돌봄 일정 수정 화면
router.route("/pets/:id/care/:careId/edit").get((req, res) => {
    const pet = pets.find(pet => pet._id === req.params.id);
    const task = careTasks.find(task => task._id === req.params.careId && task.petId === req.params.id);
    if (!pet || !task) {
        return res.status(404).send("돌봄 일정을 찾을 수 없습니다.");
    }
    const selectedDate = formatDate(task.year, task.month, task.day);
    res.render("updateCare", {
        pet: pet,
        task: task,
        selectedDate: selectedDate
    });
});

// 성장 기록 수정 화면
router.route("/pets/:id/growth/:growthId/edit").get((req, res) => {
    const pet = pets.find(pet => pet._id === req.params.id);
    const record = growthRecords.find(record => record._id === req.params.growthId && record.petId === req.params.id);
    if (!pet || !record) {
        return res.status(404).send("성장 기록을 찾을 수 없습니다.");
    }
    res.render("updateGrowth", {
        pet: pet,
        record: record
    });
});

// 가족 통합 피드
router.route("/feed").get((req, res) => {
    const feed = [];
    diaries.forEach(diary => {
        const pet = pets.find(pet => pet._id === diary.petId);
        let petName = "반려동물";
        let image = "";
        if (pet) {
            petName = pet.name;
        }
        if (diary.images && diary.images.length > 0) {
            image = diary.images[0];
        }
        feed.push({
            petName: petName,
            category: diary.category,
            title: diary.title,
            content: diary.content,
            date: diary.date,
            authorName: diary.authorName,
            image: image,
            url: `/pets/${diary.petId}/diaries/${diary._id}`
        });
    });

    careTasks.forEach(task => {
        const pet = pets.find(pet => pet._id === task.petId);
        let petName = "반려동물";
        let status = "예정";
        if (pet) {
            petName = pet.name;
        }
        if (task.completed) {
            status = "완료";
        }
        feed.push({
            petName: petName,
            category: "돌봄",
            title: task.title,
            content: task.category + " · " + status,
            date: formatDate(task.year, task.month, task.day),
            authorName: task.member,
            image: "",
            url: `/pets/${task.petId}/care`
        });
    });
    
    // 최신 날짜순 정렬
    for (let i = 0; i < feed.length - 1; i++) {
        for (let j = 0; j < feed.length - 1 - i; j++) {
            if (feed[j].date < feed[j + 1].date) {
                const temp = feed[j];
                feed[j] = feed[j + 1];
                feed[j + 1] = temp;
            }
        }
    }

    // 카테고리 필터
    const selectedCategory = req.query.category || "전체";
    const filteredFeed = [];

    feed.forEach(record => {
        if (selectedCategory === "전체" || record.category === selectedCategory) {
            filteredFeed.push(record);
        }
    });

    res.render("feed", {
        feed: filteredFeed,
        selectedCategory: selectedCategory
    });

});

// 반려동물 동반 장소 목록 및 검색
router.route("/places").get((req, res) => {

    const selectedCategory = req.query.category || "전체";
    const selectedRegion = req.query.region || "전체";
    const keyword = String(req.query.keyword || "");
    const filteredPlaces = [];
    places.forEach(place => {
        const categoryMatch = selectedCategory === "전체" || place.category === selectedCategory;
        const regionMatch = selectedRegion === "전체" || place.region === selectedRegion;
        const keywordMatch = place.name.includes(keyword) || place.address.includes(keyword) || place.description.includes(keyword);
        if (categoryMatch && regionMatch && keywordMatch) {
            filteredPlaces.push(place);
        }
    });

    res.render("places", {
        places: filteredPlaces,
        selectedCategory: selectedCategory,
        selectedRegion: selectedRegion,
        keyword: keyword
    });

});

// 장소 등록 화면
router.route("/places/add").get((req, res) => {
    res.render("addPlace");
});

// 장소 상세 보기
router.route("/places/:id").get((req, res) => {
    const place = places.find(place => place._id === req.params.id);
    if (!place) {
        return res.status(404).render("error", {
            statusCode: 404,
            message: "등록된 장소를 찾을 수 없습니다."
        });
    }
    res.render("placeDetail", { place: place });
});

// 장소 수정 화면
router.route("/places/:id/edit").get((req, res) => {
    const place = places.find(place => place._id === req.params.id);
    if (!place) {
        return res.status(404).render("error", {
            statusCode: 404,
            message: "등록된 장소를 찾을 수 없습니다."
        });
    }
    res.render("updatePlace", { place: place });
});

// 가족 공지 목록
router.route("/notices").get((req, res) => {
    res.render("notices", { notices: notices });
});

// 가족 공지 작성 화면
router.route("/notices/add").get((req, res) => {
    res.render("addNotice");
});

// 가족 공지 상세 보기
router.route("/notices/:id").get((req, res) => {
    const notice = notices.find(notice => notice._id === req.params.id );
    if (!notice) {
        return res.status(404).render("error", {
            statusCode: 404,
            message: "게시물을 찾을 수 없습니다."
        });
    }
    res.render("noticeDetail", { notice: notice });
});

// 가족 공지 수정 화면
router.route("/notices/:id/edit").get((req, res) => {
    const notice = notices.find(notice => notice._id === req.params.id);
    if (!notice) {
        return res.status(404).render("error", {
            statusCode: 404,
            message: "게시물을 찾을 수 없습니다."
        });
    }
    res.render("updateNotice", { notice: notice });
});

// 가족 구성원 관리
router.route("/family/members").get((req, res) => {
    res.render("members", {
        members: members,
        inviteCode: "PAW2026"
    });
});

// 기념일 목록
router.route("/anniversaries").get((req, res) => {
    res.render("anniversaries", {
        anniversaries: anniversaries
    });
});

// 기념일 등록 화면
router.route("/anniversaries/add").get((req, res) => {
    res.render("addAnniversary");
});

// 기념일 수정 화면
router.route("/anniversaries/:id/edit").get((req, res) => {
    const anniversary = anniversaries.find(item => item._id === req.params.id);
    if (!anniversary) {
        return res.status(404).render("error", {
            statusCode: 404,
            message: "기념일을 찾을 수 없습니다."
        });
    }
    res.render("updateAnniversary", {
        anniversary: anniversary
    });
});

// 마이페이지
router.route("/mypage").get((req, res) => {
    const user = {
        username: "jimin",
        name: "지민"
    };
    res.render("mypage", { user: user });
});

// 설정
router.route("/settings").get((req, res) => {
    res.render("settings");
});

// 알림 목록
router.route("/notifications").get((req, res) => {
    let unreadCount = 0;
    notifications.forEach(notification => {
        if (notification.isRead === false) {
            unreadCount++;
        }
    });
    res.render("notifications", {
        notifications: notifications,
        unreadCount: unreadCount
    });
});

module.exports = router;