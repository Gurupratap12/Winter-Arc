/* ==========================================
   WINTER ARC APPLICATION ENGINE (script.js)
   ========================================== */

const STORAGE_KEYS = {
    USER: 'winterArc_user',
    SETTINGS: 'winterArc_settings',
    RECORDS: 'winterArc_dailyRecords',
    HABITS: 'winterArc_habits',
    GOALS: 'winterArc_goals',
    JOURNAL: 'winterArc_journal',
    ACHIEVEMENTS: 'winterArc_achievements',
    XP: 'winterArc_xp'
};

const MOTIVATIONAL_QUOTES = [
    { quote: "Discipline beats motivation every single time.", author: "Winter Arc Codex" },
    { quote: "Your future self is watching you right now through your memories.", author: "David Goggins" },
    { quote: "Small daily progress over time adds up to staggering results.", author: "Robin Sharma" },
    { quote: "Don't break the promise you made to yourself.", author: "Winter Arc Proverb" },
    { quote: "Become someone you are proud of looking in the mirror.", author: "Marcus Aurelius" },
    { quote: "The obstacle is the way.", author: "Ryan Holiday" },
    { quote: "Pain is temporary. Pride is forever.", author: "Jocko Willink" },
    { quote: "Hard choices, easy life. Easy choices, hard life.", author: "Jerzy Gregorek" },
    { quote: "Action cures fear.", author: "W. Clement Stone" },
    { quote: "Excellence is not an act, but a habit.", author: "Aristotle" }
];

const DEFAULT_HABITS = [
    { id: 'workout', name: 'Workout', icon: 'fa-solid fa-dumbbell', target: true, xp: 30 },
    { id: 'study', name: 'Study / Work', icon: 'fa-solid fa-briefcase', target: true, xp: 20 },
    { id: 'reading', name: 'Reading', icon: 'fa-solid fa-book', target: true, xp: 10 },
    { id: 'meditation', name: 'Meditation', icon: 'fa-solid fa-om', target: true, xp: 10 },
    { id: 'water', name: 'Water Target', icon: 'fa-solid fa-glass-water', target: true, xp: 10 },
    { id: 'steps', name: '8,000+ Steps', icon: 'fa-solid fa-shoe-prints', target: true, xp: 15 },
    { id: 'sleep', name: '7+ Hours Sleep', icon: 'fa-solid fa-moon', target: true, xp: 15 },
    { id: 'junk', name: 'No Junk Food', icon: 'fa-solid fa-ban', target: true, xp: 10 },
    { id: 'screen', name: 'Screen Control', icon: 'fa-solid fa-mobile-screen-button', target: true, xp: 10 }
];

const DEFAULT_ACHIEVEMENTS = [
    { id: 'first_step', title: 'FIRST STEP', desc: 'Complete your first daily check-in.', icon: 'fa-solid fa-shoe-prints', unlocked: false },
    { id: 'streak_7', title: '7 DAY WARRIOR', desc: 'Reach a 7-day streak.', icon: 'fa-solid fa-fire', unlocked: false },
    { id: 'streak_14', title: '14 DAY DISCIPLINE', desc: 'Reach a 14-day streak.', icon: 'fa-solid fa-shield', unlocked: false },
    { id: 'streak_30', title: '30 DAY BEAST', desc: 'Reach a 30-day streak.', icon: 'fa-solid fa-bolt', unlocked: false },
    { id: 'xp_1000', title: '1000 XP', desc: 'Earn a total of 1000 XP.', icon: 'fa-solid fa-star', unlocked: false },
    { id: 'fitness_20', title: 'FITNESS MODE', desc: 'Complete 20 workouts.', icon: 'fa-solid fa-dumbbell', unlocked: false },
    { id: 'bookworm', title: 'BOOKWORM', desc: 'Read for a total of 500 minutes.', icon: 'fa-solid fa-book-open', unlocked: false },
    { id: 'early_grinder', title: 'EARLY GRINDER', desc: 'Complete 10 days with 7+ hours sleep.', icon: 'fa-solid fa-sun', unlocked: false },
    { id: 'perfect_week', title: 'PERFECT WEEK', desc: 'Get 7 consecutive days with 90%+ score.', icon: 'fa-solid fa-crown', unlocked: false },
    { id: 'winter_legend', title: 'WINTER WARRIOR', desc: 'Complete the entire 90-day challenge.', icon: 'fa-solid fa-snowflake', unlocked: false }
];

/* APPLICATION STATE */
let state = {
    settings: {
        name: 'Challenger',
        startDate: '2026-08-31',
        duration: 90,
        waterTarget: 3.0,
        stepTarget: 8000,
        studyTarget: 4.0,
        readingTarget: 30,
        sleepTarget: 7.5
    },
    dailyRecords: {},
    habits: DEFAULT_HABITS,
    goals: [],
    journal: [],
    achievements: DEFAULT_ACHIEVEMENTS,
    xp: 0
};

let charts = {};
let currentAnalyticsRange = 7;

/* INITIALIZATION & STORAGE */
function initApp() {
    loadData();
    setupNavigation();
    setupEventListeners();
    updateDashboard();
    renderCalendarHeatmap();
    renderHabitsPage();
    renderGoalsPage();
    renderJournalPage();
    renderAchievementsPage();
    populateSettingsForm();
    
    // Set checkin date to today by default
    const todayStr = getTodayDateString();
    const dateInput = document.getElementById('checkin-date-input');
    if (dateInput && !dateInput.value) {
        dateInput.value = todayStr;
        loadCheckinDataForDate(todayStr);
    }

    // Set journal date default
    const journalDateInput = document.getElementById('journal-date');
    if (journalDateInput && !journalDateInput.value) {
        journalDateInput.value = todayStr;
    }

    // Set goal deadline default
    const goalDeadlineInput = document.getElementById('goal-deadline');
    if (goalDeadlineInput && !goalDeadlineInput.value) {
        goalDeadlineInput.value = todayStr;
    }
}

