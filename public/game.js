const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const levelElement = document.getElementById('level');
const targetElement = document.getElementById('target');
const livesElement = document.getElementById('lives');
const comboElement = document.getElementById('combo');
const comboStat = document.getElementById('comboStat');

const startScreen = document.getElementById('startScreen');
const gameOverScreen = document.getElementById('gameOverScreen');
const levelCompleteScreen = document.getElementById('levelCompleteScreen');
const pauseScreen = document.getElementById('pauseScreen');
const editorScreen = document.getElementById('editorScreen');
const knowledgeScreen = document.getElementById('knowledgeScreen');

const startBtn = document.getElementById('startBtn');
const restartBtn = document.getElementById('restartBtn');
const nextLevelBtn = document.getElementById('nextLevelBtn');
const resumeBtn = document.getElementById('resumeBtn');
const editorBtn = document.getElementById('editorBtn');
const knowledgeBtn = document.getElementById('knowledgeBtn');
const quitBtn = document.getElementById('quitBtn');
const backToMenuBtn = document.getElementById('backToMenuBtn');
const backToMenuBtn2 = document.getElementById('backToMenuBtn2');
const closeEditorBtn = document.getElementById('closeEditorBtn');
const closeKnowledgeBtn = document.getElementById('closeKnowledgeBtn');
const saveLevelBtn = document.getElementById('saveLevelBtn');
const loadLevelBtn = document.getElementById('loadLevelBtn');
const testLevelBtn = document.getElementById('testLevelBtn');

const playerNameInput = document.getElementById('playerName');
const leaderboardList = document.getElementById('leaderboardList');

const CANVAS_WIDTH = canvas.width;
const CANVAS_HEIGHT = canvas.height;

const GARBAGE_TYPES = [
    { name: 'plastic_bottle', emoji: '🍶', points: 10, color: '#4a90d9', width: 30, height: 40, rarity: 'common' },
    { name: 'plastic_bag', emoji: '🛍️', points: 15, color: '#e57373', width: 40, height: 35, rarity: 'common' },
    { name: 'can', emoji: '🥫', points: 20, color: '#ff9800', width: 35, height: 35, rarity: 'uncommon' },
    { name: 'fishing_net', emoji: '🕸️', points: 25, color: '#9c27b0', width: 50, height: 30, rarity: 'uncommon' },
    { name: 'straw', emoji: '🥤', points: 5, color: '#795548', width: 15, height: 40, rarity: 'common' },
    { name: 'glass_bottle', emoji: '🍾', points: 30, color: '#81c784', width: 35, height: 45, rarity: 'rare' },
    { name: 'tire', emoji: '🛞', points: 50, color: '#455a64', width: 55, height: 55, rarity: 'rare' }
];

const CREATURE_TYPES = [
    { 
        name: 'fish', 
        emoji: '🐟', 
        penalty: -20, 
        color: '#26a69a', 
        width: 40, 
        height: 30,
        behavior: 'wobble',
        description: '小鱼喜欢在水中左右摇摆游动',
        rarity: 'common'
    },
    { 
        name: 'turtle', 
        emoji: '🐢', 
        penalty: -30, 
        color: '#66bb6a', 
        width: 50, 
        height: 40,
        behavior: 'slow',
        description: '海龟游得很慢但很危险',
        rarity: 'uncommon'
    },
    { 
        name: 'octopus', 
        emoji: '🐙', 
        penalty: -25, 
        color: '#ab47bc', 
        width: 45, 
        height: 40,
        behavior: 'zigzag',
        description: '章鱼会走之字形',
        rarity: 'uncommon'
    },
    { 
        name: 'dolphin', 
        emoji: '🐬', 
        penalty: -50, 
        color: '#42a5f5', 
        width: 60, 
        height: 35,
        behavior: 'fast',
        description: '海豚游得非常快',
        rarity: 'rare'
    },
    { 
        name: 'seal', 
        emoji: '🦭', 
        penalty: -40, 
        color: '#78909c', 
        width: 55, 
        height: 45,
        behavior: 'chase',
        description: '海豹会试图靠近潜水员',
        rarity: 'rare'
    },
    { 
        name: 'jellyfish', 
        emoji: '🪼', 
        penalty: -35, 
        color: '#ce93d8', 
        width: 35, 
        height: 40,
        behavior: 'float',
        description: '水母上下浮动',
        rarity: 'common'
    }
];

const POWERUP_TYPES = [
    { 
        name: 'speed_net', 
        emoji: '🌐', 
        color: '#4caf50', 
        width: 35, 
        height: 35,
        duration: 10000,
        effect: 'speed_boost',
        value: 1.5,
        description: '网兜加速：移动速度提升50%'
    },
    { 
        name: 'magnet', 
        emoji: '🧲', 
        color: '#ff5722', 
        width: 35, 
        height: 35,
        duration: 8000,
        effect: 'magnet',
        value: 150,
        description: '磁铁：自动吸引附近的垃圾'
    },
    { 
        name: 'shield', 
        emoji: '🛡️', 
        color: '#2196f3', 
        width: 35, 
        height: 35,
        duration: 15000,
        effect: 'shield',
        value: 1,
        description: '护盾：免疫一次生物碰撞'
    },
    { 
        name: 'double_score', 
        emoji: '⭐', 
        color: '#ffc107', 
        width: 35, 
        height: 35,
        duration: 12000,
        effect: 'double_score',
        value: 2,
        description: '双倍得分：收集垃圾获得双倍分数'
    }
];

