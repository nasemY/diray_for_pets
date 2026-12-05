// 돌봄 일정 완료율
const careChecks = document.querySelectorAll(".care-check");
const careProgress = document.querySelector("#careProgress");
const careProgressText = document.querySelector("#careProgressText");

if (careProgress && careProgressText) {
    const total = Number(careProgress.max);
    let completedCount = Number(careProgress.value);

    careChecks.forEach(check => {
        check.addEventListener("change", () => {
            if (check.checked) {
                completedCount++;
            } else {
                completedCount--;
            }
            careProgress.value = completedCount;
            careProgressText.textContent =
                `완료 ${completedCount} / 전체 ${total}`;
        });
    });
}

// 성장 기록 그래프 (Chart.js)
const weightChart = document.querySelector("#weightChart");
const heightChart = document.querySelector("#heightChart");

function createGrowthChart(canvas, label, color) {
    new Chart(canvas, {
        type: "line",
        data: {
            labels: JSON.parse(canvas.dataset.labels),
            datasets: [{
                label: label,
                data: JSON.parse(canvas.dataset.values),
                borderColor: color,
                backgroundColor: color,
                borderWidth: 2,
                pointRadius: 5,
                fill: false
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });
}

if (typeof Chart !== "undefined") {
    if (weightChart) {
        createGrowthChart(weightChart, "체중(kg)", "#5D853F");
    }
    if (heightChart) {
        createGrowthChart(heightChart, "키(cm)", "#82ACCA");
    }
}

// 발바닥 좋아요
const pawLikeButton = document.querySelector("#pawLikeButton");
const pawLikeCount = document.querySelector("#pawLikeCount");

if (pawLikeButton && pawLikeCount) {
    let liked = false;
    let count = Number(pawLikeCount.textContent);

    pawLikeButton.addEventListener("click", () => {
        if (liked) {
            count--;
            liked = false;
        } else {
            count++;
            liked = true;
        }
        pawLikeCount.textContent = count;
        pawLikeButton.classList.toggle("liked", liked);
    });
}


// 가족 초대 코드 복사
const copyInviteCode = document.querySelector("#copyInviteCode");
const inviteCode = document.querySelector("#inviteCode");

if (copyInviteCode && inviteCode) {
    copyInviteCode.addEventListener("click", () => {

        navigator.clipboard.writeText(inviteCode.textContent)
            .then(() => {
                alert("초대 코드가 복사되었습니다.");
            })
            .catch(() => {
                alert("코드를 직접 복사해 주세요.");
            });
    });
}