function loadData() {
    try {
        const settings = localStorage.getItem(STORAGE_KEYS.SETTINGS);
        if (settings) state.settings = JSON.parse(settings);

        const records = localStorage.getItem(STORAGE_KEYS.RECORDS);
        if (records) state.dailyRecords = JSON.parse(records);

        const habits = localStorage.getItem(STORAGE_KEYS.HABITS);
        if (habits) state.habits = JSON.parse(habits);

        const goals = localStorage.getItem(STORAGE_KEYS.GOALS);
        if (goals) state.goals = JSON.parse(goals);

        const journal = localStorage.getItem(STORAGE_KEYS.JOURNAL);
        if (journal) state.journal = JSON.parse(journal);

        const achievements = localStorage.getItem(STORAGE_KEYS.ACHIEVEMENTS);
        if (achievements) state.achievements = JSON.parse(achievements);

        const xp = localStorage.getItem(STORAGE_KEYS.XP);
        if (xp !== null) state.xp = parseInt(xp, 10);
    } catch (e) {
        console.error("Error loading from LocalStorage", e);
        showToast("Error loading saved data.", "error");
    }
}

function saveData() {
    try {
        localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(state.settings));
        localStorage.setItem(STORAGE_KEYS.RECORDS, JSON.stringify(state.dailyRecords));
        localStorage.setItem(STORAGE_KEYS.HABITS, JSON.stringify(state.habits));
        localStorage.setItem(STORAGE_KEYS.GOALS, JSON.stringify(state.goals));
        localStorage.setItem(STORAGE_KEYS.JOURNAL, JSON.stringify(state.journal));
        localStorage.setItem(STORAGE_KEYS.ACHIEVEMENTS, JSON.stringify(state.achievements));
        localStorage.setItem(STORAGE_KEYS.XP, state.xp.toString());
    } catch (e) {
        console.error("Error saving to LocalStorage", e);
        showToast("Error saving data.", "error");
    }
}

function getTodayDateString() {
    const d = new Date();
    return d.toISOString().split('T')[0];
}

function formatDateDisplay(dateStr) {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateStr + 'T00:00:00').toLocaleDateString(undefined, options);
}

/* NAVIGATION SYSTEM */
function setupNavigation() {
    const navItems = document.querySelectorAll('.nav-item, .mobile-nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const target = item.getAttribute('data-target');
            switchPage(target);
        });
    });

    // Handle hash change
    window.addEventListener('hashchange', () => {
        const hash = window.location.hash.substring(1);
        if (hash) switchPage(hash);
    });

    const initialHash = window.location.hash.substring(1);
    if (initialHash) switchPage(initialHash);
}

function switchPage(pageId) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.nav-item, .mobile-nav-item').forEach(n => n.classList.remove('active'));

    const targetPage = document.getElementById(`${pageId}-page`);
    if (targetPage) {
        targetPage.classList.add('active');
        window.location.hash = pageId;
    }

    document.querySelectorAll(`[data-target="${pageId}"]`).forEach(n => n.classList.add('active'));

    // Refresh specific page renderings
    if (pageId === 'analytics') {
        renderAnalytics(currentAnalyticsRange);
    } else if (pageId === 'dashboard') {
        updateDashboard();
    }
}

/* EVENT LISTENERS SETUP */
function setupEventListeners() {
    // Range sliders live value update
    setupRangeInput('mood-range', 'mood-val');
    setupRangeInput('energy-range', 'energy-val');
    setupRangeInput('stress-range', 'stress-val');
    setupRangeInput('day-rating', 'day-rating-val');

    // Check-in Form submit
    const checkinForm = document.getElementById('checkin-form');
    if (checkinForm) {
        checkinForm.addEventListener('submit', handleCheckinSubmit);
    }

    const checkinDateInput = document.getElementById('checkin-date-input');
    if (checkinDateInput) {
        checkinDateInput.addEventListener('change', (e) => {
            loadCheckinDataForDate(e.target.value);
        });
    }

    // Modals handlers
    setupModal('habit-modal', 'open-add-habit-modal', 'habit-form', handleHabitFormSubmit);
    setupModal('goal-modal', 'open-add-goal-modal', 'goal-form', handleGoalFormSubmit);
    setupModal('journal-modal', 'open-add-journal-modal', 'journal-form', handleJournalFormSubmit);
    setupResetModal();

    // Analytics range buttons
    document.querySelectorAll('.range-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.range-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            currentAnalyticsRange = parseInt(e.target.getAttribute('data-range'), 10);
            renderAnalytics(currentAnalyticsRange);
        });
    });

    // Goals filter buttons
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            renderGoalsPage(e.target.getAttribute('data-filter'));
        });
    });

    // Journal Search
    const journalSearch = document.getElementById('journal-search-input');
    if (journalSearch) {
        journalSearch.addEventListener('input', (e) => {
            renderJournalPage(e.target.value);
        });
    }

    // Settings Form
    const settingsForm = document.getElementById('settings-form');
    if (settingsForm) {
        settingsForm.addEventListener('submit', handleSettingsSubmit);
    }

    // Data management buttons
    document.getElementById('btn-export-data').addEventListener('click', exportDataJson);
    document.getElementById('btn-import-file').addEventListener('change', importDataJson);
    document.getElementById('btn-demo-data').addEventListener('click', generateDemoData);
}

function setupRangeInput(rangeId, spanId) {
    const range = document.getElementById(rangeId);
    const span = document.getElementById(spanId);
    if (range && span) {
        range.addEventListener('input', () => {
            span.textContent = range.value;
        });
    }
}

function setupModal(modalId, openBtnId, formId, submitCallback) {
    const modal = document.getElementById(modalId);
    const openBtn = document.getElementById(openBtnId);
    if (openBtn) {
        openBtn.addEventListener('click', () => {
            if (formId) {
                const form = document.getElementById(formId);
                if (form) form.reset();
                const editId = form.querySelector('[id$="-edit-id"]');
                if (editId) editId.value = '';
                const modalTitle = modal.querySelector('h3');
                if (modalTitle && modalTitle.id.includes('habit')) modalTitle.textContent = 'Add Custom Habit';
                if (modalTitle && modalTitle.id.includes('goal')) modalTitle.textContent = 'Create New Goal';
                if (modalTitle && modalTitle.id.includes('journal')) modalTitle.textContent = 'New Journal Entry';
            }
            modal.classList.add('active');
        });
    }

    modal.querySelectorAll('.close-modal').forEach(btn => {
        btn.addEventListener('click', () => {
            modal.classList.remove('active');
        });
    });

    if (formId && submitCallback) {
        const form = document.getElementById(formId);
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            submitCallback(form);
            modal.classList.remove('active');
        });
    }
}

function setupResetModal() {
    const modal = document.getElementById('reset-modal');
    const resetBtn = document.getElementById('btn-reset-data');
    resetBtn.addEventListener('click', () => modal.classList.add('active'));

    modal.querySelectorAll('.close-modal').forEach(btn => {
        btn.addEventListener('click', () => modal.classList.remove('active'));
    });

    document.getElementById('confirm-reset-btn').addEventListener('click', () => {
        localStorage.clear();
        location.reload();
    });
}