const OCEAN_KNOWLEDGE = {
    garbage: [
        { title: '塑料瓶的危害', content: '一个塑料瓶需要约450年才能完全降解。每年有超过800万吨塑料进入海洋，对海洋生态系统造成严重破坏。' },
        { title: '塑料袋的危险', content: '塑料袋经常被海洋生物误食。至少260多种海洋生物曾被记录误食塑料，包括海龟、海豹和鲸鱼。' },
        { title: '渔网幽灵捕捞', content: '废弃的渔网每年导致大量海洋生物死亡。这些渔网在水中持续捕鱼，造成持续的生态破坏。' },
        { title: '海洋垃圾数量', content: '全球海洋中有超过5万亿件塑料垃圾漂浮在海洋中，总重量超过25万吨。' }
    ],
    creatures: [
        { title: '海龟保护', content: '世界上7种海龟中有6种被列为濒危或受威胁物种。塑料污染是它们最大的威胁之一。' },
        { title: '珊瑚礁生态', content: '珊瑚礁虽然只占海洋表面的0.1%，但为超过25%的海洋物种提供栖息地。' },
        { title: '蓝鲸危机', content: '蓝鲸是地球上最大的动物，体重可达200吨。但它们也可能被船只和渔网威胁。' },
        { title: '水母爆发', content: '气候变化和富营养化导致水母数量增加，这可能是生态失衡的迹象。' }
    ],
    protection: [
        { title: '减少塑料使用', content: '每个人每天减少一个塑料瓶，一年可以减少365个塑料瓶。' },
        { title: '参与清洁活动', content: '每年有数百万人参与海滩清洁活动，帮助清除数千吨垃圾。' },
        { title: '可持续选择', content: '选择可持续的海鲜来源，支持可持续捕捞实践。' },
        { title: '海洋保护区', content: '目前只有约7%的海洋受到保护，科学家建议保护至少30%的海洋。' }
    ],
    facts: [
        { title: '海洋覆盖', content: '海洋覆盖地球表面的71%，包含地球97%的水资源。' },
        { title: '海洋生物', content: '海洋中生活着约23万种已知物种，但科学家认为还有更多未被发现的物种。' },
        { title: '氧气来源', content: '地球上约50%到85%的氧气来自海洋浮游生物。' },
        { title: '气候调节', content: '海洋吸收了约30%的人类产生的二氧化碳，帮助调节全球气候。' }
    ]
};

const DAILY_CHALLENGES = [
    { id: 1, text: '收集50个塑料瓶', target: 50, type: 'collect_type', targetItem: 'plastic_bottle', reward: 100 },
    { id: 2, text: '达到300分', target: 300, type: 'score', reward: 150 },
    { id: 3, text: '通过3关', target: 3, type: 'levels', reward: 200 },
    { id: 4, text: '不触碰生物到达200分', target: 200, type: 'no_hit_score', reward: 120 },
    { id: 5, text: '收集10个渔网', target: 10, type: 'collect_type', targetItem: 'fishing_net', reward: 150 },
    { id: 6, text: '连续收集20个垃圾', target: 20, type: 'combo', reward: 100 },
    { id: 7, text: '收集3个道具', target: 3, type: 'powerups', reward: 80 }
];

let gameState = {
    score: 0,
    level: 1,
    targetScore: 100,
    lives: 3,
    isPlaying: false,
    isPaused: false,
    playerName: '潜水员',
    scoreSaved: false,
    combo: 0,
    maxCombo: 0,
    lastCollectTime: 0,
    customLevel: null,
    testMode: false
};

let player = {
    x: CANVAS_WIDTH / 2,
    y: CANVAS_HEIGHT - 80,
    width: 50,
    height: 60,
    speed: 8,
    baseSpeed: 8,
    dx: 0,
    prevX: CANVAS_WIDTH / 2,
    hasShield: false
};

let fallingObjects = [];
let particles = [];
let lastGarbageTime = 0;
let lastCreatureTime = 0;
let lastPowerupTime = 0;

const keys = {
    left: false,
    right: false
};

let mobileControls = {
    leftBtn: null,
    rightBtn: null,
    leftActive: false,
    rightActive: false
};

let activePowerups = {
    speed_boost: { active: false, endTime: 0 },
    magnet: { active: false, endTime: 0 },
    shield: { active: false, count: 0 },
    double_score: { active: false, endTime: 0 }
};

let powerupBar = document.getElementById('powerupBar');
let powerupStat = document.getElementById('powerupStat');
let powerupLabel = document.getElementById('powerupLabel');
let powerupTimerElement = document.getElementById('powerupTimer');

let editorState = {
    level: 1,
    targetScore: 100,
    lives: 3,
    garbageWeights: {},
    creatureWeights: {},
    powerupChance: 0.1
};

let dailyChallenge = null;
let dailyProgress = 0;

let collectStats = {
    plastic_bottle: 0,
    plastic_bag: 0,
    can: 0,
    fishing_net: 0,
    straw: 0,
    glass_bottle: 0,
    tire: 0,
    levels: 0,
    creatures: 0,
    powerups: 0
};

document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        keys.left = true;
    }
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        keys.right = true;
    }
    if (e.key === ' ' || e.key === 'Space') {
        e.preventDefault();
        if (gameState.isPlaying && !gameState.isPaused) {
            pauseGame();
        } else if (gameState.isPlaying && gameState.isPaused) {
            resumeGame();
        }
    }
    if (e.key === 'Escape') {
        if (gameState.isPlaying && !gameState.isPaused) {
            pauseGame();
        }
    }
});

document.addEventListener('keyup', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        keys.left = false;
    }
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        keys.right = false;
    }
});

window.addEventListener('beforeunload', (e) => {
    if (gameState.isPlaying && gameState.score > 0 && !gameState.scoreSaved) {
        savePendingScore();
    }
});

function savePendingScore() {
    const pendingScore = {
        playerName: gameState.playerName,
        score: gameState.score,
        level: gameState.level,
        date: new Date().toISOString()
    };
    localStorage.setItem('pendingGameScore', JSON.stringify(pendingScore));
}

async function syncPendingScores() {
    const pending = localStorage.getItem('pendingGameScore');
    if (pending) {
        try {
            const data = JSON.parse(pending);
            await fetch('/api/scores', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });
            localStorage.removeItem('pendingGameScore');
        } catch (error) {
            console.error('Failed to sync pending score:', error);
        }
    }
}

function getTodayKey() {
    const today = new Date();
    return `${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`;
}

function initDailyChallenge() {
    const todayKey = getTodayKey();
    const savedChallenge = localStorage.getItem('dailyChallenge');
    
    if (savedChallenge) {
        const data = JSON.parse(savedChallenge);
        if (data.date === todayKey) {
            dailyChallenge = data.challenge;
            dailyProgress = data.progress || 0;
        }
    }
    
    if (!dailyChallenge) {
        const randomIndex = Math.floor(Math.random() * DAILY_CHALLENGES.length);
        dailyChallenge = { ...DAILY_CHALLENGES[randomIndex] };
        dailyProgress = 0;
        saveDailyChallenge();
    }
    
    updateDailyChallengeUI();
}

function saveDailyChallenge() {
    localStorage.setItem('dailyChallenge', JSON.stringify({
        date: getTodayKey(),
        challenge: dailyChallenge,
        progress: dailyProgress
    }));
}

