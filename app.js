
"use strict";

/* =========================================
   LOGIC GAMES - MAIN APPLICATION
   HTML: index.html
   CSS: style.css
========================================= */

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const STORAGE = {
    profile: "logic_profile",
    language: "logic_language",
    theme: "logic_theme",
    stats: "logic_stats",
    favorites: "logic_favorites",
    records: "logic_records"
};

const readStore = (key, fallback) => {
    try {
        const value = localStorage.getItem(key);
        return value ? JSON.parse(value) : fallback;
    } catch {
        return fallback;
    }
};

const writeStore = (key, value) => {
    localStorage.setItem(key, JSON.stringify(value));
};

const defaultStats = {
    played: 0,
    wins: 0,
    losses: 0,
    score: 0,
    time: 0,
    records: [],
    achievements: [],
    dailyStreak: 0,
    lastDaily: ""
};

let profile = readStore(STORAGE.profile, { name: "Player" });
let stats = readStore(STORAGE.stats, defaultStats);
let favorites = readStore(STORAGE.favorites, []);
let language = readStore(STORAGE.language, "uz");
let theme = readStore(STORAGE.theme, "dark");

let activeGame = null;
let gameState = {};
let gameTimer = null;
let seconds = 0;
let gameScore = 0;
let gameStarted = false;
let gameFinished = false;
let gamePaused = false;
let gameHintUsed = false;
let gameMoveCount = 0;
let gameDifficulty = "easy";
let gameHistory = [];
let gameEvents = [];

/* =========================================
   TRANSLATIONS
========================================= */

const translations = {
    uz: {
        home: "Bosh sahifa",
        games: "Barcha o'yinlar",
        categories: "Kategoriyalar",
        daily: "Kunlik topshiriq",
        leaderboard: "Reyting",
        progress: "Mening natijalarim",
        about: "Biz haqimizda",
        contact: "Aloqa",
        heroBadge: "MIYANI MASHQ QILDIRISH PLATFORMASI",
        heroDescription: "20 ta qiziqarli mantiqiy o'yinni kashf eting. Xotirangizni, fikrlashingizni va diqqatni rivojlantiring.",
        startPlaying: "O'ynashni boshlash",
        learnMore: "Batafsil",
        logicGames: "Mantiqiy o'yinlar",
        languages: "Tillar",
        challenges: "Topshiriqlar",
        explore: "KASHF ETING VA O'YNANG",
        allGamesTitle: "Barcha o'yinlarni kashf eting",
        gamesSubtitle: "Keyingi aqliy sinovingizni tanlang.",
        randomGame: "🎲 Tasodifiy o'yin",
        dailyTitle: "Bugungi topshiriq",
        dailyDescription: "Har kuni yangi topshiriq. Miyangizni faol tuting!",
        playNow: "Hozir o'ynash →",
        leaderboardTitle: "Eng yaxshi natijalar",
        leaderboardSubtitle: "Ushbu qurilmadagi natijalar.",
        player: "O'yinchi",
        game: "O'yin",
        score: "Ball",
        date: "Sana",
        progressTitle: "Mening natijalarim",
        progressSubtitle: "O'yinlardagi rivojlanishingizni kuzating.",
        gamesPlayed: "O'ynalgan o'yinlar",
        gamesWon: "G'alabalar",
        bestScore: "Eng yaxshi ball",
        totalTime: "Umumiy vaqt",
        achievements: "Yutuqlar",
        aboutTitle: "Yaxshiroq fikrlang. Aqlliroq o'ynang.",
        aboutDescription: "LOGIC GAMES — xotira, fikrlash va diqqatni rivojlantirish uchun interaktiv platforma.",
        contactTitle: "Biz bilan bog'laning",
        contactDescription: "Taklifingiz bormi? Xabar yuboring.",
        sendMessage: "Xabar yuborish →",
        search: "O'yinlarni qidirish...",
        noGames: "O'yin topilmadi.",
        play: "O'ynash →",
        close: "Yopish",
        restart: "↻ Qayta boshlash",
        hint: "💡 Yordam",
        homeBtn: "← Bosh sahifa",
        won: "Tabriklaymiz! Siz yutdingiz! 🎉",
        lost: "O'yin tugadi. Yana urinib ko'ring!",
        paused: "O'yin to'xtatildi",
        resumed: "O'yin davom etmoqda",
        saved: "Saqlandi!",
        profileSaved: "Profil saqlandi!",
        messageSent: "Xabar tayyorlandi!",
        easy: "Oson",
        medium: "O'rta",
        hard: "Qiyin",
        expert: "Ekspert",
        all: "Barchasi",
        favorites: "♡ Sevimlilar",
        dailyDone: "Bugungi topshiriq bajarilgan!",
        seconds: "soniya",
        moves: "Yurishlar",
        attempts: "Urinishlar",
        playerName: "Ismingizni kiriting",
        enterNumber: "Raqamni kiriting",
        correct: "To'g'ri!",
        incorrect: "Noto'g'ri!",
        select: "Tanlang",
        selectDifficulty: "Qiyinlikni tanlang",
        best: "Rekord",
        time: "Vaqt",
        firstWin: "Birinchi g'alaba",
        firstWinDesc: "Birinchi o'yiningizda g'alaba qozoning.",
        puzzleMaster: "Puzzle Master",
        puzzleMasterDesc: "10 ta o'yinda g'alaba qozoning.",
        brainExpert: "Brain Expert",
        brainExpertDesc: "25 ta o'yinda g'alaba qozoning.",
        speedSolver: "Speed Solver",
        speedSolverDesc: "60 soniyadan kam vaqtda yuting.",
        dailyPlayer: "Daily Player",
        dailyPlayerDesc: "7 kun ketma-ket o'ynang.",
        perfectGame: "Perfect Game",
        perfectGameDesc: "Yordam va xatolarsiz g'alaba qozoning.",
        number: "Raqamli o'yinlar",
        memory: "Xotira o'yinlari",
        strategy: "Strategiya",
        puzzle: "Puzzle o'yinlar",
        word: "So'z o'yinlari",
        board: "Stol o'yinlari",
        spatial: "Fazoviy fikrlash",
        brain: "Miya mashqi",
        start: "Boshlash",
        submit: "Tekshirish",
        undo: "Orqaga",
        newGame: "Yangi o'yin",
        next: "Keyingi",
        restartGame: "Qayta boshlash",
        selectCell: "Katakni tanlang",
        gameOver: "O'yin tugadi",
        yourTurn: "Sizning navbatingiz",
        computerTurn: "Kompyuter yurmoqda",
        playerOne: "1-o'yinchi",
        playerTwo: "2-o'yinchi",
        noResults: "Hali natijalar yo'q. O'ynashni boshlang!",
        solved: "Masala yechildi!",
        dailyChallenge: "Kunlik topshiriq",
        target: "Maqsad",
        scoreLabel: "Ball",
        lives: "Jonlar"
    },
    ru: {
        home: "Главная",
        games: "Все игры",
        categories: "Категории",
        daily: "Задание дня",
        leaderboard: "Рейтинг",
        progress: "Мой прогресс",
        about: "О нас",
        contact: "Контакты",
        heroBadge: "ПЛАТФОРМА ДЛЯ ТРЕНИРОВКИ МОЗГА",
        heroDescription: "Откройте 20 увлекательных логических игр. Развивайте память, мышление и внимание.",
        startPlaying: "Начать играть",
        learnMore: "Подробнее",
        logicGames: "Логические игры",
        languages: "Языка",
        challenges: "Задания",
        explore: "ИССЛЕДУЙТЕ И ИГРАЙТЕ",
        allGamesTitle: "Все игры",
        gamesSubtitle: "Выберите своё следующее испытание.",
        randomGame: "🎲 Случайная игра",
        dailyTitle: "Ежедневное задание",
        dailyDescription: "Новое задание каждый день!",
        playNow: "Играть сейчас →",
        leaderboardTitle: "Таблица лидеров",
        leaderboardSubtitle: "Локальные результаты на этом устройстве.",
        player: "Игрок",
        game: "Игра",
        score: "Очки",
        date: "Дата",
        progressTitle: "Мой прогресс",
        progressSubtitle: "Следите за своими достижениями.",
        gamesPlayed: "Сыграно игр",
        gamesWon: "Победы",
        bestScore: "Лучший результат",
        totalTime: "Общее время",
        achievements: "Достижения",
        aboutTitle: "Думай лучше. Играй умнее.",
        aboutDescription: "LOGIC GAMES — интерактивная платформа для развития памяти и мышления.",
        contactTitle: "Свяжитесь с нами",
        contactDescription: "Есть предложение? Отправьте сообщение.",
        sendMessage: "Отправить →",
        search: "Поиск игр...",
        noGames: "Игры не найдены.",
        play: "Играть →",
        close: "Закрыть",
        restart: "↻ Заново",
        hint: "💡 Подсказка",
        homeBtn: "← Главная",
        won: "Поздравляем! Вы выиграли! 🎉",
        lost: "Игра окончена. Попробуйте ещё раз!",
        paused: "Игра приостановлена",
        resumed: "Игра продолжается",
        saved: "Сохранено!",
        profileSaved: "Профиль сохранён!",
        messageSent: "Сообщение подготовлено!",
        easy: "Легко",
        medium: "Средне",
        hard: "Сложно",
        expert: "Эксперт",
        all: "Все",
        favorites: "♡ Избранное",
        dailyDone: "Задание дня выполнено!",
        seconds: "секунд",
        moves: "Ходы",
        attempts: "Попытки",
        playerName: "Введите имя",
        enterNumber: "Введите число",
        correct: "Правильно!",
        incorrect: "Неправильно!",
        select: "Выберите",
        selectDifficulty: "Выберите сложность",
        best: "Рекорд",
        time: "Время",
        firstWin: "Первая победа",
        firstWinDesc: "Выиграйте первую игру.",
        puzzleMaster: "Мастер головоломок",
        puzzleMasterDesc: "Выиграйте 10 игр.",
        brainExpert: "Эксперт мозга",
        brainExpertDesc: "Выиграйте 25 игр.",
        speedSolver: "Быстрое решение",
        speedSolverDesc: "Победите менее чем за 60 секунд.",
        dailyPlayer: "Ежедневный игрок",
        dailyPlayerDesc: "Играйте 7 дней подряд.",
        perfectGame: "Идеальная игра",
        perfectGameDesc: "Победите без подсказок и ошибок.",
        number: "Числовые игры",
        memory: "Игры на память",
        strategy: "Стратегия",
        puzzle: "Головоломки",
        word: "Игры со словами",
        board: "Настольные игры",
        spatial: "Пространственное мышление",
        brain: "Тренировка мозга",
        start: "Начать",
        submit: "Проверить",
        undo: "Назад",
        newGame: "Новая игра",
        next: "Далее",
        restartGame: "Заново",
        selectCell: "Выберите клетку",
        gameOver: "Игра окончена",
        yourTurn: "Ваш ход",
        computerTurn: "Ход компьютера",
        playerOne: "Игрок 1",
        playerTwo: "Игрок 2",
        noResults: "Пока нет результатов. Начните играть!",
        solved: "Задача решена!",
        dailyChallenge: "Задание дня",
        target: "Цель",
        scoreLabel: "Очки",
        lives: "Жизни"
    },
    en: {
        home: "Home",
        games: "All Games",
        categories: "Categories",
        daily: "Daily Challenge",
        leaderboard: "Leaderboard",
        progress: "My Progress",
        about: "About",
        contact: "Contact",
        heroBadge: "THE ULTIMATE BRAIN TRAINING PLATFORM",
        heroDescription: "Discover 20 exciting logic games. Improve your memory, sharpen your thinking and become a puzzle master.",
        startPlaying: "Start Playing",
        learnMore: "Learn More",
        logicGames: "Logic Games",
        languages: "Languages",
        challenges: "Challenges",
        explore: "EXPLORE AND PLAY",
        allGamesTitle: "Discover All Games",
        gamesSubtitle: "Choose your next brain challenge.",
        randomGame: "🎲 Random Game",
        dailyTitle: "Your Daily Challenge",
        dailyDescription: "A new challenge every day. Keep your brain active!",
        playNow: "Play Now →",
        leaderboardTitle: "Leaderboard",
        leaderboardSubtitle: "Your local results.",
        player: "Player",
        game: "Game",
        score: "Score",
        date: "Date",
        progressTitle: "My Progress",
        progressSubtitle: "Track your brain training journey.",
        gamesPlayed: "Games Played",
        gamesWon: "Games Won",
        bestScore: "Best Score",
        totalTime: "Total Play Time",
        achievements: "Achievements",
        aboutTitle: "Think Better. Play Smarter.",
        aboutDescription: "LOGIC GAMES is an interactive brain training platform.",
        contactTitle: "Contact Us",
        contactDescription: "Have a suggestion? Send us a message.",
        sendMessage: "Send Message →",
        search: "Search games...",
        noGames: "No games found.",
        play: "Play →",
        close: "Close",
        restart: "↻ Restart",
        hint: "💡 Hint",
        homeBtn: "← Home",
        won: "Congratulations! You won! 🎉",
        lost: "Game over. Try again!",
        paused: "Game paused",
        resumed: "Game resumed",
        saved: "Saved!",
        profileSaved: "Profile saved!",
        messageSent: "Message prepared!",
        easy: "Easy",
        medium: "Medium",
        hard: "Hard",
        expert: "Expert",
        all: "All",
        favorites: "♡ Favorites",
        dailyDone: "Today's challenge completed!",
        seconds: "seconds",
        moves: "Moves",
        attempts: "Attempts",
        playerName: "Enter your name",
        enterNumber: "Enter a number",
        correct: "Correct!",
        incorrect: "Incorrect!",
        select: "Select",
        selectDifficulty: "Select difficulty",
        best: "Best",
        time: "Time",
        firstWin: "First Win",
        firstWinDesc: "Win your first game.",
        puzzleMaster: "Puzzle Master",
        puzzleMasterDesc: "Win 10 games.",
        brainExpert: "Brain Expert",
        brainExpertDesc: "Win 25 games.",
        speedSolver: "Speed Solver",
        speedSolverDesc: "Win in less than 60 seconds.",
        dailyPlayer: "Daily Player",
        dailyPlayerDesc: "Play for 7 consecutive days.",
        perfectGame: "Perfect Game",
        perfectGameDesc: "Win without hints or mistakes.",
        number: "Number Games",
        memory: "Memory Games",
        strategy: "Strategy Games",
        puzzle: "Puzzle Games",
        word: "Word Games",
        board: "Board Games",
        spatial: "Spatial Thinking",
        brain: "Brain Training",
        start: "Start",
        submit: "Check",
        undo: "Undo",
        newGame: "New Game",
        next: "Next",
        restartGame: "Restart",
        selectCell: "Select a cell",
        gameOver: "Game over",
        yourTurn: "Your turn",
        computerTurn: "Computer's turn",
        playerOne: "Player 1",
        playerTwo: "Player 2",
        noResults: "No results yet. Start playing!",
        solved: "Puzzle solved!",
        dailyChallenge: "Daily Challenge",
        target: "Target",
        scoreLabel: "Score",
        lives: "Lives"
    }
};