/* 1. DASHBOARD LOGIC */
function updateDashboard() {
    const today = getTodayDateString();
    const startDate = new Date(state.settings.startDate + 'T00:00:00');
    const todayDate = new Date(today + 'T00:00:00');
    const diffTime = todayDate - startDate;
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;
    const currentDay = Math.max(1, Math.min(diffDays, state.settings.duration));

    // Update Hero
    document.getElementById('hero-day-num').textContent = currentDay;
    document.getElementById('hero-total-days').textContent = state.settings.duration;
    document.getElementById('hero-xp').textContent = state.xp;
    
    const rank = calculateRankTitle(state.xp);
    document.getElementById('hero-rank').textContent = rank;
    document.getElementById('hero-subtitle').textContent = `Day ${currentDay} of ${state.settings.duration} • Forge your ultimate self through relentless discipline.`;

    const progressPct = Math.round((currentDay / state.settings.duration) * 100);
    const progressDeg = Math.round((progressPct / 100) * 360);
    const circleProg = document.getElementById('hero-circular-progress');
    if (circleProg) {
        circleProg.style.setProperty('--progress', `${progressDeg}deg`);
        document.getElementById('hero-progress-pct').textContent = `${progressPct}%`;
    }

    // Motivational Quote based on day
    const quoteIndex = (currentDay - 1) % MOTIVATIONAL_QUOTES.length;
    const dailyQuoteObj = MOTIVATIONAL_QUOTES[quoteIndex];
    document.getElementById('daily-quote').textContent = `"${dailyQuoteObj.quote}"`;
    document.getElementById('quote-author').textContent = `— ${dailyQuoteObj.author}`;

    // Header Greeting & Streak
    const currentStreak = calculateCurrentStreak();
    document.getElementById('header-streak-count').textContent = currentStreak;
    document.getElementById('dash-current-streak').textContent = `${currentStreak} Days`;
    document.getElementById('dash-best-streak').textContent = `${calculateBestStreak()} Days`;
    document.getElementById('dash-total-xp').textContent = `${state.xp} XP`;

    // Next level info
    const nextLevelXP = getNextLevelXP(state.xp);
    document.getElementById('dash-next-level').textContent = `Next Lvl: ${nextLevelXP} XP`;

    // Sidebar XP
    document.getElementById('sidebar-level').textContent = `Lvl ${calculateLevel(state.xp)}`;
    const currentLevelBase = getLevelBaseXP(calculateLevel(state.xp));
    const nextBase = getNextLevelXP(state.xp);
    const xpInLevel = state.xp - currentLevelBase;
    const xpNeededInLevel = nextBase - currentLevelBase;
    const levelProgressPct = xpNeededInLevel > 0 ? Math.min(100, Math.round((xpInLevel / xpNeededInLevel) * 100)) : 100;
    document.getElementById('sidebar-xp-bar').style.width = `${levelProgressPct}%`;
    document.getElementById('sidebar-xp-text').textContent = `${state.xp} / ${nextBase} XP`;

    // Today's score & record
    const todayRecord = state.dailyRecords[today];
    const todayScore = todayRecord ? todayRecord.score : 0;
    document.getElementById('dash-today-score').textContent = `${Math.round(todayScore)} / 100`;
    
    const statusBadge = document.getElementById('dash-score-status');
    statusBadge.textContent = getScoreCategory(todayScore);
    statusBadge.className = `badge-status ${getScoreBadgeClass(todayScore)}`;

    // Today's habit summary list in dashboard
    renderDashboardHabitsList(todayRecord);
}

function renderDashboardHabitsList(record) {
    const container = document.getElementById('dash-habits-list');
    if (!container) return;
    container.innerHTML = '';

    state.habits.slice(0, 5).forEach(habit => {
        const isCompleted = record && record.habits && record.habits[habit.id];
        const item = document.createElement('div');
        item.className = 'habit-status-item';
        item.innerHTML = `
            <div class="habit-status-left">
                <i class="${habit.icon}"></i>
                <span>${habit.name}</span>
            </div>
            <div class="habit-status-right">
                ${isCompleted ? '<span class="text-success"><i class="fa-solid fa-circle-check"></i> Completed</span>' : '<span class="text-muted"><i class="fa-regular fa-circle"></i> Pending</span>'}
            </div>
        `;
        container.appendChild(item);
    });
}

/* 2. DAILY CHECK-IN LOGIC */
function loadCheckinDataForDate(dateStr) {
    const record = state.dailyRecords[dateStr];
    const badge = document.getElementById('checkin-status-badge');
    
    if (record) {
        badge.textContent = 'Editing Existing Entry';
        badge.className = 'status-indicator-tag bg-warning-glow';
        
        document.getElementById('sleep-duration').value = record.sleep || '';
        document.getElementById('bed-time').value = record.bedTime || '';
        document.getElementById('wake-time').value = record.wakeTime || '';
        document.getElementById('workout-completed').checked = !!record.workoutCompleted;
        document.getElementById('workout-duration').value = record.workoutDuration || '';
        document.getElementById('step-count').value = record.steps || '';
        document.getElementById('water-intake').value = record.water || '';
        document.getElementById('study-duration').value = record.study || '';
        document.getElementById('reading-duration').value = record.reading || '';
        document.getElementById('meditation-duration').value = record.meditation || '';
        document.getElementById('no-junk-food').checked = record.noJunk !== false;
        document.getElementById('screen-time').value = record.screenTime || '';
        
        document.getElementById('mood-range').value = record.mood || 7;
        document.getElementById('mood-val').textContent = record.mood || 7;
        document.getElementById('energy-range').value = record.energy || 7;
        document.getElementById('energy-val').textContent = record.energy || 7;
        document.getElementById('stress-range').value = record.stress || 3;
        document.getElementById('stress-val').textContent = record.stress || 3;
        
        document.getElementById('ref-good').value = record.refGood || '';
        document.getElementById('ref-bad').value = record.refBad || '';
        document.getElementById('ref-win').value = record.refWin || '';
        document.getElementById('ref-priority').value = record.refPriority || '';
        document.getElementById('day-rating').value = record.dayRating || 8;
        document.getElementById('day-rating-val').textContent = record.dayRating || 8;
    } else {
        badge.textContent = 'New Entry for Date';
        badge.className = 'status-indicator-tag';
        document.getElementById('checkin-form').reset();
        document.getElementById('checkin-date-input').value = dateStr;
    }
}