function updateDailyChallengeUI() {
    const challengeText = document.getElementById('dailyChallengeText');
    const challengeProgress = document.getElementById('dailyChallengeProgress');
    
    if (dailyChallenge) {
        challengeText.textContent = dailyChallenge.text;
        
        if (dailyProgress > 0) {
            challengeProgress.style.display = 'block';
            const percentage = Math.min((dailyProgress / dailyChallenge.target) * 100, 100);
            challengeProgress.textContent = `进度: ${dailyProgress}/${dailyChallenge.target} (${Math.floor(percentage)}%)`;
        }
    }
}

function updateDailyProgress(type, value = 1) {
    if (!dailyChallenge) return;
    
    switch (dailyChallenge.type) {
        case 'score':
            if (type === 'score') {
                dailyProgress = Math.max(dailyProgress, value);
            }
            break;
        case 'levels':
            if (type === 'level_complete') {
                dailyProgress++;
            }
            break;
        case 'collect_type':
            if (type === dailyChallenge.targetItem) {
                dailyProgress += value;
            }
            break;
        case 'combo':
            if (type === 'combo') {
                dailyProgress = Math.max(dailyProgress, value);
            }
            break;
        case 'powerups':
            if (type === 'powerup') {
                dailyProgress += value;
            }
            break;
    }
    
    saveDailyChallenge();
    updateDailyChallengeUI();
}

startBtn.addEventListener('click', startGame);
restartBtn.addEventListener('click', restartGame);
nextLevelBtn.addEventListener('click', nextLevel);
resumeBtn.addEventListener('click', resumeGame);
editorBtn.addEventListener('click', openEditor);
knowledgeBtn.addEventListener('click', openKnowledge);
quitBtn.addEventListener('click', quitGame);
backToMenuBtn.addEventListener('click', backToMenu);
backToMenuBtn2.addEventListener('click', backToMenu);
closeEditorBtn.addEventListener('click', closeEditor);
closeKnowledgeBtn.addEventListener('click', closeKnowledge);
saveLevelBtn.addEventListener('click', saveCustomLevel);
loadLevelBtn.addEventListener('click', loadCustomLevel);
testLevelBtn.addEventListener('click', testCustomLevel);

document.querySelectorAll('.knowledge-category').forEach(category => {
    category.addEventListener('click', () => {
        showKnowledgeContent(category.dataset.category);
    });
});

document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        loadLeaderboard(btn.dataset.tab);
    });
});

function startGame() {
    const name = playerNameInput.value.trim();
    if (name) {
        gameState.playerName = name;
    }
    
    resetGame();
    startScreen.classList.remove('active');
    gameState.isPlaying = true;
    gameState.scoreSaved = false;
    gameState.score = 0;
    gameLoop();
}

function restartGame() {
    resetGame();
    gameOverScreen.classList.remove('active');
    gameState.isPlaying = true;
    gameState.scoreSaved = false;
    gameLoop();
}

function nextLevel() {
    if (!gameState.testMode && gameState.customLevel) {
        closeEditor();
        return;
    }
    
    gameState.level++;
    gameState.targetScore = 100 * gameState.level;
    levelCompleteScreen.classList.remove('active');
    
    player.x = CANVAS_WIDTH / 2;
    player.prevX = CANVAS_WIDTH / 2;
    player.y = CANVAS_HEIGHT - 80;
    fallingObjects = [];
    particles = [];
    resetPowerups();
    
    updateUI();
    gameState.isPlaying = true;
    gameState.scoreSaved = false;
    gameLoop();
    
    updateDailyProgress('level_complete');
    showLevelKnowledge();
}

function resetGame() {
    gameState.score = 0;
    gameState.level = 1;
    gameState.targetScore = 100;
    gameState.lives = 3;
    gameState.isPlaying = false;
    gameState.isPaused = false;
    gameState.scoreSaved = false;
    gameState.combo = 0;
    gameState.maxCombo = 0;
    gameState.customLevel = null;
    gameState.testMode = false;
    
    player.x = CANVAS_WIDTH / 2;
    player.prevX = CANVAS_WIDTH / 2;
    player.y = CANVAS_HEIGHT - 80;
    player.dx = 0;
    player.speed = player.baseSpeed;
    player.hasShield = false;
    
    fallingObjects = [];
    particles = [];
    resetPowerups();
    resetCollectStats();
    
    updateUI();
}

function resetCollectStats() {
    Object.keys(collectStats).forEach(key => {
        collectStats[key] = 0;
    });
}

function resetPowerups() {
    activePowerups.speed_boost = { active: false, endTime: 0 };
    activePowerups.magnet = { active: false, endTime: 0 };
    activePowerups.shield = { active: false, count: 0 };
    activePowerups.double_score = { active: false, endTime: 0 };
    player.speed = player.baseSpeed;
    player.hasShield = false;
    
    if (powerupBar) {
        powerupBar.style.display = 'none';
    }
    if (powerupStat) {
        powerupStat.style.display = 'none';
    }
}

function pauseGame() {
    gameState.isPaused = true;
    pauseScreen.classList.add('active');
}

function resumeGame() {
    gameState.isPaused = false;
    pauseScreen.classList.remove('active');
    gameLoop();
}

function quitGame() {
    gameState.isPlaying = false;
    pauseScreen.classList.remove('active');
    saveScore();
    backToMenu();
}

function backToMenu() {
    gameState.isPlaying = false;
    gameOverScreen.classList.remove('active');
    levelCompleteScreen.classList.remove('active');
    startScreen.classList.add('active');
    loadLeaderboard();
}

function updateUI() {
    scoreElement.textContent = gameState.score;
    levelElement.textContent = gameState.level;
    targetElement.textContent = gameState.targetScore;
    livesElement.textContent = gameState.lives;
    
    if (comboStat) {
        if (gameState.combo >= 3) {
            comboStat.style.display = 'flex';
            comboElement.textContent = gameState.combo;
        } else {
            comboStat.style.display = 'none';
        }
    }
    
    updateDailyProgress('score', gameState.score);
}

function checkOverlap(obj1, obj2, padding = 10) {
    return !(obj1.x + obj1.width + padding < obj2.x ||
             obj2.x + obj2.width + padding < obj1.x ||
             obj1.y + obj1.height + padding < obj2.y ||
             obj2.y + obj2.height + padding < obj1.y);
}

