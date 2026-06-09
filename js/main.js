import { db } from "./firebase.js";
import { ref, query, orderByChild, limitToLast, equalTo, get, set, push, onValue } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-database.js";
import { gameConfig } from './config.js';
import { playerState, gameState, objectPool, objectProperties } from "./state.js";
import { createDOM } from "./createDOM.js";
import { eventsListener } from "./events.js";

function gameLoop() {
    gameState.animationID = requestAnimationFrame(gameLoop);

    updatePlatforms();

    if (gameState.menu === true || gameState.over === true) return

    if (playerState.isJumping) jumpAnimation();
    else applyGravity();

    Movement();

    // show DOM.uiContainer
    if (playerState.positionY > gameConfig.containerHeight && !playerState.isJumping) {
        playerDead('fall');
    }
}

function applyGravity() {
    if (playerState.velocityY < gameConfig.maxVelocityY) playerState.velocityY += gameConfig.gravity;
    if (playerState.velocityY > 1 || playerState.velocityY < -1) {
        DOM.playerSprite.classList.remove('player__sprite--levitate')
    }
    playerState.positionY += playerState.velocityY;

    DOM.player.style.top = `${playerState.positionY}px`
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

function playerDead(type) {
    if (type === 'fall') {
        gameState.over = true;
        DOM.uiContainer.style.top = '240px';
        DOM.pauseBtn.style.right = '-56px';
    }
    else {
        gameState.over = true;
        gameState.isPlatformScroll = false;
        DOM.player.style.visibility = 'hidden';
        
        const angel = createElement('div', 'angel', DOM.gameContainer);
        angel.style.left = `${playerState.positionX}px`;
        angel.style.top = `${playerState.positionY}px`;

        setTimeout(() => {
            DOM.uiContainer.style.top = '240px';
            DOM.pauseBtn.style.right = '-56px';
        }, 1000)
    }
}

function updatePlatforms() {
    for (let i = 0; i < objectPool.length; i++) {
        if (objectPool[i].offsetTop > 800) resetObject(i);
        if (objectPool[i].classList.length === 0) setObjectProperties(i);
        if (gameState.isPlatformScroll) scrollObjectDown(i);
        if (objectPool[i].classList.contains("moving-platform")) updateMovingPlatform(i);
        if (!gameState.over) checkObjectCollision(i);
    }
}

function checkObjectCollision(i) {
    if (objectProperties[i].positionY <= gameConfig.containerHeight/2) return false;

    if (objectProperties[i].type === 'monster1') {
        if (isColliding(playerState, objectProperties[i])) {
            playerDead('dead');
        }
        return false
    }

    if (playerState.isJumping) {
        return false
    }

    const playerBeneathPositionY = playerState.positionY + playerState.height;

    if (objectProperties[i].positionY - 2.5 >= playerBeneathPositionY ||
        objectProperties[i].positionY + 2.9 <= playerBeneathPositionY
    ) return false;

    const platformLimitLeft = objectProperties[i].positionX - playerState.width;
    const platformLimitRight = objectProperties[i].positionX + gameConfig.platformWidth;

    if (platformLimitLeft >= playerState.positionX ||
        platformLimitRight <= playerState.positionX
    ) return false;

    if (objectProperties[i].type === 'crashed-platform') {
        objectProperties[i].type = '';
        objectPool[i].classList.add('crashed-animation')
        return false
    }
    else if (objectProperties[i].type === '') return false;

    DOM.playerSprite.classList.remove('player__sprite--levitate')
    DOM.playerSprite.classList.toggle('player__sprite--fall');
    playerState.isJumping = true;
    playerState.velocityY = 5.2
}

function isColliding(a, b) {
    return (
        a.positionX < b.positionX + b.width &&
        a.positionX + a.width > b.positionX &&
        a.positionY < b.positionY + b.height &&
        a.positionY + a.height > b.positionY
    );
}

function setObjectProperties(i) {
    let objType = getRandomObject();

    let objPosition = getPositionObject(objType, i);

    if (!objPosition) {
        objType = gameConfig.objectTypeList[0];

        objPosition = getPositionObject(objType, i);
    }

    if (objType.name === 'moving-platform') {
        objectProperties[i].velocity = 1;
    }

    objectProperties[i].positionX = objPosition.X;
    objectProperties[i].positionY = objPosition.Y;

    objectProperties[i].type = objType.name;
    objectProperties[i].canProgress = objType.canProgress;
    objectProperties[i].width = objType.width;
    objectProperties[i].height = objType.height;

    objectPool[i].classList = objType.name;
    objectPool[i].style.left = `${objPosition.X}px`;
    objectPool[i].style.top = `${objPosition.Y}px`;

    gameState.prevIndex = i;

    gameState.counter += 1;
}

function getPositionObject(objType, i) {

    const prevObjPositionX = objectProperties[gameState.prevIndex].positionX;
    const prevObjPositionY = objectProperties[gameState.prevIndex].positionY;

    const objPosition = {}

    if (gameState.counter === 0) {
        objPosition.X = 167;
        objPosition.Y = 750;

        return objPosition
    }

    if (objType.canProgress) {
        
        const indention = (Math.random() * (165 - 100 + 1)) + 100;

        objPosition.X = (Math.random() * (319 - 15 + 1)) + 15;

        if (objectProperties[gameState.prevIndex].type === 'monster1') {
            objPosition.Y = prevObjPositionY - indention + objectProperties[gameState.prevIndex].height/2;
        }
        else {
            objPosition.Y = prevObjPositionY - indention;
        }
    }
    else {
        const ranges = [
            {min: 15, max: prevObjPositionX - objType.width - 15},
            {min: prevObjPositionX + 15 + objectProperties[gameState.prevIndex].width, max: gameConfig.containerWidth - 15 - objType.width}
        ]

        for (let i = 0; i < ranges.length; i++) {
            ranges[i].validRange = ranges[i].min < ranges[i].max;
        }

        const validRanges = ranges.filter(range => range.validRange);
        const selectedRange = validRanges[Math.floor(Math.random() * validRanges.length)];

        if (validRanges.length === 0) {
            return false
        }

        objPosition.X = Math.random() * (selectedRange.max - selectedRange.min + 1) + selectedRange.min;
        objPosition.Y = prevObjPositionY
    }

    if (objType.name === 'monster1') {
        objPosition.Y -= objType.height/2
    }

    return objPosition
}

function getRandomObject() {

    if (gameState.counter < 3 || objectProperties[gameState.prevIndex].type === 'moving-platform' || !objectProperties[gameState.prevIndex].canProgress) {
        return gameConfig.objectTypeList[0]
    }

    const random = Math.random();

    let cumulative = 0;

    for (const obj of gameConfig.objectTypeList) {
        cumulative += obj.chance

        if (random < cumulative) {
            return obj
        }
    }
}

function updateMovingPlatform(i) {
    if (objectProperties[i].positionX < 10 || objectProperties[i].positionX > gameConfig.containerWidth - objectProperties[i].width - 10) {
        objectProperties[i].velocity = -objectProperties[i].velocity
    }
    objectProperties[i].positionX += objectProperties[i].velocity;
    objectPool[i].style.left = `${objectProperties[i].positionX}px`
}

function resetObject(i) {
    objectPool[i].className = '';
    objectProperties[i] = {}
}

function scrollObjectDown(i) {
    objectProperties[i].positionY += playerState.velocityY;
    objectPool[i].style.top = `${objectProperties[i].positionY}px`
}

function moveBackground() {
    gameState.backgroundPosition += playerState.velocityY/3;
    DOM.background.style.backgroundPositionY = `${gameState.backgroundPosition}px`
}

function calculateDifficultyCurve(x) {
    return (Math.pow(2, x) / 60) * 3.5 - 0.05
}

function fillObjectPool() {
    for (let i = 0; i < 20; i++) {
        const el = document.createElement('div');
        DOM.gameContainer.appendChild(el);
        objectPool.push(el);
        objectProperties[i] = {}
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
    gameState.over = false;
    
    if (document.querySelector('.angel')) {
        document.querySelector('.angel').remove();
    }
    
    DOM.playerSprite.classList.remove('player__sprite--levitate', 'player__sprite--fall');
    DOM.player.style.visibility = 'visible';
    for (let i = 0; i < objectPool.length; i++) {
        resetObject(i)
    };
    gameState.counter = 0;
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

fillObjectPool();
gameLoop();

DOM.uiContainer.style.top = '240px';