function t(key) {
    return translations[language]?.[key] || translations.en[key] || key;
}

/* =========================================
   GAME CATALOG
========================================= */

const games = [
    {id:"sudoku",name:"Sudoku",icon:"🔢",category:"number",difficulty:"medium",description:"Fill the 9×9 grid using numbers 1–9.",descriptionUz:"9×9 katakni 1–9 raqamlari bilan to'ldiring.",descriptionRu:"Заполните сетку 9×9 числами от 1 до 9."},
    {id:"minesweeper",name:"Minesweeper",icon:"💣",category:"puzzle",difficulty:"medium",description:"Find hidden mines without triggering them.",descriptionUz:"Yashirin bombalarni toping.",descriptionRu:"Найдите скрытые мины."},
    {id:"2048",name:"2048",icon:"🔢",category:"number",difficulty:"easy",description:"Combine matching tiles to reach 2048.",descriptionUz:"Bir xil raqamlarni qo'shib 2048 ga yeting.",descriptionRu:"Объединяйте плитки, чтобы получить 2048."},
    {id:"nonogram",name:"Nonogram",icon:"⬛",category:"puzzle",difficulty:"medium",description:"Use number clues to reveal a hidden picture.",descriptionUz:"Raqamlar orqali yashirin rasmni toping.",descriptionRu:"Откройте картинку по числовым подсказкам."},
    {id:"memory",name:"Memory Cards",icon:"🔲",category:"memory",difficulty:"easy",description:"Find all matching pairs of cards.",descriptionUz:"Bir xil kartalarni toping.",descriptionRu:"Найдите одинаковые пары карт."},
    {id:"sliding",name:"Sliding Puzzle",icon:"🔲",category:"puzzle",difficulty:"medium",description:"Arrange numbered tiles in the correct order.",descriptionUz:"Raqamlarni to'g'ri tartibga keltiring.",descriptionRu:"Расставьте числа по порядку."},
    {id:"tictactoe",name:"Tic Tac Toe",icon:"❌",category:"board",difficulty:"easy",description:"Get three marks in a row.",descriptionUz:"Uchta belgini bir qatorga joylashtiring.",descriptionRu:"Поставьте три символа в ряд."},
    {id:"lights",name:"Lights Out",icon:"💡",category:"brain",difficulty:"medium",description:"Turn off every light in the grid.",descriptionUz:"Barcha chiroqlarni o'chiring.",descriptionRu:"Выключите все лампы."},
    {id:"hanoi",name:"Tower of Hanoi",icon:"🗼",category:"strategy",difficulty:"medium",description:"Move all disks while following the rules.",descriptionUz:"Barcha disklarni qoidalarga rioya qilib ko'chiring.",descriptionRu:"Переместите диски по правилам."},
    {id:"mastermind",name:"Mastermind",icon:"🎨",category:"strategy",difficulty:"hard",description:"Crack the secret color combination.",descriptionUz:"Yashirin ranglar ketma-ketligini toping.",descriptionRu:"Угадайте секретную комбинацию цветов."},
    {id:"chess",name:"Chess Puzzle",icon:"♟️",category:"board",difficulty:"hard",description:"Solve a simple chess challenge.",descriptionUz:"Shaxmat topshirig'ini yeching.",descriptionRu:"Решите шахматную задачу."},
    {id:"connect",name:"Connect Four",icon:"🔴",category:"board",difficulty:"easy",description:"Connect four pieces in a row.",descriptionUz:"To'rtta donani ketma-ket joylashtiring.",descriptionRu:"Соедините четыре фишки в ряд."},
    {id:"wordsearch",name:"Word Search",icon:"🔤",category:"word",difficulty:"medium",description:"Find hidden words in the letter grid.",descriptionUz:"Harflar ichidan yashirin so'zlarni toping.",descriptionRu:"Найдите спрятанные слова среди букв."},
    {id:"math24",name:"Math 24",icon:"➗",category:"number",difficulty:"hard",description:"Use four numbers to make 24.",descriptionUz:"To'rtta raqam yordamida 24 hosil qiling.",descriptionRu:"Получите 24 с помощью четырёх чисел."},
    {id:"sequence",name:"Color Sequence",icon:"🌈",category:"memory",difficulty:"medium",description:"Remember and repeat the color sequence.",descriptionUz:"Ranglar ketma-ketligini takrorlang.",descriptionRu:"Повторите последовательность цветов."},
    {id:"difference",name:"Find the Difference",icon:"🔍",category:"brain",difficulty:"easy",description:"Find all differences between two patterns.",descriptionUz:"Ikkita rasm orasidagi farqlarni toping.",descriptionRu:"Найдите все отличия между двумя рисунками."},
    {id:"flood",name:"Flood Fill",icon:"🎨",category:"spatial",difficulty:"medium",description:"Fill the board using the fewest moves.",descriptionUz:"Eng kam yurishda maydonni bitta rangga aylantiring.",descriptionRu:"Заполните поле одним цветом за минимум ходов."},
    {id:"sokoban",name:"Sokoban",icon:"📦",category:"strategy",difficulty:"hard",description:"Push boxes onto all target positions.",descriptionUz:"Qutilarni belgilangan joylarga suring.",descriptionRu:"Передвиньте ящики на все цели."},
    {id:"nim",name:"Nim Game",icon:"🎮",category:"strategy",difficulty:"medium",description:"Take the last stone to win against the computer.",descriptionUz:"Oxirgi toshni olish orqali g'alaba qozoning.",descriptionRu:"Возьмите последний камень, чтобы победить."},
    {id:"tangram",name:"Tangram",icon:"📐",category:"spatial",difficulty:"hard",description:"Arrange geometric pieces into a target shape.",descriptionUz:"Geometrik shakllarni joylashtiring.",descriptionRu:"Сложите геометрические фигуры в образец."}
];

function gameDescription(game) {
    if (language === "uz") return game.descriptionUz;
    if (language === "ru") return game.descriptionRu;
    return game.description;
}

function gameName(id) {
    return games.find(g => g.id === id)?.name || id;
}

/* =========================================
   INITIALIZATION
========================================= */