function spawnGarbage() {
    const availableGarbage = getAvailableGarbage();
    if (availableGarbage.length === 0) return;
    
    const type = selectByRarity(availableGarbage);
    let x;
    let attempts = 0;
    const maxAttempts = 10;
    
    do {
        x = Math.random() * (CANVAS_WIDTH - type.width);
        attempts++;
    } while (attempts < maxAttempts && fallingObjects.some(obj => 
        checkOverlap({ x: x, y: -type.height, width: type.width, height: type.height }, obj)
    ));
    
    const speed = 1.5 + Math.random() * 1.5 + gameState.level * 0.3;
    
    fallingObjects.push({
        ...type,
        x: x,
        y: -type.height,
        speed: speed,
        type: 'garbage',
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.05
    });
}

function getAvailableGarbage() {
    if (gameState.customLevel && gameState.customLevel.garbageWeights) {
        const customTypes = [];
        const customWeights = gameState.customLevel.garbageWeights;
        GARBAGE_TYPES.forEach(g => {
            if (customWeights[g.name] !== false) {
                customTypes.push(g);
            }
        });
        return customTypes.length > 0 ? customTypes : GARBAGE_TYPES;
    }
    return GARBAGE_TYPES;
}

function selectByRarity(types) {
    const weighted = [];
    types.forEach(type => {
        let weight = 1;
        if (type.rarity === 'rare') weight = 0.3;
        else if (type.rarity === 'uncommon') weight = 0.6;
        
        for (let i = 0; i < Math.floor(weight * 10); i++) {
            weighted.push(type);
        }
    });
    
    return weighted[Math.floor(Math.random() * weighted.length)];
}

function spawnCreature() {
    const availableCreatures = getAvailableCreatures();
    if (availableCreatures.length === 0) return;
    
    const type = selectByRarity(availableCreatures);
    let x;
    let attempts = 0;
    const maxAttempts = 10;
    
    do {
        x = Math.random() * (CANVAS_WIDTH - type.width);
        attempts++;
    } while (attempts < maxAttempts && fallingObjects.some(obj => 
        checkOverlap({ x: x, y: -type.height, width: type.width, height: type.height }, obj)
    ));
    
    const speed = getCreatureBaseSpeed(type);
    
    fallingObjects.push({
        ...type,
        x: x,
        y: -type.height,
        speed: speed,
        type: 'creature',
        behavior: type.behavior,
        rotation: 0,
        rotationSpeed: 0,
        wobble: Math.random() * Math.PI * 2,
        wobbleSpeed: 0.02 + Math.random() * 0.02,
        zigzagPhase: 0,
        zigzagDir: 1,
        floatPhase: Math.random() * Math.PI * 2
    });
}

function getAvailableCreatures() {
    if (gameState.customLevel && gameState.customLevel.creatureWeights) {
        const custom = [];
        const customWeights = gameState.customLevel.creatureWeights;
        CREATURE_TYPES.forEach(c => {
            if (customWeights[c.name] !== false) {
                custom.push(c);
            }
        });
        return custom.length > 0 ? custom : CREATURE_TYPES;
    }
    return CREATURE_TYPES;
}

function getCreatureBaseSpeed(type) {
    let baseSpeed = 1 + Math.random() * 1 + gameState.level * 0.2;
    
    if (type.behavior === 'fast') {
        baseSpeed *= 1.5;
    } else if (type.behavior === 'slow') {
        baseSpeed *= 0.6;
    }
    
    return baseSpeed;
}

function spawnPowerup() {
    const type = POWERUP_TYPES[Math.floor(Math.random() * POWERUP_TYPES.length)];
    let x;
    let attempts = 0;
    const maxAttempts = 5;
    
    do {
        x = Math.random() * (CANVAS_WIDTH - type.width);
        attempts++;
    } while (attempts < maxAttempts && fallingObjects.some(obj => 
        checkOverlap({ x: x, y: -type.height, width: type.width, height: type.height }, obj)
    ));
    
    fallingObjects.push({
        ...type,
        x: x,
        y: -type.height,
        speed: 2 + Math.random(),
        type: 'powerup',
        rotation: 0,
        rotationSpeed: 0.02,
        glow: 0
    });
}

function applyCreatureBehavior(obj) {
    switch (obj.behavior) {
        case 'wobble':
            obj.wobble += obj.wobbleSpeed;
            obj.x += Math.sin(obj.wobble) * 2;
            break;
            
        case 'zigzag':
            obj.zigzagPhase += 0.05;
            if (Math.sin(obj.zigzagPhase) > 0.8) {
                obj.x += obj.zigzagDir * 3;
            }
            if (Math.sin(obj.zigzagPhase) < -0.8) {
                obj.x -= obj.zigzagDir * 3;
            }
            break;
            
        case 'chase':
            const dx = (player.x + player.width / 2) - (obj.x + obj.width / 2);
            obj.x += Math.sign(dx) * 0.5;
            break;
            
        case 'float':
            obj.floatPhase += 0.03;
            obj.wobble = obj.floatPhase;
            break;
            
        case 'fast':
            break;
            
        case 'slow':
            break;
    }
}

function createParticles(x, y, color, count = 10) {
    for (let i = 0; i < count; i++) {
        particles.push({
            x: x,
            y: y,
            vx: (Math.random() - 0.5) * 8,
            vy: (Math.random() - 0.5) * 8,
            life: 1,
            color: color,
            size: 3 + Math.random() * 4
        });
    }
}

function checkCollision(obj1, obj2) {
    return obj1.x < obj2.x + obj2.width &&
           obj1.x + obj1.width > obj2.x &&
           obj1.y < obj2.y + obj2.height &&
           obj1.y + obj1.height > obj2.y;
}

function checkSweptCollision(player, obj) {
    const minX = Math.min(player.prevX, player.x);
    const maxX = Math.max(player.prevX + player.width, player.x + player.width);
    
    const sweptPlayer = {
        x: minX,
        y: player.y,
        width: maxX - minX,
        height: player.height
    };
    
    return checkCollision(sweptPlayer, obj);
}

function updatePlayer() {
    player.prevX = player.x;
    
    const leftActive = keys.left || mobileControls.leftActive;
    const rightActive = keys.right || mobileControls.rightActive;
    
    if (leftActive) {
        player.dx = -player.speed;
    } else if (rightActive) {
        player.dx = player.speed;
    } else {
        player.dx = 0;
    }
    
    player.x += player.dx;
    
    if (player.x < 0) player.x = 0;
    if (player.x + player.width > CANVAS_WIDTH) player.x = CANVAS_WIDTH - player.width;
}

