
// ======================================
// 1. ELEMENTS
// ======================================

const pages = document.querySelectorAll(".page");
const navLinks = document.querySelectorAll(".nav-link[data-page]");
const pageTitle = document.getElementById("pageTitle");
const pageSubtitle = document.getElementById("pageSubtitle");

const sidebar = document.getElementById("sidebar");
const menuToggle = document.getElementById("menuToggle");

const toast = document.getElementById("toast");


// ======================================
// 2. PAGE NAVIGATION
// ======================================

const pageInfo = {
    dashboard: {
        title: "Dashboard",
        subtitle: "Welcome back! Here's your study overview."
    },

    lectures: {
        title: "My Lectures",
        subtitle: "Manage your study materials."
    },

    upload: {
        title: "Upload Lecture",
        subtitle: "Add new study materials."
    },

    summary: {
        title: "AI Summary",
        subtitle: "Generate smart study notes."
    },

    flashcards: {
        title: "Flashcards",
        subtitle: "Improve your memory."
    },

    quiz: {
        title: "AI Quiz",
        subtitle: "Test your knowledge."
    },

    progress: {
        title: "My Progress",
        subtitle: "Track your learning performance."
    },

    settings: {
        title: "Settings",
        subtitle: "Manage your account."
    }
};


function showPage(pageId) {

    const target = document.getElementById(pageId);

    if (!target || !pageInfo[pageId]) return;

    pages.forEach(page => {
        page.classList.remove("active");
    });

    navLinks.forEach(link => {
        link.classList.remove("active");
    });

    target.classList.add("active");

    const activeLink = document.querySelector(
        `.nav-link[data-page="${pageId}"]`
    );

    if (activeLink) {
        activeLink.classList.add("active");
    }

    pageTitle.textContent = pageInfo[pageId].title;
    pageSubtitle.textContent = pageInfo[pageId].subtitle;

    sidebar.classList.remove("open");

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}


// Sidebar navigation
navLinks.forEach(link => {

    link.addEventListener("click", () => {

        showPage(link.dataset.page);

    });

});


// Buttons that navigate between pages
document.querySelectorAll("[data-go]").forEach(button => {

    button.addEventListener("click", () => {

        showPage(button.dataset.go);

    });

});


// Mobile menu
menuToggle.addEventListener("click", () => {

    sidebar.classList.toggle("open");

});


// ======================================
// 3. TOAST NOTIFICATION
// ======================================

let toastTimer;

function showToast(message) {

    toast.textContent = message;

    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {

        toast.classList.remove("show");

    }, 3000);

}


// ======================================
// 4. LOCAL STORAGE
// ======================================

// This is temporary frontend storage.
// Later we will replace it with MySQL.

function loadLectures() {

    try {

        const data = JSON.parse(
            localStorage.getItem("ssh_lectures") || "[]"
        );

        return Array.isArray(data) ? data : [];

    } catch {

        return [];

    }

}


function saveLectures(lectures) {

    localStorage.setItem(
        "ssh_lectures",
        JSON.stringify(lectures)
    );

}


function loadResults() {

    try {

        const data = JSON.parse(
            localStorage.getItem("ssh_results") || "[]"
        );

        return Array.isArray(data) ? data : [];

    } catch {

        return [];

    }

}


function saveResults(results) {

    localStorage.setItem(
        "ssh_results",
        JSON.stringify(results)
    );

}


// ======================================
// 5. PDF UPLOAD
// ======================================

const uploadForm = document.getElementById("uploadForm");

const pdfInput = document.getElementById("pdfFile");

const dropZone = document.getElementById("dropZone");

const fileInfo = document.getElementById("fileInfo");

const lectureName = document.getElementById("lectureName");

const subjectName = document.getElementById("subjectName");

const videoLink = document.getElementById("videoLink");

let selectedFile = null;