function handleCheckinSubmit(e) {
    e.preventDefault();
    const dateStr = document.getElementById('checkin-date-input').value;
    if (!dateStr) {
        showToast('Please select a valid date.', 'error');
        return;
    }

    const sleep = parseFloat(document.getElementById('sleep-duration').value) || 0;
    const bedTime = document.getElementById('bed-time').value;
    const wakeTime = document.getElementById('wake-time').value;
    const workoutCompleted = document.getElementById('workout-completed').checked;
    const workoutDuration = parseFloat(document.getElementById('workout-duration').value) || 0;
    const steps = parseInt(document.getElementById('step-count').value, 10) || 0;
    const water = parseFloat(document.getElementById('water-intake').value) || 0;
    const study = parseFloat(document.getElementById('study-duration').value) || 0;
    const reading = parseInt(document.getElementById('reading-duration').value, 10) || 0;
    const meditation = parseInt(document.getElementById('meditation-duration').value, 10) || 0;
    const noJunk = document.getElementById('no-junk-food').checked;
    const screenTime = parseFloat(document.getElementById('screen-time').value) || 0;
    
    const mood = parseInt(document.getElementById('mood-range').value, 10);
    const energy = parseInt(document.getElementById('energy-range').value, 10);
    const stress = parseInt(document.getElementById('stress-range').value, 10);

    const refGood = document.getElementById('ref-good').value;
    const refBad = document.getElementById('ref-bad').value;
    const refWin = document.getElementById('ref-win').value;
    const refPriority = document.getElementById('ref-priority').value;
    const dayRating = parseInt(document.getElementById('day-rating').value, 10);

    // Map habit completions
    const habitsMap = {
        workout: workoutCompleted,
        study: study >= 2.0,
        reading: reading >= 20,
        meditation: meditation >= 10,
        water: water >= state.settings.waterTarget,
        steps: steps >= state.settings.stepTarget,
        sleep: sleep >= 7.0,
        junk: noJunk,
        screen: screenTime <= 2.0
    };

    // Calculate score & XP earned
    const scoreResult = calculateDailyScore({
        workoutCompleted,
        study,
        reading,
        water,
        sleep,
        steps,
        meditation,
        noJunk,
        screenTime
    });

    // Check if record already existed to manage XP delta properly
    const oldRecord = state.dailyRecords[dateStr];
    const oldXP = oldRecord ? oldRecord.xpEarned || 0 : 0;
    
    const xpEarned = calculateXPForMetrics({
        workoutCompleted,
        study,
        reading,
        meditation,
        water,
        steps,
        sleep,
        noJunk
    });

    // Update total XP
    state.xp = state.xp - oldXP + xpEarned;

    state.dailyRecords[dateStr] = {
        date: dateStr,
        sleep, bedTime, wakeTime,
        workoutCompleted, workoutDuration,
        steps, water, study, reading, meditation,
        noJunk, screenTime,
        mood, energy, stress,
        refGood, refBad, refWin, refPriority, dayRating,
        score: scoreResult.score,
        habits: habitsMap,
        xpEarned
    };

    saveData();
    updateDashboard();
    renderCalendarHeatmap();
    renderHabitsPage();
    checkAchievements();

    showToast(`Progress saved successfully! Score: ${Math.round(scoreResult.score)}/100 (+${xpEarned} XP)`, 'success');
    window.location.hash = '#dashboard';
}

/* 4. SCORING SYSTEM */
function calculateDailyScore(data) {
    let score = 0;
    // Weights: Workout=15, Study=15, Reading=10, Water=10, Sleep=15, Steps=10, Meditation=5, NoJunk=10, Screen=10
    
    // Workout (15%)
    if (data.workoutCompleted) score += 15;

    // Study (15%) - Target 4 hours
    const studyRatio = Math.min(1, data.study / state.settings.studyTarget);
    score += studyRatio * 15;

    // Reading (10%) - Target 30 mins
    const readingRatio = Math.min(1, data.reading / state.settings.readingTarget);
    score += readingRatio * 10;

    // Water (10%) - Target waterTarget
    const waterRatio = Math.min(1, data.water / state.settings.waterTarget);
    score += waterRatio * 10;

    // Sleep (15%) - 7 to 9 hours = full points
    if (data.sleep >= 7 && data.sleep <= 9.5) {
        score += 15;
    } else if (data.sleep > 0) {
        score += Math.max(0, 15 - Math.abs(data.sleep - 8) * 3);
    }

    // Steps (10%) - Target stepTarget
    const stepsRatio = Math.min(1, data.steps / state.settings.stepTarget);
    score += stepsRatio * 10;

    // Meditation (5%) - Target 10 mins
    if (data.meditation >= 10) score += 5;
    else score += (data.meditation / 10) * 5;

    // No Junk Food (10%)
    if (data.noJunk) score += 10;

    // Screen Time Control (10%) - under 2 hours full points
    if (data.screenTime <= 2.0) score += 10;
    else score += Math.max(0, 10 - (data.screenTime - 2.0) * 3);

    return { score: Math.min(100, Math.max(0, score)) };
}

function getScoreCategory(score) {
    if (score === 0) return 'No Data';
    if (score < 40) return 'Poor';
    if (score < 60) return 'Needs Work';
    if (score < 75) return 'Good';
    if (score < 90) return 'Great';
    return 'Elite';
}

function getScoreBadgeClass(score) {
    if (score === 0) return '';
    if (score < 40) return 'bg-warning-glow text-danger';
    if (score < 60) return 'bg-warning-glow text-warning';
    if (score < 75) return 'bg-info-glow text-secondary';
    if (score < 90) return 'bg-success-glow text-success';
    return 'bg-primary-glow text-primary';
}

/* 5. XP AND LEVEL SYSTEM */
function calculateXPForMetrics(m) {
    let xp = 0;
    if (m.workoutCompleted) xp += 30;
    xp += Math.floor(m.study * 20);
    if (m.reading >= 20) xp += 10;
    if (m.meditation >= 10) xp += 10;
    if (m.water >= state.settings.waterTarget) xp += 10;
    if (m.steps >= state.settings.stepTarget) xp += 15;
    if (m.sleep >= 7.0) xp += 15;
    if (m.noJunk) xp += 10;
    return xp;
}