document.addEventListener("DOMContentLoaded", () => {
    $("#currentYear").textContent = new Date().getFullYear();

    applyTheme();
    $("#languageSelect").value = language;
    $("#languageSelect").addEventListener("change", e => {
        language = e.target.value;
        writeStore(STORAGE.language, language);
        applyTranslations();
        renderGames();
        renderProgress();
        renderLeaderboard();
        renderDaily();
        if (activeGame) openGame(activeGame.id, false);
    });

    $("#themeToggle").addEventListener("click", toggleTheme);
    $("#mobileMenuBtn").addEventListener("click", toggleMenu);

    $("#gameSearch").addEventListener("input", renderGames);
    $("#difficultyFilter").addEventListener("change", renderGames);

    $("#favoritesFilter").addEventListener("click", () => {
        showingFavorites = !showingFavorites;
        $("#favoritesFilter").classList.toggle("active", showingFavorites);
        renderGames();
    });

    $$(".category-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            $$(".category-btn").forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            selectedCategory = btn.dataset.category;
            renderGames();
        });
    });

    $("#randomGameBtn").addEventListener("click", () => {
        const available = games.filter(g => !showingFavorites || favorites.includes(g.id));
        if (available.length) openGame(available[Math.floor(Math.random() * available.length)].id);
        else showToast(t("noGames"));
    });

    $("#dailyPlayBtn").addEventListener("click", () => openGame(dailyGameId()));
    $("#closeGameBtn").addEventListener("click", closeGame);
    $("#homeGameBtn").addEventListener("click", closeGame);
    $("#restartGameBtn").addEventListener("click", () => {
        if (activeGame) openGame(activeGame.id);
    });

    $("#hintGameBtn").addEventListener("click", useHint);
    $("#gameDifficulty").addEventListener("change", e => {
        gameDifficulty = e.target.value;
        if (activeGame) openGame(activeGame.id);
    });

    $("#profileBtn").addEventListener("click", openProfile);
    $("#closeProfileBtn").addEventListener("click", closeProfile);
    $("#saveProfileBtn").addEventListener("click", saveProfile);

    $("#contactForm").addEventListener("submit", handleContact);

    document.addEventListener("keydown", handleKeyboard);
    document.addEventListener("visibilitychange", () => {
        if (document.hidden && gameStarted && !gameFinished) pauseTimer();
        else if (!document.hidden && gameStarted && !gameFinished) resumeTimer();
    });

    applyTranslations();
    renderGames();
    renderProgress();
    renderLeaderboard();
    renderDaily();
    setupReveal();
});

let selectedCategory = "all";
let showingFavorites = false;

/* =========================================
   LANGUAGE
========================================= */

function applyTranslations() {
    document.documentElement.lang = language;

    $$("[data-i18n]").forEach(element => {
        const key = element.dataset.i18n;
        if (translations[language][key]) element.textContent = translations[language][key];
    });

    $("#gameSearch").placeholder = t("search");
    $("#playerName").placeholder = t("playerName");

    const difficultyOptions = $("#difficultyFilter").options;
    difficultyOptions[0].textContent = t("all");
    difficultyOptions[1].textContent = t("easy");
    difficultyOptions[2].textContent = t("medium");
    difficultyOptions[3].textContent = t("hard");

    $$(".category-btn").forEach(btn => {
        const category = btn.dataset.category;
        if (category === "all") btn.textContent = t("allGames");
        else btn.textContent = btn.textContent.replace(
            /[^A-Za-zÀ-ÿА-Яа-яЁёЎўҚқҒғҲҳ0-9 ]/g, ""
        ) || t(category);
    });

    $("#hintGameBtn").textContent = t("hint");
    $("#restartGameBtn").textContent = t("restart");
    $("#homeGameBtn").textContent = t("homeBtn");
    $("#sendMessage").textContent = t("sendMessage");

    renderGames();
}

/* =========================================
   THEME
========================================= */

function applyTheme() {
    document.body.classList.toggle("light-theme", theme === "light");
    $("#themeToggle").textContent = theme === "light" ? "🌙" : "☀️";
}

function toggleTheme() {
    theme = theme === "dark" ? "light" : "dark";
    writeStore(STORAGE.theme, theme);
    applyTheme();
}

/* =========================================
   NAVIGATION
========================================= */

function toggleMenu() {
    $("#navLinks").classList.toggle("open");
}

$$(".nav-links a").forEach(link => {
    link.addEventListener("click", () => {
        $("#navLinks").classList.remove("open");
    });
});

/* =========================================
   GAME CATALOG RENDER
========================================= */

function renderGames() {
    const query = $("#gameSearch").value.trim().toLowerCase();
    const difficulty = $("#difficultyFilter").value;

    const filtered = games.filter(game => {
        const matchQuery =
            game.name.toLowerCase().includes(query) ||
            gameDescription(game).toLowerCase().includes(query);

        const matchCategory = selectedCategory === "all" ||
            game.category === selectedCategory;

        const matchDifficulty = difficulty === "all" ||
            game.difficulty === difficulty;

        const matchFavorite = !showingFavorites ||
            favorites.includes(game.id);

        return matchQuery && matchCategory && matchDifficulty && matchFavorite;
    });

    $("#gamesGrid").innerHTML = filtered.length ? filtered.map(game => `
        <article class="game-card" data-game="${game.id}">
            <div class="game-card-top">
                <div class="game-icon">${game.icon}</div>
                <button class="favorite-btn ${favorites.includes(game.id) ? "active" : ""}"
                    data-favorite="${game.id}" aria-label="Favorite">♥</button>
            </div>
            <h3>${escapeHTML(game.name)}</h3>
            <p>${escapeHTML(gameDescription(game))}</p>
            <div class="game-card-bottom">
                <span class="difficulty-tag">${t(game.difficulty)}</span>
                <span class="play-label">${t("play")}</span>
            </div>
        </article>
    `).join("") : `<div class="empty-games">${t("noGames")}</div>`;

    $$(".game-card").forEach(card => {
        card.addEventListener("click", e => {
            if (e.target.closest("[data-favorite]")) return;
            openGame(card.dataset.game);
        });
    });

    $$("[data-favorite]").forEach(button => {
        button.addEventListener("click", e => {
            e.stopPropagation();
            toggleFavorite(button.dataset.favorite);
        });
    });
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&":"&amp;",
        "<":"&lt;",
        ">":"&gt;",
        '"':"&quot;",
        "'":"&#39;"
    })[char]);
}

function toggleFavorite(id) {
    if (favorites.includes(id)) {
        favorites = favorites.filter(x => x !== id);
    } else {
        favorites.push(id);
    }

    writeStore(STORAGE.favorites, favorites);
    renderGames();
}

/* =========================================
   PROFILE
========================================= */

function openProfile() {
    $("#playerName").value = profile.name || "";
    $("#profileModal").classList.add("show");
}

function closeProfile() {
    $("#profileModal").classList.remove("show");
}

function saveProfile() {
    const name = $("#playerName").value.trim();
    if (!name) {
        showToast(t("playerName"));
        return;
    }

    profile.name = name;
    writeStore(STORAGE.profile, profile);
    closeProfile();
    showToast(t("profileSaved"));
    renderLeaderboard();
}

function handleContact(e) {
    e.preventDefault();

    const name = $("#contactName").value.trim();
    const email = $("#contactEmail").value.trim();
    const message = $("#contactMessage").value.trim();

    if (!name || !email || !message) return;

    const subject = encodeURIComponent("LOGIC GAMES Feedback");
    const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);

    showToast(t("messageSent"));
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
    e.target.reset();
}

/* =========================================
   DAILY CHALLENGE
========================================= */

function dateKey() {
    const d = new Date();
    return `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`;
}

function dailyGameId() {
    const day = Math.floor(new Date().setHours(0,0,0,0) / 86400000);
    return games[day % games.length].id;
}

function renderDaily() {
    $("#dailyGameName").textContent = gameName(dailyGameId());
    $("#dailyDate").textContent = new Date().toLocaleDateString(language === "uz" ? "uz-UZ" : language === "ru" ? "ru-RU" : "en-US");
}

/* =========================================
   GAME ENGINE
========================================= */

function openGame(id, reset = true) {
    const game = games.find(g => g.id === id);
    if (!game) return;

    if (activeGame && gameStarted && !gameFinished) {
        saveElapsedTime();
    }

    activeGame = game;

    if (reset) {
        clearInterval(gameTimer);
        seconds = 0;
        gameScore = 0;
        gameStarted = false;
        gameFinished = false;
        gamePaused = false;
        gameHintUsed = false;
        gameMoveCount = 0;
        gameHistory = [];
        gameEvents = [];
        gameState = {};
    }

    $("#activeGameTitle").textContent = game.name;
    $("#gameInstructions").textContent = gameDescription(game);
    $("#gameTimer").textContent = formatTime(seconds);
    $("#gameScore").textContent = gameScore;
    $("#gameMessage").textContent = "";
    $("#gameDifficulty").value = gameDifficulty;
    $("#gameModal").classList.add("show");

    renderCurrentGame();

    if (!reset && gameStarted && !gameFinished) startTimer();
}

function closeGame() {
    if (activeGame && gameStarted && !gameFinished) saveElapsedTime();
    clearInterval(gameTimer);
    $("#gameModal").classList.remove("show");
    activeGame = null;
}

function startTimer() {
    if (gameTimer || gameFinished || gamePaused) return;
    gameStarted = true;

    gameTimer = setInterval(() => {
        seconds++;
        $("#gameTimer").textContent = formatTime(seconds);
        stats.time++;
        writeStore(STORAGE.stats, stats);
    }, 1000);
}

function pauseTimer() {
    if (!gameTimer) return;
    clearInterval(gameTimer);
    gameTimer = null;
}

function resumeTimer() {
    if (gameStarted && !gameFinished && !gamePaused) startTimer();
}

function saveElapsedTime() {
    pauseTimer();
}

function formatTime(value) {
    const min = Math.floor(value / 60);
    const sec = value % 60;
    return `${String(min).padStart(2,"0")}:${String(sec).padStart(2,"0")}`;
}

function updateScore(value) {
    gameScore = value;
    $("#gameScore").textContent = value;
}

function addMove() {
    gameMoveCount++;
}

function renderCurrentGame() {
    if (!activeGame) return;

    const renderers = {
        sudoku: renderSudoku,
        minesweeper: renderMinesweeper,
        "2048": render2048,
        nonogram: renderNonogram,
        memory: renderMemory,
        sliding: renderSliding,
        tictactoe: renderTicTacToe,
        lights: renderLights,
        hanoi: renderHanoi,
        mastermind: renderMastermind,
        chess: renderChess,
        connect: renderConnect,
        wordsearch: renderWordSearch,
        math24: renderMath24,
        sequence: renderSequence,
        difference: renderDifference,
        flood: renderFlood,
        sokoban: renderSokoban,
        nim: renderNim,
        tangram: renderTangram
    };

    (renderers[activeGame.id] || renderFallback)();
}

function board(html) {
    $("#gameBoard").innerHTML = html;
}

function message(text) {
    $("#gameMessage").textContent = text;
}

function winGame() {
    if (gameFinished) return;
    gameFinished = true;
    pauseTimer();

    stats.wins++;
    stats.score += Math.max(10, gameScore || 10);
    stats.records.push({
        game: activeGame.name,
        score: gameScore || Math.max(10, 100 - gameMoveCount),
        time: seconds,
        date: new Date().toLocaleDateString(),
        player: profile.name
    });

    stats.records.sort((a,b) => b.score - a.score);
    stats.records = stats.records.slice(0,50);

    updateAchievements();
    writeStore(STORAGE.stats, stats);
    renderProgress();
    renderLeaderboard();

    message(t("won"));
    showToast(t("won"));
}

function loseGame() {
    if (gameFinished) return;
    gameFinished = true;
    pauseTimer();
    stats.losses++;
    writeStore(STORAGE.stats, stats);
    renderProgress();
    message(t("lost"));
}

function markPlayed() {
    if (gameStarted) return;
    stats.played++;
    writeStore(STORAGE.stats, stats);
    renderProgress();
    startTimer();
}