// Check selected file
function validateFile(file) {

    if (!file) return false;

    const isPDF =
        file.type === "application/pdf" ||
        file.name.toLowerCase().endsWith(".pdf");

    if (!isPDF) {

        showToast("Please select a PDF file.");

        return false;

    }

    // Maximum file size: 10 MB
    if (file.size > 10 * 1024 * 1024) {

        showToast("File size must be less than 10 MB.");

        return false;

    }

    selectedFile = file;

    fileInfo.classList.remove("hidden");

    fileInfo.textContent =
        "Selected: " + file.name +
        " (" + (file.size / 1024 / 1024).toFixed(2) + " MB)";

    return true;

}


// File selection
pdfInput.addEventListener("change", () => {

    const file = pdfInput.files[0];

    if (file) {

        validateFile(file);

    }

});


// Drag and Drop
dropZone.addEventListener("dragover", event => {

    event.preventDefault();

    dropZone.classList.add("drag-over");

});


dropZone.addEventListener("dragleave", () => {

    dropZone.classList.remove("drag-over");

});


dropZone.addEventListener("drop", event => {

    event.preventDefault();

    dropZone.classList.remove("drag-over");

    const file = event.dataTransfer.files[0];

    if (file) {

        // Use the same validation for dragged files.
        if (validateFile(file)) {

            const transfer = new DataTransfer();

            transfer.items.add(file);

            pdfInput.files = transfer.files;

        }

    }

});


// ======================================
// 6. ADD LECTURE
// ======================================

uploadForm.addEventListener("submit", event => {

    event.preventDefault();

    const name = lectureName.value.trim();

    const subject = subjectName.value.trim();

    const link = videoLink.value.trim();

    if (!name || !subject) {

        showToast("Please complete lecture information.");

        return;

    }

    if (!selectedFile && !link) {

        showToast("Select a PDF or enter a video URL.");

        return;

    }

    // Basic YouTube URL validation
    if (link && !selectedFile) {

        let url;

        try {

            url = new URL(link);

        } catch {

            showToast("Please enter a valid video URL.");

            return;

        }

        const allowedHosts = [
            "youtube.com",
            "www.youtube.com",
            "m.youtube.com",
            "youtu.be",
            "www.youtube-nocookie.com"
        ];

        if (!allowedHosts.includes(url.hostname)) {

            showToast("Please enter a YouTube link.");

            return;

        }

    }

    const lectures = loadLectures();

    const newLecture = {

        id: Date.now(),

        name: name,

        subject: subject,

        type: selectedFile ? "PDF" : "Video",

        fileName: selectedFile ? selectedFile.name : "",

        videoLink: link,

        date: new Date().toLocaleDateString()

    };

    lectures.unshift(newLecture);

    try {

        saveLectures(lectures);

    } catch {

        showToast(
            "Storage is full. Please use a smaller test file."
        );

        return;

    }

    uploadForm.reset();

    selectedFile = null;

    fileInfo.textContent = "";

    fileInfo.classList.add("hidden");

    renderLectures();

    updateStatistics();

    updateSummaryOptions();

    showToast("Lecture added successfully!");

    showPage("lectures");

});


// ======================================
// 7. DISPLAY LECTURES
// ======================================

const recentLectures =
    document.getElementById("recentLectures");

const allLectures =
    document.getElementById("allLectures");


function createLectureElement(lecture) {

    const item = document.createElement("div");

    item.className = "lecture-item";

    const icon = document.createElement("div");

    icon.className = "lecture-icon";

    const iconElement = document.createElement("i");

    iconElement.className =
        lecture.type === "PDF"
            ? "fa-solid fa-file-pdf"
            : "fa-brands fa-youtube";

    icon.appendChild(iconElement);

    const info = document.createElement("div");

    info.className = "lecture-info";

    const title = document.createElement("h4");

    title.textContent = lecture.name;

    const subject = document.createElement("p");

    subject.textContent =
        lecture.subject + " • " + lecture.date;

    info.appendChild(title);

    info.appendChild(subject);

    const badge = document.createElement("span");

    badge.className = "lecture-badge";

    badge.textContent = lecture.type;

    const removeButton = document.createElement("button");

    removeButton.className = "lecture-delete";

    removeButton.title = "Delete lecture";

    removeButton.innerHTML =
        '<i class="fa-solid fa-trash"></i>';

    removeButton.addEventListener("click", () => {

        deleteLecture(lecture.id);

    });

    item.appendChild(icon);

    item.appendChild(info);

    item.appendChild(badge);

    item.appendChild(removeButton);

    return item;

}