function updatePowerups() {
    const now = Date.now();
    
    if (activePowerups.speed_boost.active && now > activePowerups.speed_boost.endTime) {
        activePowerups.speed_boost.active = false;
        player.speed = player.baseSpeed;
        updatePowerupUI();
    }
    
    if (activePowerups.magnet.active && now > activePowerups.magnet.endTime) {
        activePowerups.magnet.active = false;
        updatePowerupUI();
    }
    
    if (activePowerups.double_score.active && now > activePowerups.double_score.endTime) {
        activePowerups.double_score.active = false;
        updatePowerupUI();
    }
    
    if (activePowerups.magnet.active) {
        fallingObjects.forEach(obj => {
            if (obj.type === 'garbage') {
                const dx = (player.x + player.width / 2) - (obj.x + obj.width / 2);
                const dy = (player.y + player.height / 2) - (obj.y + obj.height / 2);
                const dist = Math.sqrt(dx * dx + dy * dy);
                
                if (dist < 150 && dist > 0) {
                    obj.x += (dx / dist) * 3;
                    obj.y += (dy / dist) * 2;
                }
            }
        });
    }
}

function updatePowerupUI() {
    let anyActive = false;
    if (powerupBar) {
        powerupBar.style.display = 'none';
    }
    
    if (activePowerups.speed_boost.active) {
        anyActive = true;
        if (powerupBar) {
            powerupBar.style.display = 'flex';
        }
        const remaining = Math.ceil((activePowerups.speed_boost.endTime - Date.now()) / 1000);
        const speedNetTimer = document.getElementById('speedNetTimer');
        if (speedNetTimer) {
            speedNetTimer.textContent = `${remaining}s`;
        }
    }
    
    if (powerupStat && powerupLabel) {
        if (anyActive) {
            powerupStat.style.display = 'flex';
            powerupLabel.textContent = '道具激活';
        } else {
            powerupStat.style.display = 'none';
        }
    }
}

function activatePowerup(powerupType) {
    const powerup = POWERUP_TYPES.find(p => p.name === powerupType);
    if (!powerup) return;
    
    const now = Date.now();
    
    switch (powerup.effect) {
        case 'speed_boost':
            activePowerups.speed_boost = {
                active: true,
                endTime: now + powerup.duration
            };
            player.speed = player.baseSpeed * powerup.value;
            break;
            
        case 'magnet':
            activePowerups.magnet = {
                active: true,
                endTime: now + powerup.duration
            };
            break;
            
        case 'shield':
            activePowerups.shield = {
                active: true,
                count: powerup.value
            };
            player.hasShield = true;
            break;
            
        case 'double_score':
            activePowerups.double_score = {
                active: true,
                endTime: now + powerup.duration
            };
            break;
    }
    
    createParticles(player.x + player.width / 2, player.y + player.height / 2, powerup.color, 20);
    updatePowerupUI();
    collectStats.powerups++;
    updateDailyProgress('powerup');
}

function updateFallingObjects() {
    const now = Date.now();
    
    const garbageInterval = Math.max(800 - gameState.level * 100, 400);
    const creatureInterval = Math.max(2000 - gameState.level * 150, 1000);
    const powerupInterval = 15000;
    
    if (now - lastGarbageTime > garbageInterval) {
        spawnGarbage();
        lastGarbageTime = now;
    }
    
    if (now - lastCreatureTime > creatureInterval) {
        spawnCreature();
        lastCreatureTime = now;
    }
    
    const powerupChance = gameState.customLevel ? 
        (gameState.customLevel.powerupChance || 0.1) : 0.1;
    
    if (now - lastPowerupTime > powerupInterval) {
        if (Math.random() < powerupChance) {
            spawnPowerup();
        }
        lastPowerupTime = now;
    }
    
    for (let i = fallingObjects.length - 1; i >= 0; i--) {
        const obj = fallingObjects[i];
        obj.y += obj.speed;
        
        if (obj.type === 'creature') {
            applyCreatureBehavior(obj);
        }
        
        if (obj.type === 'garbage' || obj.type === 'powerup') {
            obj.rotation += obj.rotationSpeed;
        }
        
        if (obj.type === 'powerup') {
            obj.glow += 0.1;
        }
        
        const collided = checkSweptCollision(player, obj);
        
        if (collided) {
            if (obj.type === 'garbage') {
                let points = obj.points;
                if (activePowerups.double_score.active) {
                    points *= 2;
                }
                gameState.score += points;
                
                const nowTime = Date.now();
                if (nowTime - gameState.lastCollectTime < 2000) {
                    gameState.combo++;
                    gameState.maxCombo = Math.max(gameState.maxCombo, gameState.combo);
                    updateDailyProgress('combo', gameState.combo);
                } else {
                    gameState.combo = 1;
                }
                gameState.lastCollectTime = nowTime;
                
                if (gameState.combo >= 5) {
                    gameState.score += gameState.combo * 2;
                }
                
                if (collectStats[obj.name] !== undefined) {
                    collectStats[obj.name]++;
                }
                updateDailyProgress(obj.name);
                
                createParticles(obj.x + obj.width / 2, obj.y + obj.height / 2, obj.color, 15);
                
            } else if (obj.type === 'creature') {
                
                if (activePowerups.shield.active && activePowerups.shield.count > 0) {
                    activePowerups.shield.count--;
                    if (activePowerups.shield.count <= 0) {
                        activePowerups.shield.active = false;
                        player.hasShield = false;
                    }
                    createParticles(obj.x + obj.width / 2, obj.y + obj.height / 2, '#2196f3', 20);
                } else {
                    gameState.score += obj.penalty;
                    gameState.lives--;
                    gameState.combo = 0;
                    
                    createParticles(obj.x + obj.width / 2, obj.y + obj.height / 2, '#ff5252', 20);
                    
                    if (gameState.score < 0) gameState.score = 0;
                }
                
            } else if (obj.type === 'powerup') {
                activatePowerup(obj.name);
                createParticles(obj.x + obj.width / 2, obj.y + obj.height / 2, obj.color, 25);
            }
            
            fallingObjects.splice(i, 1);
            updateUI();
            
            if (gameState.lives <= 0) {
                gameOver();
                return;
            }
            
            if (gameState.score >= gameState.targetScore) {
                levelComplete();
                return;
            }
        }
        
        if (obj.y > CANVAS_HEIGHT) {
            if (obj.type === 'garbage') {
                gameState.score -= 5;
                gameState.combo = 0;
                if (gameState.score < 0) gameState.score = 0;
                updateUI();
            }
            fallingObjects.splice(i, 1);
        }
    }
}