function calculateLevel(xp) {
    if (xp < 100) return 1;
    if (xp < 250) return 2;
    if (xp < 450) return 3;
    if (xp < 700) return 4;
    if (xp < 1000) return 5;
    return Math.floor(5 + (xp - 1000) / 300) + 1;
}

function getLevelBaseXP(level) {
    if (level <= 1) return 0;
    if (level === 2) return 100;
    if (level === 3) return 250;
    if (level === 4) return 450;
    if (level === 5) return 700;
    if (level === 6) return 1000;
    return 1000 + (level - 6) * 300;
}

function getNextLevelXP(xp) {
    const lvl = calculateLevel(xp);
    if (lvl === 1) return 100;
    if (lvl === 2) return 250;
    if (lvl === 3) return 450;
    if (lvl === 4) return 700;
    if (lvl === 5) return 1000;
    return 1000 + (lvl - 5) * 300;
}

function calculateRankTitle(xp) {
    const lvl = calculateLevel(xp);
    if (lvl <= 2) return 'Beginner';
    if (lvl <= 4) return 'Focused';
    if (lvl <= 6) return 'Disciplined';
    if (lvl <= 9) return 'Warrior';
    if (lvl <= 14) return 'Elite';
    return 'Winter Legend';
}

/* 6. STREAK SYSTEM */
function calculateCurrentStreak() {
    let streak = 0;
    const today = new Date();
    
    for (let i = 0; i < 365; i++) {
        const d = new Date(today);
        d.setDate(today.getDate() - i);
        const dateStr = d.toISOString().split('T')[0];
        const record = state.dailyRecords[dateStr];
        
        // A day counts if score >= 60
        if (record && record.score >= 60) {
            streak++;
        } else if (i === 0) {
            // If today is not yet logged or < 60, don't break streak immediately if yesterday was good
            continue;
        } else {
            break;
        }
    }
    return streak;
}

function calculateBestStreak() {
    let maxStreak = 0;
    let current = 0;
    const sortedDates = Object.keys(state.dailyRecords).sort();
    
    sortedDates.forEach(dateStr => {
        if (state.dailyRecords[dateStr].score >= 60) {
            current++;
            if (current > maxStreak) maxStreak = current;
        } else {
            current = 0;
        }
    });
    return maxStreak;
}

/* 7. CALENDAR HEATMAP */
function renderCalendarHeatmap() {
    const container = document.getElementById('dash-heatmap');
    const largeContainer = document.getElementById('large-heatmap');
    if (!container && !largeContainer) return;

    const daysCount = 90;
    const htmlFrag = [];
    const today = new Date();

    for (let i = daysCount - 1; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(today.getDate() - i);
        const dateStr = d.toISOString().split('T')[0];
        const record = state.dailyRecords[dateStr];
        const score = record ? record.score : 0;

        let levelClass = 'level-0';
        if (score > 0 && score < 40) levelClass = 'level-1';
        else if (score >= 40 && score < 60) levelClass = 'level-2';
        else if (score >= 60 && score < 75) levelClass = 'level-3';
        else if (score >= 75 && score < 90) levelClass = 'level-4';
        else if (score >= 90) levelClass = 'level-5';

        htmlFrag.push(`<div class="heatmap-cell ${levelClass}" title="${dateStr}: Score ${Math.round(score)}" onclick="loadCheckinDataForDate('${dateStr}'); window.location.hash='#checkin';"></div>`);
    }

    if (container) container.innerHTML = htmlFrag.join('');
    if (largeContainer) largeContainer.innerHTML = htmlFrag.join('');
}

/* 3. HABIT TRACKER RENDER */
function renderHabitsPage() {
    const grid = document.getElementById('habits-grid');
    if (!grid) return;
    grid.innerHTML = '';

    const today = getTodayDateString();
    const todayRecord = state.dailyRecords[today] || { habits: {} };
    const todayHabits = todayRecord.habits || {};

    let completedCount = 0;

    state.habits.forEach(habit => {
        const isCompleted = !!todayHabits[habit.id];
        if (isCompleted) completedCount++;

        const card = document.createElement('div');
        card.className = 'habit-card glass';
        card.innerHTML = `
            <div class="habit-card-header">
                <div class="habit-title-area">
                    <div class="habit-icon-box"><i class="${habit.icon}"></i></div>
                    <div>
                        <h4>${habit.name}</h4>
                        <small>Reward: +${habit.xp} XP</small>
                    </div>
                </div>
                <button class="icon-btn" onclick="deleteHabit('${habit.id}')" title="Delete Habit"><i class="fa-solid fa-trash text-muted"></i></button>
            </div>
            <div class="habit-card-body">
                <div class="habit-streak-badge">
                    <i class="fa-solid fa-fire"></i> Active Routine
                </div>
                <button class="habit-check-btn ${isCompleted ? 'completed' : ''}" onclick="toggleHabitComplete('${habit.id}')">
                    <i class="fa-solid ${isCompleted ? 'fa-check' : 'fa-plus'}"></i>
                </button>
            </div>
        `;
        grid.appendChild(card);
    });

    const totalHabits = state.habits.length;
    const pct = totalHabits > 0 ? Math.round((completedCount / totalHabits) * 100) : 0;
    
    document.getElementById('habit-completion-pct').textContent = `${pct}%`;
    document.getElementById('habit-active-count').textContent = totalHabits;
    document.getElementById('habit-completed-today-count').textContent = `${completedCount} / ${totalHabits}`;
}

function toggleHabitComplete(habitId) {
    const today = getTodayDateString();
    if (!state.dailyRecords[today]) {
        state.dailyRecords[today] = { date: today, habits: {}, score: 0 };
    }
    if (!state.dailyRecords[today].habits) {
        state.dailyRecords[today].habits = {};
    }

    const currentStatus = !!state.dailyRecords[today].habits[habitId];
    state.dailyRecords[today].habits[habitId] = !currentStatus;

    // Recalculate score & XP
    const habitObj = state.habits.find(h => h.id === habitId);
    if (habitObj) {
        if (!currentStatus) state.xp += habitObj.xp;
        else state.xp = Math.max(0, state.xp - habitObj.xp);
    }

    // Quick score adjustment
    const rec = state.dailyRecords[today];
    const scoreRes = calculateDailyScore({
        workoutCompleted: rec.habits.workout,
        study: rec.study || (rec.habits.study ? 4 : 0),
        reading: rec.reading || (rec.habits.reading ? 30 : 0),
        water: rec.water || (rec.habits.water ? state.settings.waterTarget : 0),
        sleep: rec.sleep || (rec.habits.sleep ? 8 : 0),
        steps: rec.steps || (rec.habits.steps ? state.settings.stepTarget : 0),
        meditation: rec.meditation || (rec.habits.meditation ? 15 : 0),
        noJunk: rec.habits.junk !== false,
        screenTime: rec.screenTime || 1
    });
    rec.score = scoreRes.score;

    saveData();
    renderHabitsPage();
    updateDashboard();
    checkAchievements();
    showToast("Habit status updated!", "success");
}