function renderLectures() {

    const lectures = loadLectures();

    recentLectures.replaceChildren();

    allLectures.replaceChildren();

    if (lectures.length === 0) {

        recentLectures.innerHTML = `
            <div class="empty-state">
                <i class="fa-solid fa-folder-open"></i>
                <p>No lectures uploaded yet.</p>
                <button class="text-button" data-go="upload">
                    Upload your first lecture
                </button>
            </div>
        `;

        allLectures.innerHTML = `
            <div class="empty-state">
                <i class="fa-solid fa-book-open"></i>
                <h3>No lectures yet</h3>
                <p>Upload your first lecture to get started.</p>
            </div>
        `;

        allLectures.querySelector("[data-go]")
            ?.addEventListener("click", () => showPage("upload"));

        recentLectures.querySelector("[data-go]")
            ?.addEventListener("click", () => showPage("upload"));

        return;

    }

    lectures.slice(0, 5).forEach(lecture => {

        recentLectures.appendChild(
            createLectureElement(lecture)
        );

    });

    lectures.forEach(lecture => {

        allLectures.appendChild(
            createLectureElement(lecture)
        );

    });

}


// Delete lecture
function deleteLecture(id) {

    const lectures = loadLectures();

    const updated = lectures.filter(
        lecture => lecture.id !== id
    );

    saveLectures(updated);

    renderLectures();

    updateStatistics();

    updateSummaryOptions();

    showToast("Lecture deleted.");

}


// ======================================
// 8. DASHBOARD STATISTICS
// ======================================

function updateStatistics() {

    const lectures = loadLectures();

    const results = loadResults();

    document.getElementById("lectureCount").textContent =
        lectures.length;

    document.getElementById("materialCount").textContent =
        lectures.length;

    document.getElementById("totalQuizzes").textContent =
        results.length;

    const correct = results.reduce(
        (total, result) => total + result.correct,
        0
    );

    document.getElementById("totalCorrect").textContent =
        correct;

    const best = results.length
        ? Math.max(...results.map(result => result.percentage))
        : 0;

    document.getElementById("bestScore").textContent =
        best + "%";

    renderQuizHistory();

}


// ======================================
// 9. SUMMARY OPTIONS
// ======================================

const summaryLecture =
    document.getElementById("summaryLecture");


function updateSummaryOptions() {

    const lectures = loadLectures();

    summaryLecture.replaceChildren();

    const defaultOption = document.createElement("option");

    defaultOption.value = "";

    defaultOption.textContent = "Select a lecture";

    summaryLecture.appendChild(defaultOption);

    lectures.forEach(lecture => {

        const option = document.createElement("option");

        option.value = lecture.id;

        option.textContent = lecture.name;

        summaryLecture.appendChild(option);

    });

}


// ======================================
// 10. FRONTEND SUMMARY DEMO
// ======================================

const generateSummary =
    document.getElementById("generateSummary");

const summaryResult =
    document.getElementById("summaryResult");


generateSummary.addEventListener("click", () => {

    const selectedId = Number(summaryLecture.value);

    const lecture = loadLectures().find(
        item => item.id === selectedId
    );

    if (!lecture) {

        showToast("Please select a lecture first.");

        return;

    }

    // This is demo content, not AI-generated.
    // Gemini integration will come in Phase 4.

    summaryResult.innerHTML = "";

    const heading = document.createElement("h3");

    heading.textContent = lecture.name;

    const note = document.createElement("p");

    note.textContent =
        "This is a Front-End demonstration. " +
        "Your lecture has been selected successfully. " +
        "In the AI integration phase, Gemini will read the actual " +
        "lecture content and generate a real summary.";

    const subject = document.createElement("p");

    subject.textContent = "Subject: " + lecture.subject;

    summaryResult.appendChild(heading);

    summaryResult.appendChild(subject);

    summaryResult.appendChild(note);

    showToast("Demo summary displayed.");

});


// ======================================
// 11. FLASHCARDS
// ======================================