function useHint() {
    if (!activeGame || gameFinished) return;
    gameHintUsed = true;

    const hints = {
        sudoku: "Har bir qator, ustun va 3×3 blokda 1–9 raqamlar takrorlanmasligi kerak.",
        minesweeper: "Raqamlar atrofdagi bombalar sonini ko'rsatadi.",
        "2048": "Bir xil raqamlarni bir tomonga birlashtiring.",
        nonogram: "Raqamlar ketma-ket bo'yaladigan kataklar uzunligini bildiradi.",
        memory: "Kartalar joylashuvini eslab qoling.",
        sliding: "Bo'sh katakka qo'shni raqamni siljiting.",
        tictactoe: "Ikki g'alaba yo'lini bir vaqtda yarating.",
        lights: "Burchaklardan boshlab o'ylab bosing.",
        hanoi: "Har safar faqat eng kichik diskni ko'chirish mumkin.",
        mastermind: "Rang va joylashuv bo'yicha maslahatlarni kuzating.",
        chess: "Raqib shohiga hujum qiladigan yurishni qidiring.",
        connect: "Markaziy ustunlar ko'proq imkoniyat beradi.",
        wordsearch: "So'zlar gorizontal, vertikal yoki diagonal bo'lishi mumkin.",
        math24: "Amallar tartibini qavslar bilan boshqaring.",
        sequence: "Ranglar ketma-ketligini diqqat bilan eslab qoling.",
        difference: "Har bir katakning shakli va rangini solishtiring.",
        flood: "Ko'p chegaraga tegib turgan rangni tanlang.",
        sokoban: "Qutilarni burchakka tiqib qo'ymang.",
        nim: "Raqibga qulay bo'lmagan toshlar sonini qoldiring.",
        tangram: "Avval katta uchburchaklarni joylashtiring."
    };

    message(hints[activeGame.id] || "Diqqat bilan o'ylang!");
}

function handleKeyboard(e) {
    if (!activeGame || !$("#gameModal").classList.contains("show")) return;

    if (e.key === "Escape") {
        closeGame();
        return;
    }

    if (activeGame.id === "2048") {
        const keys = {
            ArrowLeft:"left",
            ArrowRight:"right",
            ArrowUp:"up",
            ArrowDown:"down"
        };
        if (keys[e.key]) {
            e.preventDefault();
            move2048(keys[e.key]);
        }
    }

    if (activeGame.id === "sliding") {
        const keys = {
            ArrowLeft:"left",
            ArrowRight:"right",
            ArrowUp:"up",
            ArrowDown:"down"
        };
        if (keys[e.key]) moveSliding(keys[e.key]);
    }

    if (activeGame.id === "sokoban") {
        const keys = {
            ArrowLeft:"left",
            ArrowRight:"right",
            ArrowUp:"up",
            ArrowDown:"down"
        };
        if (keys[e.key]) moveSokoban(keys[e.key]);
    }
}

function showToast(text) {
    const toast = $("#toast");
    toast.textContent = text;
    toast.classList.add("show");
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => toast.classList.remove("show"), 2600);
}

/* =========================================
   1. SUDOKU
========================================= */

const sudokuSolution = [
    [5,3,4,6,7,8,9,1,2],
    [6,7,2,1,9,5,3,4,8],
    [1,9,8,3,4,2,5,6,7],
    [8,5,9,7,6,1,4,2,3],
    [4,2,6,8,5,3,7,9,1],
    [7,1,3,9,2,4,8,5,6],
    [9,6,1,5,3,7,2,8,4],
    [2,8,7,4,1,9,6,3,5],
    [3,4,5,2,8,6,1,7,9]
];

function renderSudoku() {
    if (!gameState.grid) {
        const removals = gameDifficulty === "easy" ? 35 :
            gameDifficulty === "hard" ? 58 :
            gameDifficulty === "expert" ? 64 : 48;

        const puzzle = sudokuSolution.map(row => [...row]);
        let count = 0;

        while (count < removals) {
            const r = Math.floor(Math.random()*9);
            const c = Math.floor(Math.random()*9);
            if (puzzle[r][c] !== 0) {
                puzzle[r][c] = 0;
                count++;
            }
        }

        gameState.grid = puzzle;
        gameState.original = puzzle.map(row => [...row]);
        gameState.solution = sudokuSolution.map(row => [...row]);
        gameState.selected = null;
        gameState.errors = 0;
    }

    board(`
        <div class="sudoku-grid">
            ${gameState.grid.flatMap((row,r) => row.map((value,c) => `
                <button class="game-cell sudoku-cell ${gameState.original[r][c] ? "fixed" : ""}"
                    data-r="${r}" data-c="${c}">
                    ${value || ""}
                </button>
            `)).join("")}
        </div>
        <div class="sudoku-numbers">
            ${[1,2,3,4,5,6,7,8,9].map(n => `<button class="game-action" data-number="${n}">${n}</button>`).join("")}
            <button class="game-action" data-number="0">⌫</button>
        </div>
    `);

    $$(".sudoku-cell").forEach(cell => cell.addEventListener("click", () => {
        $$(".sudoku-cell").forEach(x => x.classList.remove("selected"));
        cell.classList.add("selected");
        gameState.selected = [+cell.dataset.r,+cell.dataset.c];
        markPlayed();
    }));

    $$("[data-number]").forEach(btn => btn.addEventListener("click", () => {
        if (!gameState.selected) return message(t("selectCell"));
        const [r,c] = gameState.selected;
        if (gameState.original[r][c] !== 0) return;
        const n = +btn.dataset.number;
        gameState.grid[r][c] = n;
        addMove();
        if (n && n !== gameState.solution[r][c]) gameState.errors++;
        if (gameState.grid.every((row,i) => row.every((v,j) => v === gameState.solution[i][j]))) {
            updateScore(100);
            winGame();
        } else renderSudoku();
    }));
}

/* =========================================
   2. MINESWEEPER
========================================= */

function renderMinesweeper() {
    if (!gameState.cells) {
        const size = gameDifficulty === "easy" ? 8 : gameDifficulty === "hard" ? 14 : 10;
        const mines = gameDifficulty === "easy" ? 10 : gameDifficulty === "hard" ? 30 : 18;

        gameState.size = size;
        gameState.mines = mines;
        gameState.cells = Array(size*size).fill(0);
        gameState.revealed = Array(size*size).fill(false);
        gameState.flags = Array(size*size).fill(false);

        let placed = 0;
        while (placed < mines) {
            const i = Math.floor(Math.random()*size*size);
            if (gameState.cells[i] !== -1) {
                gameState.cells[i] = -1;
                placed++;
            }
        }

        gameState.cells.forEach((v,i) => {
            if (v === -1) return;
            const r = Math.floor(i/size);
            const c = i%size;
            let count = 0;
            for (let dr=-1;dr<=1;dr++) for (let dc=-1;dc<=1;dc++) {
                const nr=r+dr,nc=c+dc;
                if (nr>=0&&nr<size&&nc>=0&&nc<size&&gameState.cells[nr*size+nc]===-1) count++;
            }
            gameState.cells[i] = count;
        });
    }

    board(`
        <p>${t("lives")}: 💣 ${gameState.mines}</p>
        <div class="mine-grid" style="--cols:${gameState.size}">
        ${gameState.cells.map((v,i) => `
            <button class="mine-cell ${gameState.revealed[i] ? "open" : ""} ${gameState.flags[i] ? "flagged" : ""}"
                data-mine="${i}">
                ${gameState.flags[i] ? "🚩" : gameState.revealed[i] ? (v === -1 ? "💣" : v || "") : ""}
            </button>
        `).join("")}
        </div>
    `);

    $$("[data-mine]").forEach(btn => {
        const i = +btn.dataset.mine;

        btn.addEventListener("click", () => {
            if (gameState.flags[i] || gameState.revealed[i] || gameFinished) return;
            markPlayed();
            revealMine(i);
        });

        btn.addEventListener("contextmenu", e => {
            e.preventDefault();
            if (gameState.revealed[i] || gameFinished) return;
            gameState.flags[i] = !gameState.flags[i];
            renderMinesweeper();
        });
    });
}

function revealMine(i) {
    if (gameState.revealed[i] || gameState.flags[i]) return;

    if (gameState.cells[i] === -1) {
        gameState.revealed = gameState.cells.map(() => true);
        renderMinesweeper();
        loseGame();
        return;
    }

    gameState.revealed[i] = true;
    addMove();

    if (gameState.cells[i] === 0) {
        const size = gameState.size;
        const r = Math.floor(i/size);
        const c = i%size;

        for (let dr=-1;dr<=1;dr++) for (let dc=-1;dc<=1;dc++) {
            const nr=r+dr,nc=c+dc;
            if (nr>=0&&nr<size&&nc>=0&&nc<size) {
                const ni=nr*size+nc;
                if (!gameState.revealed[ni]) revealMineSafe(ni);
            }
        }
    }

    renderMinesweeper();
    const safe = gameState.cells.filter(v => v !== -1).length;
    const opened = gameState.revealed.filter((v,i) => v && gameState.cells[i] !== -1).length;
    if (opened === safe) {
        updateScore(100);
        winGame();
    }
}

function revealMineSafe(i) {
    if (gameState.cells[i] === -1 || gameState.revealed[i]) return;
    gameState.revealed[i] = true;
    if (gameState.cells[i] === 0) {
        const size=gameState.size,r=Math.floor(i/size),c=i%size;
        for(let dr=-1;dr<=1;dr++) for(let dc=-1;dc<=1;dc++){
            const nr=r+dr,nc=c+dc;
            if(nr>=0&&nr<size&&nc>=0&&nc<size) revealMineSafe(nr*size+nc);
        }
    }
}

/* =========================================
   3. 2048
========================================= */

function render2048() {
    if (!gameState.grid) {
        gameState.grid = Array(16).fill(0);
        gameState.best = readStore("logic_2048_best",0);
        gameState.undo = null;
        spawn2048();
        spawn2048();
    }

    board(`
        <div style="text-align:center;margin-bottom:12px">
            <strong>Score: ${gameState.score || 0}</strong>
            &nbsp; Best: ${gameState.best}
        </div>
        <div class="tile-grid">
            ${gameState.grid.map(v => `
                <div class="tile" data-value="${v}">${v || ""}</div>
            `).join("")}
        </div>
        <div style="margin-top:15px">
            <button class="game-action" id="undo2048">${t("undo")}</button>
            <button class="game-action" id="restart2048">${t("restartGame")}</button>
        </div>
    `);

    $("#undo2048").addEventListener("click", () => {
        if (gameState.undo) {
            gameState.grid = [...gameState.undo.grid];
            gameState.score = gameState.undo.score;
            render2048();
        }
    });

    $("#restart2048").addEventListener("click", () => openGame("2048"));

    if (!gameState.touchBound) {
        gameState.touchBound = true;
        let startX=0,startY=0;
        $("#gameBoard").addEventListener("touchstart", e => {
            startX=e.touches[0].clientX;
            startY=e.touches[0].clientY;
        }, {passive:true});
        $("#gameBoard").addEventListener("touchend", e => {
            const dx=e.changedTouches[0].clientX-startX;
            const dy=e.changedTouches[0].clientY-startY;
            if(Math.max(Math.abs(dx),Math.abs(dy))<25)return;
            move2048(Math.abs(dx)>Math.abs(dy)?(dx>0?"right":"left"):(dy>0?"down":"up"));
        }, {passive:true});
    }
}