function handleHabitFormSubmit(form) {
    const name = document.getElementById('habit-name').value;
    const icon = document.getElementById('habit-icon').value || 'fa-solid fa-check';
    const xp = parseInt(document.getElementById('habit-xp').value, 10) || 15;
    const id = 'habit_' + Date.now();

    state.habits.push({ id, name, icon, target: true, xp });
    saveData();
    renderHabitsPage();
    showToast("Custom habit added successfully!", "success");
}

function deleteHabit(habitId) {
    state.habits = state.habits.filter(h => h.id !== habitId);
    saveData();
    renderHabitsPage();
    showToast("Habit removed.", "info");
}

/* 8. ANALYTICS LOGIC */
function renderAnalytics(rangeDays) {
    const today = new Date();
    const labels = [];
    const scoreData = [];
    const sleepData = [];
    const studyData = [];
    const moodData = [];
    const prodData = [];

    let totalScoreSum = 0;
    let bestScore = 0;
    let totalWorkoutMins = 0;
    let totalStudyHrs = 0;
    let totalSleepHrs = 0;
    let totalMood = 0;
    let countRecords = 0;

    for (let i = rangeDays - 1; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(today.getDate() - i);
        const dateStr = d.toISOString().split('T')[0];
        const labelStr = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
        labels.push(labelStr);

        const rec = state.dailyRecords[dateStr];
        if (rec) {
            scoreData.push(rec.score || 0);
            sleepData.push(rec.sleep || 0);
            studyData.push(rec.study || 0);
            moodData.push(rec.mood || 5);
            prodData.push(rec.dayRating || 5);

            totalScoreSum += rec.score || 0;
            if ((rec.score || 0) > bestScore) bestScore = rec.score;
            totalWorkoutMins += rec.workoutDuration || (rec.workoutCompleted ? 45 : 0);
            totalStudyHrs += rec.study || 0;
            totalSleepHrs += rec.sleep || 0;
            totalMood += rec.mood || 5;
            countRecords++;
        } else {
            scoreData.push(0);
            sleepData.push(0);
            studyData.push(0);
            moodData.push(0);
            prodData.push(0);
        }
    }

    // Render Statistic numbers
    const avgScore = countRecords > 0 ? Math.round(totalScoreSum / countRecords) : 0;
    document.getElementById('stat-avg-score').textContent = avgScore;
    document.getElementById('stat-best-score').textContent = Math.round(bestScore);
    document.getElementById('stat-total-workout').textContent = `${totalWorkoutMins}m`;
    document.getElementById('stat-total-study').textContent = `${totalStudyHrs.toFixed(1)}h`;
    document.getElementById('stat-avg-sleep').textContent = countRecords > 0 ? `${(totalSleepHrs / countRecords).toFixed(1)}h` : '0h';
    
    const completedDaysCount = Object.values(state.dailyRecords).filter(r => r.score >= 60).length;
    const challengePct = Math.round((completedDaysCount / state.settings.duration) * 100);
    document.getElementById('stat-challenge-pct').textContent = `${challengePct}%`;

    // Render Charts using Chart.js
    renderChart('scoreChart', 'line', labels, scoreData, 'Daily Score', '#7C5CFF', true);
    renderChart('sleepChart', 'line', labels, sleepData, 'Sleep (Hours)', '#00D4FF', false);
    renderChart('studyChart', 'line', labels, studyData, 'Study (Hours)', '#22C55E', false);
    renderChart('moodChart', 'line', labels, moodData, 'Mood (1-10)', '#F59E0B', false);

    // Habit breakdown doughnut chart
    let habitCompletedCounts = { workout: 0, study: 0, reading: 0, water: 0, sleep: 0 };
    Object.values(state.dailyRecords).forEach(rec => {
        if (rec.habits) {
            if (rec.habits.workout) habitCompletedCounts.workout++;
            if (rec.habits.study) habitCompletedCounts.study++;
            if (rec.habits.reading) habitCompletedCounts.reading++;
            if (rec.habits.water) habitCompletedCounts.water++;
            if (rec.habits.sleep) habitCompletedCounts.sleep++;
        }
    });

    renderDoughnutChart('habitChart', ['Workout', 'Study', 'Reading', 'Water', 'Sleep'], [
        habitCompletedCounts.workout,
        habitCompletedCounts.study,
        habitCompletedCounts.reading,
        habitCompletedCounts.water,
        habitCompletedCounts.sleep
    ]);

    renderCalendarHeatmap();
}

function renderChart(canvasId, type, labels, data, labelName, color, isScore) {
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;

    if (charts[canvasId]) {
        charts[canvasId].destroy();
    }

    charts[canvasId] = new Chart(ctx, {
        type: type,
        data: {
            labels: labels,
            datasets: [{
                label: labelName,
                data: data,
                borderColor: color,
                backgroundColor: color + '33',
                borderWidth: 2,
                fill: true,
                tension: 0.3
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                y: {
                    beginAtZero: true,
                    max: isScore ? 100 : undefined,
                    grid: { color: 'rgba(255,255,255,0.05)' },
                    ticks: { color: '#94A3B8' }
                },
                x: {
                    grid: { display: false },
                    ticks: { color: '#94A3B8', maxTicksLimit: 8 }
                }
            }
        }
    });
}

function renderDoughnutChart(canvasId, labels, data) {
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;

    if (charts[canvasId]) {
        charts[canvasId].destroy();
    }

    charts[canvasId] = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: ['#7C5CFF', '#00D4FF', '#22C55E', '#F59E0B', '#EF4444'],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'bottom', labels: { color: '#F8FAFC', boxWidth: 12 } }
            }
        }
    });
}

