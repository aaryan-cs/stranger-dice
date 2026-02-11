/* ============================
   STRANGER DICE LOGIC (REBALANCED)
   ============================ */

// --- CONFIGURATION ---
const MAX_ENEMY_HP = 50;
const MAX_PLAYER_HP = 40; // Buffed from 40 to 50

// --- STATE ---
let enemyHP = MAX_ENEMY_HP;
let playerHP = MAX_PLAYER_HP;
let isPlayerTurn = true; // Locks game while enemy attacks

// --- DOM ELEMENTS ---
const battleLog = document.getElementById('battle-log');
const playerDice = document.getElementById('player-dice');
const enemyDice = document.getElementById('enemy-dice');
const gameArea = document.getElementById('game-area');
const resultScreen = document.getElementById('result-screen');
const resultTitle = document.getElementById('result-title');
const resultMsg = document.getElementById('result-message');

// Health UI
const enemyBar = document.getElementById('enemy-hp-bar');
const enemyText = document.getElementById('enemy-hp-text');
const playerBar = document.getElementById('player-hp-bar');
const playerText = document.getElementById('player-hp-text');

// --- INITIALIZE ---
window.onload = resetGame;

function resetGame() {
    enemyHP = MAX_ENEMY_HP;
    playerHP = MAX_PLAYER_HP;
    isPlayerTurn = true;
    
    updateUI();
    log("VECNA IS WATCHING... ROLL TO ATTACK.");
    
    // Show Arena, Hide Result
    gameArea.style.display = 'block';
    resultScreen.style.display = 'none';
    
    // Reset Dice Visuals
    playerDice.setAttribute('data-face', 1);
    enemyDice.setAttribute('data-face', 6);
}

// --- HELPER FUNCTIONS ---
function updateUI() {
    // 1. Calculate Percentages
    const ePercent = (enemyHP / MAX_ENEMY_HP) * 100;
    const pPercent = (playerHP / MAX_PLAYER_HP) * 100;
    
    // 2. Update Widths
    enemyBar.style.width = `${Math.max(0, ePercent)}%`;
    playerBar.style.width = `${Math.max(0, pPercent)}%`;
    
    // 3. Update Text
    enemyText.innerText = `${Math.max(0, enemyHP)}/${MAX_ENEMY_HP}`;
    playerText.innerText = `${Math.max(0, playerHP)}/${MAX_PLAYER_HP}`;
}

function log(msg) {
    battleLog.innerText = `> ${msg}`;
    // Flash the log text
    battleLog.style.textShadow = "0 0 10px #00e5ff";
    setTimeout(() => battleLog.style.textShadow = "0 0 5px #00e5ff", 100);
}

// --- PLAYER TURN ---
function playerTurn() {
    if (!isPlayerTurn) return; // Prevent clicking during enemy turn
    isPlayerTurn = false; // Lock controls

    log("ROLLING...");
    playerDice.classList.add('rolling');

    setTimeout(() => {
        playerDice.classList.remove('rolling');
        const roll = Math.ceil(Math.random() * 6);
        playerDice.setAttribute('data-face', roll);

        // --- PLAYER DAMAGE LOGIC (BUFFED) ---
        if (roll === 1) {
            // REMOVED SELF DAMAGE (It was too hard)
            log(`YOUR POWERS FLICKER... ATTACK MISSED!`); 
        } 
        else if (roll === 6) {
            const dmg = 15; // Buffed from 12
            enemyHP -= dmg;
            log(`CRITICAL HIT! VECNA TOOK ${dmg} DMG!`);
            document.getElementById('enemy-card').classList.add('shake');
        } 
        else {
            const dmg = roll + 5; // Buffed: Roll + 5 is much stronger
            enemyHP -= dmg;
            log(`TELEKINESIS HIT! VECNA TOOK ${dmg} DMG.`);
            document.getElementById('enemy-card').classList.add('shake');
        }

        // Cleanup Shake Animation
        setTimeout(() => {
            document.getElementById('player-card').classList.remove('shake');
            document.getElementById('enemy-card').classList.remove('shake');
        }, 500);

        updateUI();

        // Check Win
        if (enemyHP <= 0) {
            setTimeout(() => endGame(true), 800);
        } else if (playerHP <= 0) {
            setTimeout(() => endGame(false), 800);
        } else {
            // Trigger Monster Turn automatically
            setTimeout(monsterTurn, 1500);
        }

    }, 500);
}

// --- MONSTER TURN ---
function monsterTurn() {
    log("VECNA IS ATTACKING...");
    enemyDice.classList.add('rolling');

    setTimeout(() => {
        enemyDice.classList.remove('rolling');
        const roll = Math.ceil(Math.random() * 6);
        enemyDice.setAttribute('data-face', roll);

        // --- MONSTER DAMAGE LOGIC (NERFED) ---
        if (roll === 1) {
            log("VECNA STUMBLES! ATTACK MISSED.");
        } 
        else if (roll === 6) {
            const dmg = 15; // Nerfed from 15
            playerHP -= dmg;
            log(`VECNA'S CURSE! CRIT! -${dmg} HP`);
            document.getElementById('player-card').classList.add('shake');
        } 
        else {
            const dmg = roll + 5; // Nerfed from roll + 3
            playerHP -= dmg;
            log(`TENTACLE STRIKE! -${dmg} HP`);
            document.getElementById('player-card').classList.add('shake');
        }

        setTimeout(() => document.getElementById('player-card').classList.remove('shake'), 500);

        updateUI();

        // Check Loss
        if (playerHP <= 0) {
            setTimeout(() => endGame(false), 800);
        } else if (enemyHP <= 0) {
             setTimeout(() => endGame(true), 800); // Edge case if player dies same turn
        } else {
            // Give control back to player
            isPlayerTurn = true;
            setTimeout(() => log("YOUR TURN. ROLL TO ATTACK!"), 1000);
        }

    }, 500);
}

function endGame(won) {
    gameArea.style.display = 'none';
    resultScreen.style.display = 'flex'; // Flex to center content

    if (won) {
        resultTitle.innerText = "HAWKINS SAVED";
        resultTitle.style.webkitTextStroke = "1px #00e5ff";
        resultTitle.style.textShadow = "0 0 20px #00e5ff";
        resultMsg.innerText = "You have banished Vecna to the void.";
        resultMsg.style.color = "#00e5ff";
    } else {
        resultTitle.innerText = "GAME OVER";
        resultTitle.style.webkitTextStroke = "1px #ff0000";
        resultTitle.style.textShadow = "0 0 20px #ff0000";
        resultMsg.innerText = "The grandfather clock strikes four...";
        resultMsg.style.color = "#ff0000";
    }
}