function updateParticles() {
    for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.2;
        p.life -= 0.03;
        
        if (p.life <= 0) {
            particles.splice(i, 1);
        }
    }
}

function drawBackground() {
    const gradient = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
    gradient.addColorStop(0, '#87ceeb');
    gradient.addColorStop(0.3, '#4169e1');
    gradient.addColorStop(0.6, '#2c5282');
    gradient.addColorStop(1, '#1e3a5f');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    for (let i = 0; i < 20; i++) {
        const x = (Date.now() / 50 + i * 50) % (CANVAS_WIDTH + 20) - 10;
        const y = Math.sin(Date.now() / 1000 + i) * 20 + 100 + i * 25;
        ctx.beginPath();
        ctx.arc(x, y, 3 + Math.sin(Date.now() / 500 + i) * 1, 0, Math.PI * 2);
        ctx.fill();
    }
    
    ctx.fillStyle = '#1a2d3c';
    ctx.beginPath();
    ctx.moveTo(0, CANVAS_HEIGHT);
    for (let x = 0; x <= CANVAS_WIDTH; x += 20) {
        const y = CANVAS_HEIGHT - 30 + Math.sin(x * 0.05) * 15;
        ctx.lineTo(x, y);
    }
    ctx.lineTo(CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.closePath();
    ctx.fill();
}

function drawPlayer() {
    ctx.save();
    ctx.translate(player.x + player.width / 2, player.y + player.height / 2);
    
    if (player.hasShield) {
        ctx.beginPath();
        ctx.arc(0, 0, 40, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(33, 150, 243, 0.5)';
        ctx.lineWidth = 3;
        ctx.stroke();
    }
    
    if (activePowerups.speed_boost.active) {
        ctx.globalAlpha = 0.3;
        ctx.fillStyle = '#4caf50';
        for (let i = 0; i < 3; i++) {
            ctx.beginPath();
            ctx.arc(-20 - i * 15, 10 + i * 5, 5, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalAlpha = 1;
    }
    
    ctx.fillStyle = '#2c3e50';
    ctx.beginPath();
    ctx.ellipse(0, 5, 18, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = '#e74c3c';
    ctx.beginPath();
    ctx.arc(0, -15, 14, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = '#3498db';
    ctx.beginPath();
    ctx.ellipse(0, -18, 10, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = '#95a5a6';
    ctx.fillRect(-10, -28, 20, 8);
    
    ctx.fillStyle = '#e74c3c';
    ctx.beginPath();
    ctx.ellipse(-20, 0, 8, 12, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(20, 0, 8, 12, -0.3, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.strokeStyle = '#7f8c8d';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(10, -20);
    ctx.quadraticCurveTo(35, -35, 30, 10);
    ctx.stroke();
    
    ctx.restore();
}

function drawFallingObject(obj) {
    ctx.save();
    ctx.translate(obj.x + obj.width / 2, obj.y + obj.height / 2);
    ctx.rotate(obj.rotation);
    
    if (obj.type === 'powerup') {
        ctx.shadowBlur = 15;
        ctx.shadowColor = obj.color;
    }
    
    ctx.font = `${Math.min(obj.width, obj.height) * 1.2}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(obj.emoji, 0, 0);
    
    ctx.restore();
}

function drawParticles() {
    particles.forEach(p => {
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
        ctx.fill();
    });
    ctx.globalAlpha = 1;
}

function gameOver() {
    gameState.isPlaying = false;
    document.getElementById('finalScore').textContent = `得分：${gameState.score}`;
    document.getElementById('finalLevel').textContent = `关卡：${gameState.level}`;
    
    const rewardBox = document.getElementById('challengeReward');
    if (dailyChallenge && dailyProgress >= dailyChallenge.target) {
        rewardBox.style.display = 'block';
        rewardBox.innerHTML = `<p>🎁 每日挑战完成！奖励 ${dailyChallenge.reward} 分！</p>`;
        gameState.score += dailyChallenge.reward;
        dailyProgress = 0;
        saveDailyChallenge();
    } else {
        rewardBox.style.display = 'none';
    }
    
    gameOverScreen.classList.add('active');
    saveScore();
    loadLeaderboard();
}

function levelComplete() {
    gameState.isPlaying = false;
    document.getElementById('levelScore').textContent = `得分：${gameState.score}`;
    
    levelCompleteScreen.classList.add('active');
    saveScore();
    loadLeaderboard();
}

function showLevelKnowledge() {
    const knowledgeDiv = document.getElementById('levelKnowledge');
    const categories = ['garbage', 'creatures', 'protection', 'facts'];
    const randomCategory = categories[Math.floor(Math.random() * categories.length)];
    const knowledgeList = OCEAN_KNOWLEDGE[randomCategory];
    const randomKnowledge = knowledgeList[Math.floor(Math.random() * knowledgeList.length)];
    
    if (knowledgeDiv) {
        knowledgeDiv.style.display = 'block';
        knowledgeDiv.innerHTML = `
            <h4>💡 海洋小知识</h4>
            <p><strong>${randomKnowledge.title}</strong></p>
            <p>${randomKnowledge.content}</p>
        `;
    }
}

async function saveScore() {
    if (gameState.scoreSaved || gameState.score <= 0) return;
    
    try {
        const response = await fetch('/api/scores', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                playerName: gameState.playerName,
                score: gameState.score,
                level: gameState.level,
                date: new Date().toISOString()
            })
        });
        
        if (response.ok) {
            gameState.scoreSaved = true;
            localStorage.removeItem('pendingGameScore');
        } else {
            savePendingScore();
        }
    } catch (error) {
        console.error('Failed to save score:', error);
        savePendingScore();
    }
}

async function loadLeaderboard(tab = 'all') {
    try {
        await syncPendingScores();
        
        const response = await fetch('/api/scores');
        let scores = await response.json();
        
        const now = new Date();
        const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const weekStart = new Date(now);
        weekStart.setDate(weekStart.getDate() - weekStart.getDay());
        
        if (tab === 'today') {
            scores = scores.filter(s => new Date(s.date) >= todayStart);
        } else if (tab === 'week') {
            scores = scores.filter(s => new Date(s.date) >= weekStart);
        }
        
        scores.sort((a, b) => b.score - a.score);
        scores = scores.slice(0, 10);
        
        if (scores.length === 0) {
            leaderboardList.innerHTML = '<li>暂无记录</li>';
            return;
        }
        
        leaderboardList.innerHTML = scores.map((entry, index) => {
            return `<li><span>${index + 1}. ${entry.playerName}</span><span>${entry.score}分 (L${entry.level})</span></li>`;
        }).join('');
    } catch (error) {
        leaderboardList.innerHTML = '<li>加载失败</li>';
        console.error('Failed to load leaderboard:', error);
    }
}

function createMobileControls() {
    if (mobileControls.leftBtn) return;
    
    const container = document.createElement('div');
    container.className = 'mobile-controls';
    container.id = 'mobileControls';
    
    const leftBtn = document.createElement('button');
    leftBtn.className = 'mobile-btn left-btn';
    leftBtn.textContent = '⬅️';
    
    const rightBtn = document.createElement('button');
    rightBtn.className = 'mobile-btn right-btn';
    rightBtn.textContent = '➡️';
    
    const handleStart = (btn, type) => {
        return (e) => {
            e.preventDefault();
            if (type === 'left') {
                mobileControls.leftActive = true;
            } else {
                mobileControls.rightActive = true;
            }
            btn.classList.add('active');
        };
    };
    
    const handleEnd = (btn, type) => {
        return (e) => {
            e.preventDefault();
            if (type === 'left') {
                mobileControls.leftActive = false;
            } else {
                mobileControls.rightActive = false;
            }
            btn.classList.remove('active');
        };
    };
    
    leftBtn.addEventListener('touchstart', handleStart(leftBtn, 'left'), { passive: false });
    leftBtn.addEventListener('touchend', handleEnd(leftBtn, 'left'), { passive: false });
    leftBtn.addEventListener('touchcancel', handleEnd(leftBtn, 'left'), { passive: false });
    leftBtn.addEventListener('mousedown', handleStart(leftBtn, 'left'));
    leftBtn.addEventListener('mouseup', handleEnd(leftBtn, 'left'));
    leftBtn.addEventListener('mouseleave', handleEnd(leftBtn, 'left'));
    
    rightBtn.addEventListener('touchstart', handleStart(rightBtn, 'right'), { passive: false });
    rightBtn.addEventListener('touchend', handleEnd(rightBtn, 'right'), { passive: false });
    rightBtn.addEventListener('touchcancel', handleEnd(rightBtn, 'right'), { passive: false });
    rightBtn.addEventListener('mousedown', handleStart(rightBtn, 'right'));
    rightBtn.addEventListener('mouseup', handleEnd(rightBtn, 'right'));
    rightBtn.addEventListener('mouseleave', handleEnd(rightBtn, 'right'));
    
    container.appendChild(leftBtn);
    container.appendChild(rightBtn);
    document.body.appendChild(container);
    
    mobileControls.leftBtn = leftBtn;
    mobileControls.rightBtn = rightBtn;
}

function isMobileDevice() {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
           (navigator.maxTouchPoints > 0 && window.innerWidth < 1024);
}

function openEditor() {
    startScreen.classList.remove('active');
    editorScreen.classList.add('active');
    initEditor();
}

function closeEditor() {
    editorScreen.classList.remove('active');
    startScreen.classList.add('active');
    gameState.customLevel = null;
    gameState.testMode = false;
}

function initEditor() {
    const garbageList = document.getElementById('editorGarbageList');
    const creatureList = document.getElementById('editorCreatureList');
    const powerupList = document.getElementById('editorPowerupList');
    
    if (!garbageList || !creatureList || !powerupList) return;
    
    garbageList.innerHTML = '';
    creatureList.innerHTML = '';
    powerupList.innerHTML = '';
    
    GARBAGE_TYPES.forEach(g => {
        const div = document.createElement('div');
        div.className = 'editor-item';
        div.innerHTML = `
            <label>
                <input type="checkbox" data-type="garbage" data-name="${g.name}" checked>
                <span>${g.emoji} ${g.name} (+${g.points}分)</span>
            </label>
        `;
        garbageList.appendChild(div);
    });
    
    CREATURE_TYPES.forEach(c => {
        const div = document.createElement('div');
        div.className = 'editor-item';
        div.innerHTML = `
            <label>
                <input type="checkbox" data-type="creature" data-name="${c.name}" checked>
                <span>${c.emoji} ${c.name} (${c.penalty}分)</span>
            </label>
        `;
        creatureList.appendChild(div);
    });
    
    const powerupDiv = document.createElement('div');
    powerupDiv.className = 'editor-item';
    powerupDiv.innerHTML = `
        <label>
            <input type="checkbox" id="powerupEnabled" checked>
            <span>启用道具</span>
        </label>
        <input type="range" id="powerupChance" min="0" max="100" value="10">
        <span id="powerupChanceValue">10%</span>
    `;
    powerupList.appendChild(powerupDiv);
    
    const chanceSlider = document.getElementById('powerupChance');
    const chanceValue = document.getElementById('powerupChanceValue');
    if (chanceSlider && chanceValue) {
        chanceSlider.addEventListener('input', (e) => {
            chanceValue.textContent = `${e.target.value}%`;
        });
    }
    
    const editorLevel = document.getElementById('editorLevel');
    const editorTarget = document.getElementById('editorTarget');
    const editorLives = document.getElementById('editorLives');
    
    if (editorLevel) editorLevel.value = 1;
    if (editorTarget) editorTarget.value = 100;
    if (editorLives) editorLives.value = 3;
    
    updateEditorPreview();
}

function updateEditorPreview() {
    const previewCanvas = document.getElementById('editorCanvas');
    const editorStats = document.getElementById('editorStats');
    if (!previewCanvas || !editorStats) return;
    
    const pctx = previewCanvas.getContext('2d');
    
    const gradient = pctx.createLinearGradient(0, 0, 0, 300);
    gradient.addColorStop(0, '#87ceeb');
    gradient.addColorStop(0.3, '#4169e1');
    gradient.addColorStop(1, '#1e3a5f');
    pctx.fillStyle = gradient;
    pctx.fillRect(0, 0, 400, 300);
    
    const editorLevel = document.getElementById('editorLevel');
    const editorTarget = document.getElementById('editorTarget');
    const editorLives = document.getElementById('editorLives');
    
    const level = editorLevel ? parseInt(editorLevel.value) : 1;
    const target = editorTarget ? parseInt(editorTarget.value) : 100;
    const lives = editorLives ? parseInt(editorLives.value) : 3;
    
    let garbageCount = 0;
    let creatureCount = 0;
    
    const garbageCheckboxes = document.querySelectorAll('#editorGarbageList input[type="checkbox"]');
    garbageCheckboxes.forEach(cb => {
        if (cb.checked) garbageCount++;
    });
    
    const creatureCheckboxes = document.querySelectorAll('#editorCreatureList input[type="checkbox"]');
    creatureCheckboxes.forEach(cb => {
        if (cb.checked) creatureCount++;
    });
    
    editorStats.innerHTML = `
        关卡: ${level} | 目标: ${target} | 生命: ${lives}<br>
        垃圾类型: ${garbageCount} | 生物类型: ${creatureCount}
    `;
}

function saveCustomLevel() {
    const garbageWeights = {};
    const creatureWeights = {};
    
    document.querySelectorAll('#editorGarbageList input[type="checkbox"]').forEach(cb => {
        garbageWeights[cb.dataset.name] = cb.checked;
    });
    
    document.querySelectorAll('#editorCreatureList input[type="checkbox"]').forEach(cb => {
        creatureWeights[cb.dataset.name] = cb.checked;
    });
    
    const editorLevel = document.getElementById('editorLevel');
    const editorTarget = document.getElementById('editorTarget');
    const editorLives = document.getElementById('editorLives');
    const powerupChance = document.getElementById('powerupChance');
    
    const customLevel = {
        level: editorLevel ? parseInt(editorLevel.value) : 1,
        targetScore: editorTarget ? parseInt(editorTarget.value) : 100,
        lives: editorLives ? parseInt(editorLives.value) : 3,
        garbageWeights,
        creatureWeights,
        powerupChance: powerupChance ? parseInt(powerupChance.value) / 100 : 0.1
    };
    
    localStorage.setItem('customLevel', JSON.stringify(customLevel));
    alert('关卡已保存！');
}

function loadCustomLevel() {
    const saved = localStorage.getItem('customLevel');
    if (saved) {
        const customLevel = JSON.parse(saved);
        
        const editorLevel = document.getElementById('editorLevel');
        const editorTarget = document.getElementById('editorTarget');
        const editorLives = document.getElementById('editorLives');
        const powerupChance = document.getElementById('powerupChance');
        const powerupChanceValue = document.getElementById('powerupChanceValue');
        
        if (editorLevel) editorLevel.value = customLevel.level;
        if (editorTarget) editorTarget.value = customLevel.targetScore;
        if (editorLives) editorLives.value = customLevel.lives;
        
        if (powerupChance && powerupChanceValue) {
            powerupChance.value = customLevel.powerupChance * 100;
            powerupChanceValue.textContent = `${customLevel.powerupChance * 100}%`;
        }
        
        Object.keys(customLevel.garbageWeights).forEach(name => {
            const cb = document.querySelector(`#editorGarbageList input[data-name="${name}"]`);
            if (cb) cb.checked = customLevel.garbageWeights[name];
        });
        
        Object.keys(customLevel.creatureWeights).forEach(name => {
            const cb = document.querySelector(`#editorCreatureList input[data-name="${name}"]`);
            if (cb) cb.checked = customLevel.creatureWeights[name];
        });
        
        updateEditorPreview();
        alert('关卡已加载！');
    } else {
        alert('没有保存的自定义关卡');
    }
}

function testCustomLevel() {
    const garbageWeights = {};
    const creatureWeights = {};
    
    document.querySelectorAll('#editorGarbageList input[type="checkbox"]').forEach(cb => {
        garbageWeights[cb.dataset.name] = cb.checked;
    });
    
    document.querySelectorAll('#editorCreatureList input[type="checkbox"]').forEach(cb => {
        creatureWeights[cb.dataset.name] = cb.checked;
    });
    
    const editorLevel = document.getElementById('editorLevel');
    const editorTarget = document.getElementById('editorTarget');
    const editorLives = document.getElementById('editorLives');
    const powerupChance = document.getElementById('powerupChance');
    
    gameState.customLevel = {
        level: editorLevel ? parseInt(editorLevel.value) : 1,
        targetScore: editorTarget ? parseInt(editorTarget.value) : 100,
        lives: editorLives ? parseInt(editorLives.value) : 3,
        garbageWeights,
        creatureWeights,
        powerupChance: powerupChance ? parseInt(powerupChance.value) / 100 : 0.1
    };
    
    gameState.testMode = true;
    
    resetGame();
    gameState.level = gameState.customLevel.level;
    gameState.targetScore = gameState.customLevel.targetScore;
    gameState.lives = gameState.customLevel.lives;
    
    editorScreen.classList.remove('active');
    gameState.isPlaying = true;
    gameState.scoreSaved = false;
    updateUI();
    gameLoop();
}

function openKnowledge() {
    startScreen.classList.remove('active');
    knowledgeScreen.classList.add('active');
}

function closeKnowledge() {
    knowledgeScreen.classList.remove('active');
    startScreen.classList.add('active');
}

function showKnowledgeContent(category) {
    const contentDiv = document.getElementById('knowledgeContent');
    if (!contentDiv) return;
    
    const items = OCEAN_KNOWLEDGE[category] || [];
    
    let html = '<h2>';
    
    switch (category) {
        case 'garbage': html += '🗑️ 海洋垃圾知识'; break;
        case 'creatures': html += '🐟 海洋生物知识'; break;
        case 'protection': html += '🌱 海洋保护知识'; break;
        case 'facts': html += '📊 环保数据'; break;
    }
    
    html += '</h2>';
    
    items.forEach(item => {
        html += `
            <div class="knowledge-item">
                <h3>${item.title}</h3>
                <p>${item.content}</p>
            </div>
        `;
    });
    
    contentDiv.innerHTML = html;
    
    document.querySelectorAll('.knowledge-category').forEach(cat => {
        cat.classList.remove('active');
    });
    const activeCat = document.querySelector(`.knowledge-category[data-category="${category}"]`);
    if (activeCat) {
        activeCat.classList.add('active');
    }
}

function gameLoop() {
    if (!gameState.isPlaying || gameState.isPaused) return;
    
    updatePlayer();
    updateFallingObjects();
    updateParticles();
    updatePowerups();
    
    drawBackground();
    fallingObjects.forEach(drawFallingObject);
    drawPlayer();
    drawParticles();
    
    requestAnimationFrame(gameLoop);
}

if (isMobileDevice()) {
    createMobileControls();
}

syncPendingScores();
drawBackground();
loadLeaderboard();
initDailyChallenge();
