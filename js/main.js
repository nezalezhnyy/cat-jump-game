import { db } from "./firebase.js";
import { ref, query, orderByChild, limitToLast, equalTo, get, set, push, onValue } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-database.js";
import { gameConfig } from './config.js';
import { playerState, gameState, platformPool, platformCoords } from "./state.js";
import { createDOM } from "./createDOM.js";
import { eventsListener } from "./events.js";

function gameLoop() {
    updatePlatforms();

    if (gameState.menu === true || gameState.gameOver === true) {
        gameState.animationID = requestAnimationFrame(gameLoop);
        return;
    }

    if (playerState.isJumping) jumpAnimation();
    else applyGravity();

    Movement();

    // show DOM.uiContainer
    if (isPlayerDead()) {
        gameState.over = true;
        DOM.uiContainer.style.top = '240px';
        DOM.pauseBtn.style.right = '-56px'
    }

    gameState.animationID = requestAnimationFrame(gameLoop)
}

function isPlayerDead() {
    return playerState.positionY > gameConfig.containerHeight && !playerState.isJumping;
}

function moveBackground() {
    gameState.backgroundPosition += playerState.velocityY/3;
    DOM.background.style.backgroundPositionY = `${gameState.backgroundPosition}px`
}

function Movement() {
    if (gameState.keys["ArrowLeft"]) {
        playerState.velocityX = Math.max(playerState.velocityX - gameConfig.inertion, -gameConfig.maxVelocityX);
        DOM.player.classList.add("player__sprite--rotate")
    }
    else if (gameState.keys["ArrowRight"]) {
        playerState.velocityX = Math.min(playerState.velocityX + gameConfig.inertion, gameConfig.maxVelocityX);
        DOM.player.classList.remove("player__sprite--rotate")
    }
    else {
        if (playerState.velocityX > 0) playerState.velocityX = Math.max(playerState.velocityX - gameConfig.inertion, 0);
        if (playerState.velocityX < 0) playerState.velocityX = Math.min(playerState.velocityX + gameConfig.inertion, 0);
    }

    playerState.positionX += playerState.velocityX;

    movementPortal();
    DOM.player.style.left = `${playerState.positionX}px`;
}

function movementPortal() {
    if (playerState.positionX > gameConfig.containerWidth - (playerState.width/2)) playerState.positionX = -(playerState.width/2);
    if (playerState.positionX < -(playerState.width/2)) playerState.positionX = gameConfig.containerWidth - (playerState.width/2)
}

function jumpAnimation() {
    if (playerState.velocityY < 1.6 && playerState.velocityY > -1.6) {
        DOM.playerSprite.classList.add('player__sprite--levitate')
    }
    if (playerState.velocityY < 0) {
        gameState.isPlatformScroll = false;
        playerState.isJumping = false;
        DOM.playerSprite.classList.toggle('player__sprite--fall')
        return
    }
    playerState.velocityY -= gameConfig.gravity;

    if (playerState.positionY < 400) {
        gameState.isPlatformScroll = true;
        calcScore();
        moveBackground();
        return
    }
    playerState.positionY -= playerState.velocityY;
    DOM.player.style.top = `${playerState.positionY}px`
}

function updatePlatforms() {
    for (let i = 0; i < platformPool.length; i++) {
        if (platformPool[i].offsetTop > 800) resetPlatform(i);
        if (platformPool[i].classList.length === 0) setPlatformType(i);
        if (gameState.isPlatformScroll) scrollPlatformDown(i);
        if (platformPool[i].classList.contains("moveable")) updateMovingPlatform(i);
        if (!playerState.isJumping) checkPlatformCollision(i)
    }
}

function checkPlatformCollision(i) {
    if (platformCoords[i].y <= gameConfig.containerHeight/2) return false;

    const playerBeneathPositionY = playerState.positionY + playerState.height;

    if (platformCoords[i].y - 2.5 >= playerBeneathPositionY ||
        platformCoords[i].y + 2.9 <= playerBeneathPositionY
    ) return false;

    const platformLimitLeft = platformCoords[i].x - playerState.width + 5;
    const platformLimitRight = platformCoords[i].x + gameConfig.platformWidth - 5;

    if (platformLimitLeft >= playerState.positionX ||
        platformLimitRight <= playerState.positionX
    ) return false;

    if (platformCoords[i].crashed === true) {
        platformCoords[i].crashed = false;
        platformPool[i].classList.add('crashed-animation')
        return false
    }
    else if (platformCoords[i].crashed === false) {
        return false
    }

    DOM.playerSprite.classList.remove('player__sprite--levitate')
    DOM.playerSprite.classList.toggle('player__sprite--fall');
    playerState.isJumping = true;
    playerState.velocityY = 5.2
}

function applyGravity() {
    if (playerState.velocityY < gameConfig.maxVelocityY) playerState.velocityY += gameConfig.gravity;
    if (playerState.velocityY > 1 || playerState.velocityY < -1) {
        DOM.playerSprite.classList.remove('player__sprite--levitate')
    }
    playerState.positionY += playerState.velocityY;

    DOM.player.style.top = `${playerState.positionY}px`
}

function scrollPlatformDown(i) {
    platformCoords[i].y += playerState.velocityY;
    platformPool[i].style.top = `${platformCoords[i].y}px`
}

function updateMovingPlatform(i) {
    if (platformCoords[i].x < 10 || platformCoords[i].x > gameConfig.containerWidth - gameConfig.platformWidth - 10) platformCoords[i].velocity = -platformCoords[i].velocity;
    platformCoords[i].x += platformCoords[i].velocity;
    platformPool[i].style.left = `${platformCoords[i].x}px`
}

function resetPlatform(i) {
    platformPool[i].className = '';
    platformCoords[i] = 0
}