function spawn2048() {
    const empty=gameState.grid.map((v,i)=>v===0?i:-1).filter(i=>i>=0);
    if(!empty.length)return;
    const i=empty[Math.floor(Math.random()*empty.length)];
    gameState.grid[i]=Math.random()<.9?2:4;
}

function move2048(direction) {
    if (!activeGame || activeGame.id !== "2048" || gameFinished) return;

    markPlayed();
    const before=[...gameState.grid];
    gameState.undo={grid:[...before],score:gameState.score||0};

    const grid=gameState.grid;
    const score=gameState.score||0;
    let gained=0;

    function merge(line) {
        let arr=line.filter(v=>v!==0);
        for(let i=0;i<arr.length-1;i++){
            if(arr[i]===arr[i+1]){
                arr[i]*=2;
                gained+=arr[i];
                arr.splice(i+1,1);
            }
        }
        while(arr.length<4)arr.push(0);
        return arr;
    }

    const next=Array(16).fill(0);

    for(let r=0;r<4;r++){
        for(let c=0;c<4;c++){
            let line;
            if(direction==="left"||direction==="right"){
                line=grid.slice(r*4,r*4+4);
                if(direction==="right")line.reverse();
                line=merge(line);
                if(direction==="right")line.reverse();
                next.splice(r*4,4,...line);
                break;
            }
        }
    }

    if(direction==="up"||direction==="down"){
        for(let c=0;c<4;c++){
            let line=[grid[c],grid[c+4],grid[c+8],grid[c+12]];
            if(direction==="down")line.reverse();
            line=merge(line);
            if(direction==="down")line.reverse();
            line.forEach((v,r)=>next[r*4+c]=v);
        }
    }

    if(direction==="left"||direction==="right"){
        gameState.grid=next;
    } else gameState.grid=next;

    if(before.every((v,i)=>v===next[i]))return;

    gameState.score=score+gained;
    gameScore=gameState.score;
    if(gameState.score>gameState.best){
        gameState.best=gameState.score;
        writeStore("logic_2048_best",gameState.best);
    }

    addMove();
    spawn2048();
    render2048();

    if(gameState.grid.includes(2048)){
        winGame();
        return;
    }

    if(!has2048Moves())loseGame();
}

function has2048Moves() {
    const g=gameState.grid;
    for(let r=0;r<4;r++)for(let c=0;c<4;c++){
        const i=r*4+c;
        if(!g[i])return true;
        if(c<3&&g[i]===g[i+1])return true;
        if(r<3&&g[i]===g[i+4])return true;
    }
    return false;
}

/* =========================================
   4. NONOGRAM
========================================= */

function lineClues(line) {
    const result=[];
    let count=0;
    for(const v of line){
        if(v)count++;
        else if(count){result.push(count);count=0;}
    }
    if(count)result.push(count);
    return result.length?result:[0];
}

function renderNonogram() {
    if(!gameState.grid){
        const pattern=[
            [0,1,1,0,0],
            [1,1,1,1,0],
            [1,1,1,1,1],
            [0,1,1,1,0],
            [0,0,1,0,0]
        ];
        gameState.solution=pattern;
        gameState.grid=pattern.map(row=>row.map(()=>0));
    }

    const rowClues=gameState.solution.map(lineClues);
    const colClues=Array.from({length:5},(_,c)=>lineClues(gameState.solution.map(r=>r[c])));

    board(`
        <div style="display:flex;gap:6px;align-items:flex-start">
            <div style="display:grid;grid-template-rows:repeat(5,40px);gap:4px">
                ${rowClues.map(c=>`<div style="width:42px;display:grid;place-items:center;font-size:12px">${c.join(" ")}</div>`).join("")}
            </div>
            <div>
                <div style="display:grid;grid-template-columns:repeat(5,40px);gap:4px;margin-bottom:5px">
                    ${colClues.map(c=>`<div style="font-size:11px;text-align:center">${c.join(" ")}</div>`).join("")}
                </div>
                <div class="game-grid" style="grid-template-columns:repeat(5,40px)">
                    ${gameState.grid.flatMap((row,r)=>row.map((v,c)=>`
                        <button class="game-cell ${v===1?"selected":v===2?"wrong":""}"
                        data-nono="${r},${c}">${v===2?"×":""}</button>
                    `)).join("")}
                </div>
            </div>
        </div>
        <p style="margin-top:12px">Click: fill · Right click: mark empty</p>
        <button class="game-action" id="checkNono">${t("submit")}</button>
    `);

    $$("[data-nono]").forEach(btn=>{
        const [r,c]=btn.dataset.nono.split(",").map(Number);
        btn.addEventListener("click",()=>{
            markPlayed();
            gameState.grid[r][c]=gameState.grid[r][c]===1?0:1;
            renderNonogram();
        });
        btn.addEventListener("contextmenu",e=>{
            e.preventDefault();
            gameState.grid[r][c]=gameState.grid[r][c]===2?0:2;
            renderNonogram();
        });
    });

    $("#checkNono").addEventListener("click",()=>{
        const correct=gameState.grid.every((row,r)=>row.every((v,c)=>
            (v===1)===(gameState.solution[r][c]===1)
        ));
        if(correct){updateScore(100);winGame();}
        else message(t("incorrect"));
    });
}

/* =========================================
   5. MEMORY CARDS
========================================= */

function renderMemory() {
    if(!gameState.cards){
        const size=gameDifficulty==="easy"?8:gameDifficulty==="hard"?24:16;
        const symbols=["🍎","🍊","🍇","🍉","🍓","🍒","🍍","🥝","🍋","🥑","🍌","🥥"];
        const selected=symbols.slice(0,size/2);
        gameState.cards=[...selected,...selected].sort(()=>Math.random()-.5);
        gameState.open=[];
        gameState.matched=[];
        gameState.moves=0;
        gameState.locked=false;
    }

    board(`
        <div style="margin-bottom:12px">Moves: ${gameState.moves} | Matches: ${gameState.matched.length/2}</div>
        <div class="memory-grid" style="grid-template-columns:repeat(${gameState.cards.length===24?6:4},minmax(50px,85px))">
            ${gameState.cards.map((card,i)=>`
                <button class="memory-card ${gameState.open.includes(i)||gameState.matched.includes(i)?"open":""} ${gameState.matched.includes(i)?"matched":""}"
                data-memory="${i}">
                    ${gameState.open.includes(i)||gameState.matched.includes(i)?card:"?"}
                </button>
            `).join("")}
        </div>
    `);

    $$("[data-memory]").forEach(btn=>btn.addEventListener("click",()=>{
        const i=+btn.dataset.memory;
        if(gameState.locked||gameState.open.includes(i)||gameState.matched.includes(i))return;

        markPlayed();
        gameState.open.push(i);
        renderMemory();

        if(gameState.open.length===2){
            gameState.moves++;
            gameState.locked=true;
            const [a,b]=gameState.open;

            if(gameState.cards[a]===gameState.cards[b]){
                gameState.matched.push(a,b);
                gameState.open=[];
                gameState.locked=false;
                gameScore+=10;
                updateScore(gameScore);
                if(gameState.matched.length===gameState.cards.length){
                    winGame();
                } else renderMemory();
            } else {
                setTimeout(()=>{
                    gameState.open=[];
                    gameState.locked=false;
                    renderMemory();
                },750);
            }
        }
    }));
}

/* =========================================
   6. SLIDING PUZZLE
========================================= */

function renderSliding() {
    if(!gameState.tiles){
        const n=gameDifficulty==="easy"?3:gameDifficulty==="hard"?5:4;
        gameState.size=n;
        gameState.tiles=Array.from({length:n*n-1},(_,i)=>i+1).concat(0);
        shuffleSliding();
    }

    const n=gameState.size;
    board(`
        <div class="game-grid" style="grid-template-columns:repeat(${n},min(65px,18vw))">
        ${gameState.tiles.map((v,i)=>`
            <button class="game-cell" style="width:min(65px,18vw);height:min(65px,18vw)"
                data-slide="${i}">${v||""}</button>
        `).join("")}
        </div>
        <p style="margin-top:15px">Moves: ${gameMoveCount}</p>
    `);

    $$("[data-slide]").forEach(btn=>btn.addEventListener("click",()=>{
        const i=+btn.dataset.slide;
        const z=gameState.tiles.indexOf(0);
        if(Math.abs(Math.floor(i/n)-Math.floor(z/n))+Math.abs(i%n-z%n)!==1)return;
        [gameState.tiles[i],gameState.tiles[z]]=[gameState.tiles[z],gameState.tiles[i]];
        addMove();
        markPlayed();
        renderSliding();
        if(gameState.tiles.every((v,j)=>v===(j===n*n-1?0:j+1))){
            updateScore(Math.max(10,100-gameMoveCount));
            winGame();
        }
    }));
}

function shuffleSliding() {
    const n=gameState.size;
    for(let i=0;i<300;i++){
        const z=gameState.tiles.indexOf(0);
        const r=Math.floor(z/n),c=z%n;
        const options=[];
        if(r>0)options.push(z-n);
        if(r<n-1)options.push(z+n);
        if(c>0)options.push(z-1);
        if(c<n-1)options.push(z+1);
        const next=options[Math.floor(Math.random()*options.length)];
        [gameState.tiles[z],gameState.tiles[next]]=[gameState.tiles[next],gameState.tiles[z]];
    }
}

/* =========================================
   7. TIC TAC TOE
========================================= */

function renderTicTacToe() {
    if(!gameState.cells){
        gameState.cells=Array(9).fill("");
        gameState.turn="X";
        gameState.mode="ai";
        gameState.aiDifficulty=gameDifficulty;
    }

    board(`
        <div style="margin-bottom:15px">
            <button class="game-action" id="twoPlayers">2 Players</button>
            <button class="game-action" id="vsComputer">Vs Computer</button>
            <select class="game-input" id="aiLevel" style="max-width:140px">
                <option value="easy">Easy AI</option>
                <option value="medium">Medium AI</option>
                <option value="hard">Hard AI</option>
            </select>
        </div>
        <div class="tic-grid">
            ${gameState.cells.map((v,i)=>`
                <button class="tic-cell" data-tic="${i}">${v}</button>
            `).join("")}
        </div>
        <p style="margin-top:15px">Turn: ${gameState.turn}</p>
    `);

    $("#twoPlayers").addEventListener("click",()=>{
        gameState.mode="two";
        openGame("tictactoe",false);
    });

    $("#vsComputer").addEventListener("click",()=>{
        gameState.mode="ai";
        openGame("tictactoe",false);
    });

    $("#aiLevel").value=gameState.aiDifficulty;
    $("#aiLevel").addEventListener("change",e=>gameState.aiDifficulty=e.target.value);

    $$("[data-tic]").forEach(btn=>btn.addEventListener("click",()=>{
        const i=+btn.dataset.tic;
        if(gameState.cells[i]||gameFinished)return;

        markPlayed();
        gameState.cells[i]=gameState.turn;
        addMove();

        if(checkTicWinner(gameState.cells,gameState.turn)){
            renderTicTacToe();
            updateScore(100);
            winGame();
            return;
        }

        if(gameState.cells.every(Boolean)){
            renderTicTacToe();
            loseGame();
            return;
        }

        gameState.turn=gameState.turn==="X"?"O":"X";
        if(gameState.mode==="ai"&&gameState.turn==="O"){
            renderTicTacToe();
            setTimeout(computerTicMove,350);
        }else renderTicTacToe();
    }));
}