const flashcardsData = [

    {
        question: "What is HTML?",
        answer: "HTML stands for HyperText Markup Language. It structures web pages."
    },

    {
        question: "What is CSS?",
        answer: "CSS is used to style web pages, including colors, layouts and fonts."
    },

    {
        question: "What is JavaScript?",
        answer: "JavaScript adds interactivity and dynamic behavior to websites."
    },

    {
        question: "What is a Database?",
        answer: "A database stores and organizes information so it can be accessed and managed."
    }

];


let currentCard = 0;

let showingAnswer = false;


const flashcard = document.getElementById("flashcard");

const flashQuestion = document.getElementById("flashQuestion");

const flashCounter = document.getElementById("flashCounter");


function displayFlashcard() {

    const card = flashcardsData[currentCard];

    showingAnswer = false;

    flashQuestion.textContent = card.question;

    flashcard.querySelector(".card-label").textContent =
        "QUESTION";

    flashcard.querySelector(".flip-hint").textContent =
        "Click the card to reveal the answer";

    flashCounter.textContent =
        `Card ${currentCard + 1} / ${flashcardsData.length}`;

}


flashcard.addEventListener("click", () => {

    const card = flashcardsData[currentCard];

    showingAnswer = !showingAnswer;

    if (showingAnswer) {

        flashQuestion.textContent = card.answer;

        flashcard.querySelector(".card-label").textContent =
            "ANSWER";

        flashcard.querySelector(".flip-hint").textContent =
            "Click to see the question again";

    } else {

        displayFlashcard();

    }

});


document.getElementById("nextCard").addEventListener("click", () => {

    currentCard =
        (currentCard + 1) % flashcardsData.length;

    displayFlashcard();

});


document.getElementById("prevCard").addEventListener("click", () => {

    currentCard =
        (currentCard - 1 + flashcardsData.length) %
        flashcardsData.length;

    displayFlashcard();

});


// ======================================
// 12. QUIZ DATA
// ======================================

const quizQuestions = [

    {
        question: "What does HTML stand for?",

        options: [
            "HyperText Markup Language",
            "HighText Machine Language",
            "Hyper Transfer Main Language",
            "Home Tool Markup Language"
        ],

        correct: 0

    },

    {
        question: "Which language is used to style web pages?",

        options: [
            "Python",
            "CSS",
            "C++",
            "SQL"
        ],

        correct: 1

    },

    {
        question: "Which keyword declares a variable in modern JavaScript?",

        options: [
            "define",
            "variable",
            "let",
            "int"
        ],

        correct: 2

    },

    {
        question: "Which of the following is a database?",

        options: [
            "HTML",
            "CSS",
            "MySQL",
            "Photoshop"
        ],

        correct: 2

    },

    {
        question: "What does CSS stand for?",

        options: [
            "Computer Style Sheets",
            "Cascading Style Sheets",
            "Creative Styling System",
            "Colorful Style System"
        ],

        correct: 1

    }

];


let currentQuestion = 0;

let score = 0;

let answered = false;


const quizQuestion =
    document.getElementById("quizQuestion");

const quizOptions =
    document.getElementById("quizOptions");

const quizFeedback =
    document.getElementById("quizFeedback");

const nextQuestion =
    document.getElementById("nextQuestion");

const quizProgressBar =
    document.getElementById("quizProgressBar");


// ======================================
// 13. DISPLAY QUIZ
// ======================================

function displayQuestion() {

    const question = quizQuestions[currentQuestion];

    answered = false;

    quizFeedback.textContent = "";

    quizFeedback.className = "";

    nextQuestion.disabled = true;

    nextQuestion.innerHTML =
        'Next Question <i class="fa-solid fa-arrow-right"></i>';

    document.getElementById("questionNumber").textContent =
        `Question ${currentQuestion + 1} of ${quizQuestions.length}`;

    document.getElementById("quizScore").textContent =
        `Score: ${score}`;

    quizProgressBar.style.width =
        `${((currentQuestion + 1) / quizQuestions.length) * 100}%`;

    quizQuestion.textContent = question.question;

    quizOptions.replaceChildren();

    question.options.forEach((option, index) => {

        const button = document.createElement("button");

        button.className = "quiz-option";

        button.textContent = option;

        button.addEventListener("click", () => {

            selectAnswer(index);

        });

        quizOptions.appendChild(button);

    });

}


