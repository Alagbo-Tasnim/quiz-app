// QUIZ DATA //
const quizData = [{
        question: "What does WAEC stand for?",
        a: "West Asian Examination Council",
        b: "What Are Exams Called",
        c: "West African Examination Council",
        d: "West African Examination Corperation",
        correct: "c", // <-- can be "c" OR 2
    },
    {
        question: "What year did Nigeria gain her independence?",
        a: "1960",
        b: "1954",
        c: "1860",
        d: "2003",
        correct: "a", // <-- can be "a" OR 0
    },
    {
        question: "What class of food does beans belong to?",
        a: "Carbohydrate",
        b: "Water",
        c: "Fat and oil",
        d: "Protein",
        correct: "d", // <-- can be "d" OR 3
    },
    {
        question: "What is the capital of Nigeria?",
        a: "Bauchi",
        b: "FCT-Abuja",
        c: "Lagos",
        d: "Sokoto",
        correct: "b", // <-- can be "b" OR 1
    }
];

// ELEMENTS (to match our existing HTML)
const quiz = document.getElementById("quiz");
const answerEls = document.querySelectorAll(".answer");
const questionEl = document.getElementById("question");
const a_text = document.getElementById("a_text");
const b_text = document.getElementById("b_text");
const c_text = document.getElementById("c_text");
const d_text = document.getElementById("d_text");
const submitBtn = document.getElementById("submit");
const nextBtn = document.getElementById("next");

const timerNumberEl = document.getElementById("timer"); // only the <span id="time">
const progressBar = document.getElementById("progress-bar");
const progressText = document.getElementById("progress-text");

// === STATE ===
let currentQuiz = 0;
let score = 0;
let timeLeft = 15;
let timer = null;
// store user answers as index 0..3 or null
const userAnswers = [];

// ==== HELPERS ====
const letterToIndex = {
    a: 0,
    b: 1,
    c: 2,
    d: 3
};

function normalizeCorrect(val) {
    if (typeof val === "number") return val;
    const key = String(val).trim().toLowerCase();
    return letterToIndex.hasOwnProperty(key) ? letterToIndex[key] : null;
}

function getSelectedId() {
    let selected = null;
    answerEls.forEach(el => {
        if (el.checked) selected = el.id;
    }); // "a" | "b" | "c" | "d" | null
    return selected;
}

function getOptionTextByIndex(q, idx) {
    const opts = [q.a, q.b, q.c, q.d];
    return idx != null ? opts[idx] : null;
}

function deselectAnswers() {
    answerEls.forEach(el => (el.checked = false));
}

function updateProgress() {
    const percent = ((currentQuiz + 1) / quizData.length) * 100;
    progressBar.style.width = percent + "%";
    progressText.textContent = `Question ${currentQuiz + 1} of ${quizData.length}`;
}

function startTimer() {
    clearInterval(timer);
    timeLeft = 15;
    timerNumberEl.textContent = timeLeft;
    timer = setInterval(() => {
        timeLeft--;
        timerNumberEl.textContent = timeLeft;
        if (timeLeft === 0) {
            // record "no answer" and move on
            userAnswers[currentQuiz] = null;
            nextQuestion();
        }
    }, 1000);
}

// ==== CORE ====
function loadQuiz() {
    clearInterval(timer);
    deselectAnswers();

    const q = quizData[currentQuiz];
    questionEl.textContent = q.question;
    a_text.textContent = q.a;
    b_text.textContent = q.b;
    c_text.textContent = q.c;
    d_text.textContent = q.d;

    updateProgress();
    startTimer();
}

function gradeCurrentAndAdvance() {
    // record selected
    const selectedId = getSelectedId(); // "a" | "b" | "c" | "d" | null
    const selectedIndex = selectedId ? letterToIndex[selectedId] : null;
    userAnswers[currentQuiz] = selectedIndex;

    // grade
    const correctIndex = normalizeCorrect(quizData[currentQuiz].correct);
    if (selectedIndex !== null && selectedIndex === correctIndex) {
        score++;
    }
    nextQuestion();
}

function nextQuestion() {
    clearInterval(timer);
    currentQuiz++;
    if (currentQuiz < quizData.length) {
        loadQuiz();
    } else {
        showReview();
    }
}

function showReview() {
    clearInterval(timer);

    let html = `<h2>Review</h2>
    <p><strong>Your Score: ${score}/${quizData.length}</strong><p>
    <ul style= "list-style:none; padding:0;">`;

    quizData.forEach((q, i) => {
        const correctIndex = normalizeCorrect(q.correct);
        const userIndex = userAnswers[i];
        const isCorrect = userIndex === correctIndex;

        const liStyle = `
      margin:10px 0; padding:12px; border-radius:8px;
      ${isCorrect ? 'background:#d1e7dd; border:1px solid #badbcc;' : (userIndex==null ? 'background:#fff3cd; border:1px solid #ffecb5;' : 'background:#f8d7da; border:1px solid #f5c2c7;')}
    `;
        const userText = userIndex == null ? 'No answer' : getOptionTextByIndex(q, userIndex);
        const correctText = getOptionTextByIndex(q, correctIndex);

        html += `
    <li style="${liStyle}">
    <div style="font-weight:600; margin-bottom:6px;">
    ${isCorrect ? '✅' : (userIndex==null ? '⚠️' : '❌')} ${q.question}
    </div>
    <div>Your answer: <strong>${userText ?? '-'}</strong><div>
    </li>`;
    });

    html += `
<ul>
<button onclick="location.reload()" style="margin-top:12px; padding:10px 16px; border:none; border-radius:6px; background:#0d6efd; color:#fff; cursor:pointer;">Retake Quiz</button>`;

    quiz.innerHTML = html;
}

// ==== EVENTS ====
submitBtn.addEventListener("click", gradeCurrentAndAdvance);
nextBtn.addEventListener("click", () => {
    // skip: record no answer and go next
    userAnswers[currentQuiz] = null;
    nextQuestion();
});

// ==== INIT ====
loadQuiz();