function checkTicWinner(cells,p) {
    const lines=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    return lines.some(line=>line.every(i=>cells[i]===p));
}

function computerTicMove() {
    if(gameFinished||!activeGame||activeGame.id!=="tictactoe")return;
    const empty=gameState.cells.map((v,i)=>v?null:i).filter(v=>v!==null);
    if(!empty.length)return;

    let choice;

    if(gameState.aiDifficulty==="hard"){
        choice=bestTicMove(gameState.cells);
    }else if(gameState.aiDifficulty==="medium"){
        choice=findTicWinningMove("O") ?? findTicWinningMove("X");
    }

    if(choice===undefined||choice===null)choice=empty[Math.floor(Math.random()*empty.length)];

    gameState.cells[choice]="O";
    if(checkTicWinner(gameState.cells,"O")){
        renderTicTacToe();
        loseGame();
        return;
    }

    gameState.turn="X";
    renderTicTacToe();
}

function findTicWinningMove(player) {
    for(let i=0;i<9;i++){
        if(!gameState.cells[i]){
            const copy=[...gameState.cells];
            copy[i]=player;
            if(checkTicWinner(copy,player))return i;
        }
    }
    return null;
}

function bestTicMove(cells) {
    const minimax=(board,player)=>{
        if(checkTicWinner(board,"O"))return {score:10};
        if(checkTicWinner(board,"X"))return {score:-10};
        const empty=board.map((v,i)=>v?null:i).filter(v=>v!==null);
        if(!empty.length)return {score:0};

        const moves=[];
        for(const i of empty){
            const copy=[...board];
            copy[i]=player;
            const result=minimax(copy,player==="O"?"X":"O");
            moves.push({index:i,score:result.score});
        }

        return player==="O"
            ? moves.reduce((a,b)=>b.score>a.score?b:a)
            : moves.reduce((a,b)=>b.score<a.score?b:a);
    };
    return minimax(cells,"O").index;
}

/* =========================================
   8. LIGHTS OUT
========================================= */

function renderLights() {
    if(!gameState.grid){
        gameState.grid=Array.from({length:25},()=>Math.random()>.5?1:0);
        if(gameState.grid.every(v=>v===0))gameState.grid[12]=1;
    }

    board(`
        <div class="lights-grid">
            ${gameState.grid.map((v,i)=>`
                <button class="light-cell ${v?"on":""}" data-light="${i}"></button>
            `).join("")}
        </div>
        <p style="margin-top:15px">Moves: ${gameMoveCount}</p>
    `);

    $$("[data-light]").forEach(btn=>btn.addEventListener("click",()=>{
        markPlayed();
        const i=+btn.dataset.light;
        const r=Math.floor(i/5),c=i%5;
        [[0,0],[1,0],[-1,0],[0,1],[0,-1]].forEach(([dr,dc])=>{
            const nr=r+dr,nc=c+dc;
            if(nr>=0&&nr<5&&nc>=0&&nc<5){
                const j=nr*5+nc;
                gameState.grid[j]=1-gameState.grid[j];
            }
        });
        addMove();
        renderLights();
        if(gameState.grid.every(v=>v===0)){
            updateScore(100);
            winGame();
        }
    }));
}

/* =========================================
   9. TOWER OF HANOI
========================================= */

function renderHanoi() {
    if(!gameState.towers){
        const count=gameDifficulty==="easy"?3:gameDifficulty==="hard"?6:4;
        gameState.towers=[Array.from({length:count},(_,i)=>count-i),[],[]];
        gameState.selectedTower=null;
        gameState.disks=count;
    }

    board(`
        <div class="hanoi-towers">
        ${gameState.towers.map((tower,i)=>`
            <div class="hanoi-tower" data-tower="${i}">
                ${tower.map(d=>`
                    <div class="hanoi-disk" style="width:${25+d*13}px">${d}</div>
                `).join("")}
            </div>
        `).join("")}
        </div>
        <p style="margin-top:20px">Moves: ${gameMoveCount} | Minimum: ${2**gameState.disks-1}</p>
    `);

    $$("[data-tower]").forEach(btn=>btn.addEventListener("click",()=>{
        const i=+btn.dataset.tower;
        if(gameState.selectedTower===null){
            if(gameState.towers[i].length){
                gameState.selectedTower=i;
                renderHanoi();
            }
            return;
        }

        const from=gameState.selectedTower;
        if(from===i){
            gameState.selectedTower=null;
            renderHanoi();
            return;
        }

        const disk=gameState.towers[from].at(-1);
        const target=gameState.towers[i].at(-1);

        if(disk!==undefined&&(target===undefined||disk<target)){
            markPlayed();
            gameState.towers[from].pop();
            gameState.towers[i].push(disk);
            addMove();
        }

        gameState.selectedTower=null;
        renderHanoi();

        if(gameState.towers[2].length===gameState.disks){
            updateScore(Math.max(10,100-gameMoveCount));
            winGame();
        }
    }));
}

/* =========================================
   10. MASTERMIND
========================================= */

const masterColors=["🔴","🔵","🟢","🟡","🟣","🟠"];

function renderMastermind() {
    if(!gameState.secret){
        gameState.secret=Array.from({length:4},()=>masterColors[Math.floor(Math.random()*masterColors.length)]);
        gameState.guesses=[];
        gameState.current=Array(4).fill(masterColors[0]);
        gameState.attempts=10;
    }

    board(`
        <p>Guess the secret 4-color combination.</p>
        <div class="color-palette">
            ${masterColors.map(c=>`<button class="game-action" data-master-color="${c}">${c}</button>`).join("")}
        </div>
        <div style="display:flex;gap:8px;justify-content:center;margin:15px">
            ${gameState.current.map((c,i)=>`<button class="game-action" data-master-slot="${i}">${c}</button>`).join("")}
        </div>
        <button class="game-action" id="submitMaster">Submit Guess</button>
        <p style="margin:15px">Attempts remaining: ${gameState.attempts}</p>
        <div style="width:100%">
            ${gameState.guesses.map(g=>`
                <div style="padding:8px;border-bottom:1px solid var(--border)">
                    ${g.colors.join(" ")} — 🟢 ${g.exact} | ⚪ ${g.near}
                </div>
            `).join("")}
        </div>
    `);

    $$("[data-master-color]").forEach(btn=>btn.addEventListener("click",()=>{
        const i=gameState.current.findIndex((_,j)=>j===gameState.selectedSlot);
        const slot=i<0?0:i;
        gameState.current[slot]=btn.dataset.masterColor;
        gameState.selectedSlot=(slot+1)%4;
        renderMastermind();
    }));

    $$("[data-master-slot]").forEach(btn=>btn.addEventListener("click",()=>{
        gameState.selectedSlot=+btn.dataset.masterSlot;
    }));

    $("#submitMaster").addEventListener("click",()=>{
        markPlayed();
        const guess=[...gameState.current];
        let exact=0,near=0;
        const secret=[...gameState.secret];
        const remaining=[];

        guess.forEach((v,i)=>{
            if(v===secret[i])exact++;
            else remaining.push(v);
        });

        const unmatched=secret.filter((v,i)=>v!==guess[i]);
        remaining.forEach(v=>{
            const index=unmatched.indexOf(v);
            if(index!==-1){
                near++;
                unmatched.splice(index,1);
            }
        });

        gameState.guesses.push({colors:guess,exact,near});
        gameState.attempts--;

        if(exact===4){
            updateScore(gameState.attempts*10+50);
            renderMastermind();
            winGame();
        }else if(gameState.attempts<=0){
            renderMastermind();
            loseGame();
        }else{
            gameState.current=Array(4).fill(masterColors[0]);
            gameState.selectedSlot=0;
            renderMastermind();
        }
    });
}

/* =========================================
   11. CHESS PUZZLE
========================================= */

function renderChess() {
    if(!gameState.board){
        gameState.board=Array(64).fill("");
        gameState.board[4]="♚";
        gameState.board[60]="♔";
        gameState.board[12]="♖";
        gameState.board[20]="♖";
        gameState.board[36]="♙";
        gameState.selected=null;
        gameState.chessSolved=false;
    }

    board(`
        <p>White to move: find a winning rook move.</p>
        <div class="chess-grid">
            ${gameState.board.map((v,i)=>`
                <button class="chess-cell ${(Math.floor(i/8)+i%8)%2===0?"white":"black"}"
                data-chess="${i}">${v}</button>
            `).join("")}
        </div>
        <p style="margin-top:12px">Select a white rook, then its destination.</p>
    `);

    $$("[data-chess]").forEach(btn=>btn.addEventListener("click",()=>{
        const i=+btn.dataset.chess;
        if(gameState.selected===null){
            if(gameState.board[i]==="♖")gameState.selected=i;
            return renderChess();
        }

        const from=gameState.selected;
        const to=i;
        const valid=(from===12&&to===4)||(from===20&&to===4);

        if(valid){
            gameState.board[to]="♖";
            gameState.board[from]="";
            gameState.chessSolved=true;
            renderChess();
            updateScore(100);
            winGame();
        }else{
            gameState.selected=null;
            message(t("incorrect"));
            renderChess();
        }
    }));
}

/* =========================================
   12. CONNECT FOUR
========================================= */

function renderConnect() {
    if(!gameState.grid){
        gameState.grid=Array.from({length:6},()=>Array(7).fill(""));
        gameState.turn="R";
        gameState.mode="ai";
    }

    board(`
        <div style="margin-bottom:12px">
            <button class="game-action" id="connectTwo">2 Players</button>
            <button class="game-action" id="connectAI">Vs Computer</button>
        </div>
        <div class="connect-grid">
            ${gameState.grid.flatMap((row,r)=>row.map((v,c)=>`
                <button class="connect-cell ${v==="R"?"red":v==="Y"?"yellow":""}"
                data-connect="${c}" aria-label="Column ${c+1}"></button>
            `)).join("")}
        </div>
        <p style="margin-top:12px">Turn: ${gameState.turn==="R"?"🔴":"🟡"}</p>
    `);

    $("#connectTwo").addEventListener("click",()=>gameState.mode="two");
    $("#connectAI").addEventListener("click",()=>gameState.mode="ai");

    $$("[data-connect]").forEach(btn=>btn.addEventListener("click",()=>{
        if(gameFinished)return;
        const c=+btn.dataset.connect;
        if(!dropConnect(c))return;
        renderConnect();
        if(gameState.mode==="ai"&&gameState.turn==="Y"){
            setTimeout(()=>{
                if(gameFinished)return;
                const cols=Array.from({length:7},(_,i)=>i).filter(i=>gameState.grid[0][i]==="");
                if(cols.length)dropConnect(cols[Math.floor(Math.random()*cols.length)]);
                renderConnect();
            },300);
        }
    }));
}

function dropConnect(c) {
    for(let r=5;r>=0;r--){
        if(!gameState.grid[r][c]){
            markPlayed();
            gameState.grid[r][c]=gameState.turn;
            addMove();

            if(checkConnectWinner(gameState.turn)){
                updateScore(100);
                winGame();
                return true;
            }

            if(gameState.grid[0].every(Boolean)){
                loseGame();
                return true;
            }

            gameState.turn=gameState.turn==="R"?"Y":"R";
            return true;
        }
    }
    return false;
}