/* 9. GOALS MANAGEMENT */
function renderGoalsPage(filter = 'all') {
    const container = document.getElementById('goals-container');
    if (!container) return;
    container.innerHTML = '';

    let filteredGoals = state.goals;
    if (filter === 'active') {
        filteredGoals = state.goals.filter(g => g.current < g.target);
    } else if (filter === 'completed') {
        filteredGoals = state.goals.filter(g => g.current >= g.target);
    }

    if (filteredGoals.length === 0) {
        container.innerHTML = `<p class="text-muted">No goals found in this view.</p>`;
        return;
    }

    filteredGoals.forEach(goal => {
        const pct = Math.min(100, Math.round((goal.current / goal.target) * 100));
        const isComplete = goal.current >= goal.target;

        const card = document.createElement('div');
        card.className = 'goal-card glass';
        card.innerHTML = `
            <div class="goal-header">
                <span class="goal-category-tag">${goal.category}</span>
                <div class="goal-actions">
                    <button class="icon-btn" onclick="incrementGoal('${goal.id}')" title="Increment Progress"><i class="fa-solid fa-plus text-success"></i></button>
                    <button class="icon-btn" onclick="deleteGoal('${goal.id}')" title="Delete Goal"><i class="fa-solid fa-trash text-muted"></i></button>
                </div>
            </div>
            <div class="goal-title">
                <h4>${goal.title}</h4>
                <p>${goal.description || ''}</p>
            </div>
            <div class="goal-progress-section">
                <div class="goal-progress-info">
                    <span>${goal.current} / ${goal.target} ${goal.unit}</span>
                    <span class="${isComplete ? 'text-success' : ''}">${pct}%</span>
                </div>
                <div class="progress-bar-container">
                    <div class="progress-fill" style="width: ${pct}%"></div>
                </div>
            </div>
            <div class="goal-footer">
                <span>Deadline: ${goal.deadline}</span>
                ${isComplete ? '<span class="text-success"><i class="fa-solid fa-trophy"></i> Completed</span>' : '<span>In Progress</span>'}
            </div>
        `;
        container.appendChild(card);
    });
}

function handleGoalFormSubmit(form) {
    const title = document.getElementById('goal-title').value;
    const category = document.getElementById('goal-category').value;
    const target = parseFloat(document.getElementById('goal-target').value);
    const current = parseFloat(document.getElementById('goal-current').value) || 0;
    const unit = document.getElementById('goal-unit').value;
    const deadline = document.getElementById('goal-deadline').value;
    const description = document.getElementById('goal-desc').value;
    const id = 'goal_' + Date.now();

    state.goals.push({ id, title, category, target, current, unit, deadline, description });
    saveData();
    renderGoalsPage();
    showToast("Goal created successfully!", "success");
}

function incrementGoal(goalId) {
    const goal = state.goals.find(g => g.id === goalId);
    if (goal) {
        goal.current = Math.min(goal.target, goal.current + 1);
        saveData();
        renderGoalsPage();
        showToast("Goal progress updated!", "success");
    }
}

function deleteGoal(goalId) {
    state.goals = state.goals.filter(g => g.id !== goalId);
    saveData();
    renderGoalsPage();
    showToast("Goal deleted.", "info");
}

/* 10. JOURNAL MANAGEMENT */
function renderJournalPage(searchTerm = '') {
    const container = document.getElementById('journal-container');
    if (!container) return;
    container.innerHTML = '';

    let entries = state.journal.sort((a, b) => new Date(b.date) - new Date(a.date));
    if (searchTerm.trim() !== '') {
        const term = searchTerm.toLowerCase();
        entries = entries.filter(e => e.title.toLowerCase().includes(term) || e.content.toLowerCase().includes(term));
    }

    if (entries.length === 0) {
        container.innerHTML = `<p class="text-muted">No journal entries found.</p>`;
        return;
    }

    entries.forEach(entry => {
        const card = document.createElement('div');
        card.className = 'journal-card glass';
        card.innerHTML = `
            <div class="journal-card-header">
                <div class="journal-meta">
                    <span class="journal-date"><i class="fa-solid fa-calendar"></i> ${formatDateDisplay(entry.date)}</span>
                    <span class="journal-mood-badge">${entry.mood}</span>
                </div>
                <button class="icon-btn" onclick="deleteJournal('${entry.id}')" title="Delete Entry"><i class="fa-solid fa-trash text-muted"></i></button>
            </div>
            <h3>${entry.title}</h3>
            <p>${entry.content}</p>
            ${(entry.win || entry.lesson) ? `
                <div class="journal-insights">
                    ${entry.win ? `<div><i class="fa-solid fa-trophy text-warning"></i> <strong>Win:</strong> ${entry.win}</div>` : ''}
                    ${entry.lesson ? `<div><i class="fa-solid fa-lightbulb text-secondary"></i> <strong>Lesson:</strong> ${entry.lesson}</div>` : ''}
                </div>
            ` : ''}
        `;
        container.appendChild(card);
    });
}

function handleJournalFormSubmit(form) {
    const date = document.getElementById('journal-date').value;
    const title = document.getElementById('journal-title').value;
    const mood = document.getElementById('journal-mood').value;
    const win = document.getElementById('journal-win').value;
    const lesson = document.getElementById('journal-lesson').value;
    const content = document.getElementById('journal-content').value;
    const id = 'journal_' + Date.now();

    state.journal.push({ id, date, title, mood, win, lesson, content });
    saveData();
    renderJournalPage();
    showToast("Journal entry saved successfully!", "success");
}

function deleteJournal(journalId) {
    state.journal = state.journal.filter(j => j.id !== journalId);
    saveData();
    renderJournalPage();
    showToast("Journal entry deleted.", "info");
}

/* 11. ACHIEVEMENTS SYSTEM */
function checkAchievements() {
    const currentStreak = calculateCurrentStreak();
    const recordsCount = Object.keys(state.dailyRecords).length;
    const totalWorkouts = Object.values(state.dailyRecords).filter(r => r.workoutCompleted).length;
    
    let totalReadingMins = 0;
    let sleepCount10 = 0;
    Object.values(state.dailyRecords).forEach(r => {
        totalReadingMins += r.reading || 0;
        if (r.sleep >= 7.0) sleepCount10++;
    });

    state.achievements.forEach(ach => {
        if (ach.unlocked) return;

        let unlock = false;
        if (ach.id === 'first_step' && recordsCount >= 1) unlock = true;
        if (ach.id === 'streak_7' && currentStreak >= 7) unlock = true;
        if (ach.id === 'streak_14' && currentStreak >= 14) unlock = true;
        if (ach.id === 'streak_30' && currentStreak >= 30) unlock = true;
        if (ach.id === 'xp_1000' && state.xp >= 1000) unlock = true;
        if (ach.id === 'fitness_20' && totalWorkouts >= 20) unlock = true;
        if (ach.id === 'bookworm' && totalReadingMins >= 500) unlock = true;
        if (ach.id === 'early_grinder' && sleepCount10 >= 10) unlock = true;
        if (ach.id === 'winter_legend' && currentStreak >= state.settings.duration) unlock = true;

        if (unlock) {
            ach.unlocked = true;
            showToast(`🏆 Achievement Unlocked: ${ach.title}!`, 'success');
        }
    });

    saveData();
    renderAchievementsPage();
}