// ======================================
// 14. CHECK ANSWER
// ======================================

function selectAnswer(selectedIndex) {

    if (answered) return;

    answered = true;

    const question = quizQuestions[currentQuestion];

    const options = quizOptions.querySelectorAll(
        ".quiz-option"
    );

    options.forEach((button, index) => {

        button.disabled = true;

        if (index === question.correct) {

            button.classList.add("correct");

        }

        if (
            index === selectedIndex &&
            selectedIndex !== question.correct
        ) {

            button.classList.add("wrong");

        }

    });


    if (selectedIndex === question.correct) {

        score++;

        quizFeedback.textContent = "Correct answer! Excellent work.";

        quizFeedback.className = "correct-text";

    } else {

        quizFeedback.textContent =
            "Incorrect answer. Review the correct option above.";

        quizFeedback.className = "wrong-text";

    }

    document.getElementById("quizScore").textContent =
        `Score: ${score}`;

    nextQuestion.disabled = false;

}


// ======================================
// 15. NEXT QUESTION AND RESULTS
// ======================================

nextQuestion.addEventListener("click", () => {

    if (!answered) return;

    currentQuestion++;

    if (currentQuestion < quizQuestions.length) {

        displayQuestion();

    } else {

        finishQuiz();

    }

});


function finishQuiz() {

    const percentage = Math.round(
        (score / quizQuestions.length) * 100
    );

    const result = {

        id: Date.now(),

        correct: score,

        total: quizQuestions.length,

        percentage: percentage,

        date: new Date().toLocaleDateString()

    };

    const results = loadResults();

    results.unshift(result);

    saveResults(results);

    quizQuestion.textContent = "Quiz Completed! 🎉";

    quizOptions.replaceChildren();

    quizFeedback.className = "correct-text";

    quizFeedback.textContent =
        `You scored ${score} out of ${quizQuestions.length} (${percentage}%).`;

    document.getElementById("questionNumber").textContent =
        "Quiz Finished";

    document.getElementById("quizScore").textContent =
        `Final Score: ${percentage}%`;

    quizProgressBar.style.width = "100%";

    nextQuestion.disabled = false;

    nextQuestion.textContent = "Try Again";

    nextQuestion.onclick = restartQuiz;

    updateStatistics();

    showToast("Your quiz result has been saved!");

}


function restartQuiz() {

    currentQuestion = 0;

    score = 0;

    nextQuestion.onclick = null;

    nextQuestion.removeAttribute("disabled");

    displayQuestion();

}


// ======================================
// 16. QUIZ HISTORY
// ======================================

function renderQuizHistory() {

    const history =
        document.getElementById("quizHistory");

    const results = loadResults();

    history.replaceChildren();

    if (results.length === 0) {

        history.innerHTML = `
            <div class="empty-state">
                <i class="fa-solid fa-chart-column"></i>
                <p>No quiz results yet.</p>
            </div>
        `;

        return;

    }

    results.forEach(result => {

        const item = document.createElement("div");

        item.className = "history-item";

        const date = document.createElement("span");

        date.textContent = result.date;

        const scoreText = document.createElement("span");

        scoreText.className = "history-score";

        scoreText.textContent =
            `${result.correct}/${result.total} (${result.percentage}%)`;

        item.appendChild(date);

        item.appendChild(scoreText);

        history.appendChild(item);

    });

}


// ======================================
// 17. SETTINGS
// ======================================

document.getElementById("saveSettings")
    .addEventListener("click", () => {

        const name = document
            .getElementById("displayName")
            .value.trim();

        if (!name) {

            showToast("Please enter a display name.");

            return;

        }

        document.querySelector(".profile-info h4")
            .textContent = name;

        showToast("Settings updated successfully!");

    });


// ======================================
// 18. INITIALIZE APPLICATION
// ======================================

function initializeApp() {

    renderLectures();

    updateStatistics();

    updateSummaryOptions();

    displayFlashcard();

    displayQuestion();

    showPage("dashboard");

}


initializeApp();