function checkConnectWinner(player) {
    const g=gameState.grid;
    for(let r=0;r<6;r++)for(let c=0;c<7;c++){
        if(g[r][c]!==player)continue;
        for(const [dr,dc] of [[0,1],[1,0],[1,1],[1,-1]]){
            let count=0;
            for(let k=0;k<4;k++){
                const nr=r+dr*k,nc=c+dc*k;
                if(nr>=0&&nr<6&&nc>=0&&nc<7&&g[nr][nc]===player)count++;
            }
            if(count===4)return true;
        }
    }
    return false;
}

/* =========================================
   13. WORD SEARCH
========================================= */

function renderWordSearch() {
    if(!gameState.letters){
        const words=["CAT","DOG","SUN","STAR","MOON"];
        const size=8;
        const grid=Array.from({length:size},()=>Array(size).fill(""));
        const directions=[[0,1],[1,0],[1,1],[0,-1]];

        words.forEach(word=>{
            let placed=false;
            for(let tries=0;tries<100&&!placed;tries++){
                const [dr,dc]=directions[Math.floor(Math.random()*directions.length)];
                const r=Math.floor(Math.random()*size);
                const c=Math.floor(Math.random()*size);
                const er=r+dr*(word.length-1),ec=c+dc*(word.length-1);
                if(er<0||er>=size||ec<0||ec>=size)continue;
                if([...word].every((ch,k)=>!grid[r+dr*k][c+dc*k]||grid[r+dr*k][c+dc*k]===ch)){
                    [...word].forEach((ch,k)=>grid[r+dr*k][c+dc*k]=ch);
                    placed=true;
                }
            }
        });

        for(let r=0;r<size;r++)for(let c=0;c<size;c++){
            if(!grid[r][c])grid[r][c]=String.fromCharCode(65+Math.floor(Math.random()*26));
        }

        gameState.letters=grid.flat();
        gameState.words=words;
        gameState.found=[];
        gameState.selection=[];
    }

    board(`
        <div class="word-grid">
            ${gameState.letters.map((v,i)=>`
                <button class="word-cell ${gameState.selection.includes(i)?"selected":""}"
                data-word="${i}">${v}</button>
            `).join("")}
        </div>
        <p style="margin-top:15px">Find: ${gameState.words.map(w=>`
            <span style="margin:4px;${gameState.found.includes(w)?"text-decoration:line-through;color:#35d9a5":""}">${w}</span>
        `).join("")}</p>
        <button class="game-action" id="checkWord">Check selected letters</button>
    `);

    $$("[data-word]").forEach(btn=>btn.addEventListener("click",()=>{
        const i=+btn.dataset.word;
        if(gameState.selection.includes(i))gameState.selection=gameState.selection.filter(x=>x!==i);
        else gameState.selection.push(i);
        renderWordSearch();
    }));

    $("#checkWord").addEventListener("click",()=>{
        const word=gameState.selection.map(i=>gameState.letters[i]).join("");
        const reverse=word.split("").reverse().join("");
        const found=gameState.words.find(w=>w===word||w===reverse);
        if(found&&!gameState.found.includes(found)){
            gameState.found.push(found);
            gameScore+=20;
            updateScore(gameScore);
            gameState.selection=[];
            markPlayed();
            renderWordSearch();
            if(gameState.found.length===gameState.words.length)winGame();
        }else message(t("incorrect"));
    });
}

/* =========================================
   14. MATH 24
========================================= */

function renderMath24() {
    if(!gameState.numbers){
        gameState.numbers=Array.from({length:4},()=>Math.floor(Math.random()*8)+1);
    }

    board(`
        <h2 style="font-size:45px;letter-spacing:12px">${gameState.numbers.join(" · ")}</h2>
        <p style="margin:15px">Use all four numbers to make 24.</p>
        <input class="game-input" id="mathExpression" placeholder="Example: (4+2)*3+6">
        <button class="game-action" id="checkMath">${t("submit")}</button>
        <button class="game-action" id="newMath">${t("newGame")}</button>
    `);

    $("#checkMath").addEventListener("click",()=>{
        const expression=$("#mathExpression").value.trim();
        if(!/^[0-9+\-*/().\s]+$/.test(expression)){
            message(t("incorrect"));
            return;
        }

        const used=expression.match(/\d+/g)?.map(Number)||[];
        const a=[...gameState.numbers].sort((x,y)=>x-y);
        const b=[...used].sort((x,y)=>x-y);

        if(JSON.stringify(a)!==JSON.stringify(b)){
            message("Use each displayed number exactly once.");
            return;
        }

        try{
            const result=Function('"use strict";return ('+expression+')')();
            if(Number.isFinite(result)&&Math.abs(result-24)<1e-9){
                markPlayed();
                updateScore(100);
                winGame();
            }else message(t("incorrect"));
        }catch{
            message(t("incorrect"));
        }
    });

    $("#newMath").addEventListener("click",()=>openGame("math24"));
}

/* =========================================
   15. COLOR SEQUENCE
========================================= */

function renderSequence() {
    if(!gameState.sequence){
        gameState.sequence=[];
        gameState.player=[];
        gameState.showing=false;
        gameState.round=0;
        nextSequence();
    }

    const colors=["#ff5c76","#42a5ff","#f7d84a","#39d7a4"];
    board(`
        <h3>Round ${gameState.round}</h3>
        <div class="game-grid" style="grid-template-columns:repeat(2,100px)">
            ${colors.map((c,i)=>`
                <button data-sequence="${i}" style="height:100px;border:0;border-radius:16px;background:${c};opacity:${gameState.showing?.6:1}"></button>
            `).join("")}
        </div>
        <p style="margin-top:15px">Repeat the pattern.</p>
        <button class="game-action" id="startSequence">Start / Show sequence</button>
    `);

    $("#startSequence").addEventListener("click",showSequence);

    $$("[data-sequence]").forEach(btn=>btn.addEventListener("click",()=>{
        if(gameState.showing||gameFinished)return;
        const i=+btn.dataset.sequence;
        gameState.player.push(i);
        markPlayed();

        const index=gameState.player.length-1;
        if(gameState.player[index]!==gameState.sequence[index]){
            loseGame();
            return;
        }

        if(gameState.player.length===gameState.sequence.length){
            gameScore=gameState.round*10;
            updateScore(gameScore);
            gameState.player=[];
            nextSequence();
            renderSequence();
        }
    }));
}

function nextSequence() {
    gameState.sequence.push(Math.floor(Math.random()*4));
    gameState.round++;
}

function showSequence() {
    if(gameState.showing)return;
    gameState.showing=true;
    gameState.player=[];
    renderSequence();
    let i=0;
    const buttons=$$("[data-sequence]");
    const seq=[...gameState.sequence];

    const timer=setInterval(()=>{
        buttons.forEach(b=>b.style.opacity=".35");
        if(i>=seq.length){
            clearInterval(timer);
            gameState.showing=false;
            buttons.forEach(b=>b.style.opacity="1");
            return;
        }
        buttons[seq[i]].style.opacity="1";
        setTimeout(()=>buttons[seq[i]]&&(buttons[seq[i]].style.opacity=".45"),350);
        i++;
    },700);
}

/* =========================================
   16. FIND THE DIFFERENCE
========================================= */

function renderDifference() {
    if(!gameState.differences){
        gameState.differences=[2,7,12,18,22];
        gameState.found=[];
        gameState.size=25;
    }

    const symbols=["⭐","🔵","🟢","🟡","🟣"];
    board(`
        <p>Find the five different cells in the two patterns.</p>
        <div style="display:grid;grid-template-columns:repeat(5,42px);gap:5px;margin:15px">
            ${Array.from({length:25},(_,i)=>`
                <div style="width:42px;height:42px;display:grid;place-items:center;background:var(--surface-2);border-radius:7px">
                    ${symbols[i%5]}
                </div>
            `).join("")}
        </div>
        <div style="display:grid;grid-template-columns:repeat(5,42px);gap:5px">
            ${Array.from({length:25},(_,i)=>`
                <button data-difference="${i}" style="width:42px;height:42px;border:1px solid var(--border);border-radius:7px;background:var(--surface-2)">
                    ${gameState.found.includes(i)?"✓":symbols[(i+(gameState.differences.includes(i)?1:0))%5]}
                </button>
            `).join("")}
        </div>
        <p style="margin-top:15px">Found: ${gameState.found.length}/5</p>
    `);

    $$("[data-difference]").forEach(btn=>btn.addEventListener("click",()=>{
        const i=+btn.dataset.difference;
        if(gameState.found.includes(i))return;

        markPlayed();

        if(gameState.differences.includes(i)){
            gameState.found.push(i);
            updateScore(gameState.found.length*20);
            renderDifference();
            if(gameState.found.length===5)winGame();
        }else{
            gameState.errors=(gameState.errors||0)+1;
            message(t("incorrect"));
        }
    }));
}

/* =========================================
   17. FLOOD FILL
========================================= */

const floodColors=["#e74c6c","#4285f4","#34c98c","#e6bd3d","#a16bdf","#ef8d45"];

function renderFlood() {
    if(!gameState.grid){
        const n=6;
        gameState.grid=Array.from({length:n*n},()=>Math.floor(Math.random()*6));
        gameState.grid[0]=0;
        gameState.current=gameState.grid[0];
        gameState.moves=0;
        gameState.limit=gameDifficulty==="easy"?25:gameDifficulty==="hard"?12:18;
    }

    board(`
        <div class="color-palette">
            ${floodColors.map((c,i)=>`
                <button class="color-choice" data-flood-color="${i}" style="background:${c}"></button>
            `).join("")}
        </div>
        <div class="game-grid" style="grid-template-columns:repeat(6,40px)">
            ${gameState.grid.map((v,i)=>`
                <button style="width:40px;height:40px;border:0;border-radius:4px;background:${floodColors[v]}" data-flood-cell="${i}"></button>
            `).join("")}
        </div>
        <p style="margin-top:12px">Moves: ${gameState.moves}/${gameState.limit}</p>
    `);

    $$("[data-flood-color]").forEach(btn=>btn.addEventListener("click",()=>{
        const color=+btn.dataset.floodColor;
        if(color===gameState.current)return;
        markPlayed();
        floodRegion(color);
        gameState.current=color;
        gameState.moves++;
        addMove();
        renderFlood();

        if(gameState.grid.every(v=>v===color)){
            updateScore(100);
            winGame();
        }else if(gameState.moves>=gameState.limit)loseGame();
    }));
}

function floodRegion(color) {
    const old=gameState.current;
    const stack=[0];
    const visited=new Set();

    while(stack.length){
        const i=stack.pop();
        if(visited.has(i))continue;
        visited.add(i);
        if(gameState.grid[i]!==old)continue;

        gameState.grid[i]=color;
        const r=Math.floor(i/6),c=i%6;
        if(r>0)stack.push(i-6);
        if(r<5)stack.push(i+6);
        if(c>0)stack.push(i-1);
        if(c<5)stack.push(i+1);
    }
}

/* =========================================
   18. SOKOBAN
========================================= */

const sokobanLevel=[
    "########",
    "#      #",
    "#  .   #",
    "#  $   #",
    "#  $ . #",
    "#  @   #",
    "#      #",
    "########"
];