function renderAchievementsPage() {
    const container = document.getElementById('achievements-container');
    if (!container) return;
    container.innerHTML = '';

    let unlockedCount = 0;

    state.achievements.forEach(ach => {
        if (ach.unlocked) unlockedCount++;

        const card = document.createElement('div');
        card.className = `achievement-card glass ${ach.unlocked ? 'unlocked' : ''}`;
        card.innerHTML = `
            <div class="achievement-icon"><i class="${ach.icon}"></i></div>
            <div class="achievement-details">
                <h4>${ach.title}</h4>
                <p>${ach.desc}</p>
            </div>
        `;
        container.appendChild(card);
    });

    const total = state.achievements.length;
    document.getElementById('achievement-unlocked-count').textContent = `${unlockedCount} / ${total}`;
    const pct = Math.round((unlockedCount / total) * 100);
    document.getElementById('achievement-progress-bar').style.width = `${pct}%`;
}

/* 12. SETTINGS & DATA MANAGEMENT */
function populateSettingsForm() {
    document.getElementById('settings-name').value = state.settings.name;
    document.getElementById('settings-start-date').value = state.settings.startDate;
    document.getElementById('settings-duration').value = state.settings.duration;
    document.getElementById('settings-water').value = state.settings.waterTarget;
    document.getElementById('settings-steps').value = state.settings.stepTarget;
    document.getElementById('settings-study').value = state.settings.studyTarget;
    document.getElementById('settings-reading').value = state.settings.readingTarget;
    document.getElementById('settings-sleep').value = state.settings.sleepTarget;
}

function handleSettingsSubmit(e) {
    e.preventDefault();
    state.settings.name = document.getElementById('settings-name').value;
    state.settings.startDate = document.getElementById('settings-start-date').value;
    state.settings.duration = parseInt(document.getElementById('settings-duration').value, 10);
    state.settings.waterTarget = parseFloat(document.getElementById('settings-water').value);
    state.settings.stepTarget = parseInt(document.getElementById('settings-steps').value, 10);
    state.settings.studyTarget = parseFloat(document.getElementById('settings-study').value);
    state.settings.readingTarget = parseInt(document.getElementById('settings-reading').value, 10);
    state.settings.sleepTarget = parseFloat(document.getElementById('settings-sleep').value);

    saveData();
    updateDashboard();
    showToast("Settings updated successfully!", "success");
}

function exportDataJson() {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `winter_arc_backup_${getTodayDateString()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showToast("Data exported successfully!", "success");
}

function importDataJson(e) {
    const fileReader = new FileReader();
    if (e.target.files[0]) {
        fileReader.readAsText(e.target.files[0], "UTF-8");
        fileReader.onload = (event) => {
            try {
                const parsed = JSON.parse(event.target.result);
                if (parsed && parsed.settings) {
                    state = parsed;
                    saveData();
                    location.reload();
                } else {
                    showToast("Invalid backup file format.", "error");
                }
            } catch (err) {
                showToast("Error parsing JSON file.", "error");
            }
        };
    }
}

function generateDemoData() {
    const today = new Date();
    state.dailyRecords = {};
    let demoXP = 0;

    for (let i = 30; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(today.getDate() - i);
        const dateStr = d.toISOString().split('T')[0];

        const workoutCompleted = Math.random() > 0.2;
        const study = +(Math.random() * 4 + 2).toFixed(1);
        const reading = Math.floor(Math.random() * 30 + 15);
        const sleep = +(Math.random() * 2 + 7).toFixed(1);
        const steps = Math.floor(Math.random() * 4000 + 7000);
        const water = +(Math.random() * 1 + 2.5).toFixed(1);
        const meditation = Math.floor(Math.random() * 15 + 5);
        const noJunk = Math.random() > 0.3;
        const screenTime = +(Math.random() * 2 + 1).toFixed(1);

        const scoreRes = calculateDailyScore({ workoutCompleted, study, reading, water, sleep, steps, meditation, noJunk, screenTime });
        const xp = calculateXPForMetrics({ workoutCompleted, study, reading, meditation, water, steps, sleep, noJunk });
        demoXP += xp;

        state.dailyRecords[dateStr] = {
            date: dateStr,
            sleep, workoutCompleted, steps, water, study, reading, meditation, noJunk, screenTime,
            mood: Math.floor(Math.random() * 3 + 7),
            energy: Math.floor(Math.random() * 3 + 7),
            stress: Math.floor(Math.random() * 3 + 2),
            score: scoreRes.score,
            habits: { workout: workoutCompleted, study: true, reading: true, water: true, sleep: true, steps: true, junk: noJunk },
            xpEarned: xp
        };
    }

    state.xp = demoXP;
    state.goals = [
        { id: 'g1', title: 'Lose 5 kg', category: 'Fitness', target: 5, current: 4, unit: 'kg', deadline: '2026-11-30', description: 'Lean down for winter.' },
        { id: 'g2', title: 'Read 10 Books', category: 'Reading', target: 10, current: 7, unit: 'books', deadline: '2026-11-30', description: 'Mental expansion.' }
    ];
    state.journal = [
        { id: 'j1', date: getTodayDateString(), title: 'Unshakable Focus', mood: '🔥 On Fire', win: 'Completed 5 hours of deep work', lesson: 'Wake up earlier for best results', content: 'Today was an absolute masterclass in discipline. Pushed through all friction.' }
    ];

    saveData();
    location.reload();
    showToast("30-Day Demo data generated successfully!", "success");
}

/* 14. NOTIFICATION SYSTEM */
function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    let icon = 'fa-solid fa-circle-info';
    if (type === 'success') icon = 'fa-solid fa-circle-check';
    if (type === 'warning') icon = 'fa-solid fa-triangle-exclamation';
    if (type === 'error') icon = 'fa-solid fa-circle-xmark';

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<i class="${icon}"></i> <span>${message}</span>`;
    
    container.appendChild(toast);
    setTimeout(() => {
        toast.remove();
    }, 3000);
}

// Run application on load
window.addEventListener('DOMContentLoaded', initApp);