function setPlatformType(i) {
    platformCoords[i] = {x: 0, y: 0};
    gameState.platformDiffPositionY = calculateDifficultyCurve(gameState.counter) * 100 + Math.random() * (40 - gameConfig.platformHeight) + gameConfig.platformHeight;
    if (Math.random() < 0.07 && gameState.counter > 1.10) {
        platformPool[i].classList.add("platform", "crashed");
        gameState.platformDiffPositionY = Math.random() * (50 - gameConfig.platformHeight) + gameConfig.platformHeight;
        platformCoords[i].crashed = true
    }
    else if (Math.random() < 0.07 && gameState.counter > 1.10) {
        platformPool[i].classList.add("platform", "moveable");
        if (gameState.previousPlatformIndex >= 0 && platformPool[gameState.previousPlatformIndex].classList.contains("crashed")) {
            gameState.platformDiffPositionY = Math.max(gameState.platformDiffPositionY - 32, 32)
        }
        platformCoords[i].velocity = 1.5
    }
    else {
        platformPool[i].classList.add("platform");
        if (gameState.previousPlatformIndex >= 0 && platformPool[gameState.previousPlatformIndex].classList.contains("crashed")) {
            gameState.platformDiffPositionY = Math.max(gameState.platformDiffPositionY - 32, 32)
        }
    }
    if (gameState.counter === 1) {
        platformCoords[i].x = 170;
        platformCoords[i].y = 750
    }
    else {
        platformCoords[i].x = Math.random() * (gameConfig.containerWidth - gameConfig.platformWidth - 12) + 10;
        platformCoords[i].y = platformCoords[gameState.previousPlatformIndex].y - gameState.platformDiffPositionY
    }

    setPosition(platformPool[i], platformCoords[i].x, platformCoords[i].y);
    gameState.counter = Math.min(gameState.counter + 0.01, 4);
    gameState.previousPlatformIndex = i
}

function setPosition(platform, positionX, positionY) {
    platform.style.left = `${positionX}px`;
    platform.style.top = `${positionY}px`
}

function calculateDifficultyCurve(x) {
    return (Math.pow(2, x) / 60) * 3.5 - 0.05
}

function fillPlatformPool() {
    for (let i = 0; i < 30; i++) {
        const el = document.createElement('div');
        DOM.gameContainer.appendChild(el);
        platformPool.push(el)
    }
}

function resetGame() {
    playerState.velocityX = 0;
    playerState.velocityY = 5.2;
    playerState.isJumping = true;
    playerState.positionX = 185;
    playerState.positionY = 800;
    playerState.width = 57;
    playerState.height = 54;
    playerState.score = 0;
    
    DOM.scoreLabel.textContent = 'score: 0';
    gameState.gameOver = false;
    DOM.playerSprite.classList.remove('player__sprite--levitate', 'player__sprite--fall');
    for (let i = 0; i < platformPool.length; i++) {
        resetPlatform(i)
    };
    gameState.counter = 1;
}

function calcScore() {
    playerState.score += playerState.velocityY;
    DOM.scoreLabel.textContent = `score: ${Math.round(playerState.score)}`;
}

function scrollChangeUI(obj1, obj2) {
    obj1.style.top = `-${obj1.offsetHeight - 24}px`;
    obj1.style.clipPath = 'inset(100% 0 0 0)';
    setTimeout(() => {
        obj2.style.top = '40px';
        obj2.style.clipPath = 'inset(0 0 0 0)';
    }, 200)
}

export function createElement(tag, className, parent, text) {
    const obj = document.createElement(tag);
    obj.className = className;
    parent.appendChild(obj);
    if (text) obj.textContent = text;

    return obj
}

async function saveScore(username, score) {

    const scoresRef = ref(db, "scores");

    const snapshot = await get(
        query(scoresRef, orderByChild("username"), equalTo(username))
    );

    if (snapshot.exists()) {
        let existingKey = null;
        let existingScore = null;

        snapshot.forEach(child => {
            existingKey = child.key;
            existingScore = child.val().score;
        });

        if (score > existingScore) {
            await set(ref(db, `scores/${existingKey}`), { username, score });
        }
    } else {
        await push(scoresRef, { username, score });
    }
};

onValue(
    query(ref(db, "scores"), orderByChild("score"), limitToLast(5)), (stats) => {
        DOM.leaderboard.innerHTML = "";
        const statsArr = [];
        stats.forEach(item => {
            statsArr.push({ ...item.val() })
        })
        statsArr.reverse()
        statsArr.forEach(item => {
            const row = createElement('div', 'stats__row', DOM.leaderboard);
            const usernameContainer = createElement('div', 'stats__row-name-container', row);
            const usernameText = createElement('span', 'stats__row-name', usernameContainer, `${item.username}`);
            const dots = createElement('span', 'stats__row-dots', row);
            const scoreText = createElement('span', 'stats__row-score', row, `${Math.round(item.score)}`);

            if (usernameText.scrollWidth > usernameContainer.clientWidth) {
                usernameText.classList.add("text-scroll");
            }
        })
    }
);

const DOM = createDOM();

eventsListener(DOM, scrollChangeUI, saveScore, resetGame, gameLoop);

fillPlatformPool();
gameLoop();

DOM.uiContainer.style.top = '240px';

// функція генератор об'єктів - 
// з масиву вибирається тип об'єкту з якимось зазначеним шансом вибору
// якщо об'єкт це плафторма на яку можна встати і піднятися на наступну платформу - ставимо її на рандомну висоту яка з часом збільшується
// інакше об'єкт ставимо поряд з попередньою плафтормою на тому самому рівні y, запобігаємо перетинанні текстур об'єктів
// завжди запобігаємо генерації підряд двох об'єктів які не є плафтормами на які можна встати