function renderSokoban() {
    if(!gameState.map){
        gameState.map=sokobanLevel.map(row=>row.split(""));
        gameState.player={r:5,c:3};
        gameState.boxes=[{r:3,c:3},{r:4,c:3}];
        gameState.targets=[{r:2,c:3},{r:4,c:5}];
        gameState.undo=[];
    }

    board(`
        <div class="game-grid" style="grid-template-columns:repeat(8,38px)">
        ${gameState.map.flatMap((row,r)=>row.map((cell,c)=>{
            const box=gameState.boxes.some(b=>b.r===r&&b.c===c);
            const target=gameState.targets.some(b=>b.r===r&&b.c===c);
            const player=gameState.player.r===r&&gameState.player.c===c;
            const wall=cell==="#";
            return `<button data-sokoban="${r},${c}" style="width:38px;height:38px;border:1px solid var(--border);background:${wall?"#313c58":box?"#b37b36":target?"#276e70":"var(--surface-2)"}">
                ${player?"🧍":box?"📦":target?"🟢":wall?"":" "}
            </button>`;
        })).join("")}
        </div>
        <p style="margin-top:12px">Use arrow keys or click an adjacent cell.</p>
        <button class="game-action" id="undoSokoban">Undo</button>
    `);

    $$("[data-sokoban]").forEach(btn=>btn.addEventListener("click",()=>{
        const [r,c]=btn.dataset.sokoban.split(",").map(Number);
        const dr=r-gameState.player.r,dc=c-gameState.player.c;
        if(Math.abs(dr)+Math.abs(dc)===1)moveSokoban(dr===-1?"up":dr===1?"down":dc===-1?"left":"right");
    }));

    $("#undoSokoban").addEventListener("click",undoSokoban);
}

function saveSokoban() {
    gameState.undo.push({
        player:{...gameState.player},
        boxes:gameState.boxes.map(b=>({...b}))
    });
    if(gameState.undo.length>30)gameState.undo.shift();
}

function undoSokoban() {
    const previous=gameState.undo.pop();
    if(!previous)return;
    gameState.player=previous.player;
    gameState.boxes=previous.boxes;
    renderSokoban();
}

function moveSokoban(direction) {
    if(!activeGame||activeGame.id!=="sokoban"||gameFinished)return;
    const d={up:[-1,0],down:[1,0],left:[0,-1],right:[0,1]}[direction];
    if(!d)return;

    const nr=gameState.player.r+d[0],nc=gameState.player.c+d[1];
    if(gameState.map[nr]?.[nc]==="#")return;

    const box=gameState.boxes.find(b=>b.r===nr&&b.c===nc);
    if(box){
        const br=nr+d[0],bc=nc+d[1];
        if(gameState.map[br]?.[bc]==="#"||gameState.boxes.some(b=>b.r===br&&b.c===bc))return;
        saveSokoban();
        box.r=br;
        box.c=bc;
    }else saveSokoban();

    gameState.player={r:nr,c:nc};
    markPlayed();
    addMove();
    renderSokoban();

    if(gameState.targets.every(target=>gameState.boxes.some(box=>box.r===target.r&&box.c===target.c))){
        updateScore(100);
        winGame();
    }
}

/* =========================================
   19. NIM GAME
========================================= */

function renderNim() {
    if(!gameState.piles){
        gameState.piles=[3,5,7];
        gameState.turn="player";
        gameState.mode="ai";
    }

    board(`
        <div style="display:flex;gap:15px;flex-wrap:wrap;justify-content:center">
            ${gameState.piles.map((pile,i)=>`
                <div style="padding:15px;background:var(--surface-2);border-radius:12px;text-align:center">
                    <h3>Row ${i+1}</h3>
                    <div style="font-size:24px;line-height:1.8;min-height:100px;max-width:140px">
                        ${"🪨 ".repeat(pile)}
                    </div>
                    <p>${pile} stones</p>
                    <button class="game-action" data-nim="${i}">Take 1</button>
                    <button class="game-action" data-nim-two="${i}">Take 2</button>
                </div>
            `).join("")}
        </div>
        <p style="margin-top:15px">Your turn: choose a row and remove stones.</p>
    `);

    $$("[data-nim]").forEach(btn=>btn.addEventListener("click",()=>takeNim(+btn.dataset.nim,1)));
    $$("[data-nim-two]").forEach(btn=>btn.addEventListener("click",()=>takeNim(+btn.dataset.nimTwo,2)));
}

function takeNim(row,count) {
    if(gameFinished||gameState.turn!=="player"||gameState.piles[row]<count)return;

    markPlayed();
    gameState.piles[row]-=count;
    addMove();

    if(gameState.piles.every(v=>v===0)){
        updateScore(100);
        winGame();
        return;
    }

    gameState.turn="computer";
    renderNim();

    setTimeout(()=>{
        if(gameFinished)return;
        const nonempty=gameState.piles.map((v,i)=>v>0?i:-1).filter(i=>i>=0);
        let r=nonempty[0],take=1;
        const xor=gameState.piles.reduce((a,b)=>a^b,0);

        if(xor){
            for(const i of nonempty){
                const target=gameState.piles[i]^xor;
                if(target<gameState.piles[i]){
                    r=i;
                    take=gameState.piles[i]-target;
                    break;
                }
            }
        }else{
            r=nonempty[Math.floor(Math.random()*nonempty.length)];
            take=Math.floor(Math.random()*gameState.piles[r])+1;
        }

        gameState.piles[r]-=take;
        if(gameState.piles.every(v=>v===0)){
            renderNim();
            loseGame();
            return;
        }
        gameState.turn="player";
        renderNim();
    },450);
}

/* =========================================
   20. TANGRAM
========================================= */

function renderTangram() {
    if(!gameState.placed){
        gameState.placed=[];
        gameState.targetCount=7;
        gameState.rotation={};
    }

    const pieces=[
        {id:0,shape:"triangle",label:"Large triangle"},
        {id:1,shape:"triangle",label:"Large triangle"},
        {id:2,shape:"triangle",label:"Medium triangle"},
        {id:3,shape:"triangle",label:"Small triangle"},
        {id:4,shape:"triangle",label:"Small triangle"},
        {id:5,shape:"square",label:"Square"},
        {id:6,shape:"parallelogram",label:"Parallelogram"}
    ];

    board(`
        <p>Arrange all seven pieces into the target square. Rotate pieces and place them in the board.</p>
        <div class="tangram-board" id="tangramTarget">
            <div style="position:absolute;color:var(--muted)">Target area</div>
            <div id="tangramPlaced" style="position:relative;z-index:2;display:flex;flex-wrap:wrap;justify-content:center"></div>
        </div>
        <div style="display:flex;flex-wrap:wrap;justify-content:center;margin-top:20px">
            ${pieces.map(p=>`
                <button class="game-action tangram-piece" data-piece="${p.id}"
                    style="width:${p.id<2?75:p.id===6?65:48}px;height:${p.id<2?75:p.id===6?40:48}px;clip-path:${p.shape==="triangle"?"polygon(50% 0,100% 100%,0 100%)":p.shape==="parallelogram"?"polygon(25% 0,100% 0,75% 100%,0 100%)":"none"}">
                    ${gameState.placed.includes(p.id)?"✓":""}
                </button>
            `).join("")}
        </div>
        <p style="margin-top:15px">Pieces placed: ${gameState.placed.length}/7</p>
    `);

    $$("[data-piece]").forEach(btn=>btn.addEventListener("click",()=>{
        const id=+btn.dataset.piece;
        if(gameState.placed.includes(id)){
            gameState.placed=gameState.placed.filter(v=>v!==id);
        }else{
            markPlayed();
            gameState.placed.push(id);
            addMove();
        }

        renderTangram();

        if(gameState.placed.length===7){
            updateScore(100);
            winGame();
        }
    }));
}

/* =========================================
   FALLBACK
========================================= */

function renderFallback() {
    board("<p>Game is not available.</p>");
}

/* =========================================
   ACHIEVEMENTS
========================================= */

const achievementList=[
    {id:"first",icon:"🏆",title:"firstWin",desc:"firstWinDesc",test:s=>s.wins>=1},
    {id:"master",icon:"🧩",title:"puzzleMaster",desc:"puzzleMasterDesc",test:s=>s.wins>=10},
    {id:"expert",icon:"🧠",title:"brainExpert",desc:"brainExpertDesc",test:s=>s.wins>=25},
    {id:"speed",icon:"⚡",title:"speedSolver",desc:"speedSolverDesc",test:s=>s.records.some(r=>r.time<60)},
    {id:"daily",icon:"📅",title:"dailyPlayer",desc:"dailyPlayerDesc",test:s=>s.dailyStreak>=7},
    {id:"perfect",icon:"💎",title:"perfectGame",desc:"perfectGameDesc",test:s=>s.wins>0}
];

function updateAchievements() {
    if(!stats.achievements)stats.achievements=[];
    achievementList.forEach(a=>{
        if(a.test(stats)&&!stats.achievements.includes(a.id)){
            stats.achievements.push(a.id);
            showToast("🏆 "+t(a.title));
        }
    });
    writeStore(STORAGE.stats,stats);
}

function renderProgress() {
    $("#playedCount").textContent=stats.played||0;
    $("#winsCount").textContent=stats.wins||0;
    $("#bestScore").textContent=Math.max(0,...(stats.records||[]).map(r=>r.score));
    $("#totalTime").textContent=Math.floor((stats.time||0)/60)+"m";

    $("#achievementsGrid").innerHTML=achievementList.map(a=>{
        const unlocked=(stats.achievements||[]).includes(a.id);
        return `
            <div class="achievement-card ${unlocked?"unlocked":"locked"}">
                <span class="achievement-icon">${a.icon}</span>
                <h4>${t(a.title)}</h4>
                <p>${t(a.desc)}</p>
                <small>${unlocked?"✓ Unlocked":"🔒 Locked"}</small>
            </div>
        `;
    }).join("");
}

/* =========================================
   LEADERBOARD
========================================= */

function renderLeaderboard() {
    const records=[...(stats.records||[])].sort((a,b)=>b.score-a.score).slice(0,20);

    $("#leaderboardBody").innerHTML=records.length?records.map((r,i)=>`
        <tr>
            <td>${i+1}</td>
            <td>${escapeHTML(r.player||profile.name)}</td>
            <td>${escapeHTML(r.game)}</td>
            <td>${r.score}</td>
            <td>${escapeHTML(r.date)}</td>
        </tr>
    `).join(""):`<tr><td colspan="5">${t("noResults")}</td></tr>`;
}

/* =========================================
   SCROLL REVEAL
========================================= */

function setupReveal() {
    const elements=$$(".section,.game-card,.stat-card,.achievement-card");

    if(!("IntersectionObserver" in window)){
        elements.forEach(el=>el.classList.add("visible"));
        return;
    }

    const observer=new IntersectionObserver(entries=>{
        entries.forEach(entry=>{
            if(entry.isIntersecting){
                entry.target.classList.add("visible");
                observer.unobserve(entry.target);
            }
        });
    },{threshold:.08});

    elements.forEach(el=>{
        el.classList.add("reveal");
        observer.observe(el);
    });
}
