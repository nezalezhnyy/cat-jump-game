function gameLoop() {
    updatePlatforms();

    if (gameState.menu === true || gameState.gameOver === true) {
        animationID = requestAnimationFrame(gameLoop);
        return;
    }

    if (playerState.isJumping) jumpAnimation();
    else applyGravity();

    Movement();

    // show container
    if (isPlayerDead()) {
        gameState.over = true;
        uiContainer.style.top = '240px'
        pauseBtn.style.right = '-56px'
    }

    animationID = requestAnimationFrame(gameLoop)
}

function isPlayerDead() {
    return playerState.positionY > containerHeight && !playerState.isJumping;
}

function moveBackground() {
    backgroundPosition += playerState.velocityY/3;
    background.style.backgroundPositionY = `${backgroundPosition}px`
}

function Movement() {
    if (keys["ArrowLeft"]) {
        playerState.velocityX = Math.max(playerState.velocityX - inertion, -maxVelocityX);
        player.classList.add("player__sprite--rotate")
    }
    else if (keys["ArrowRight"]) {
        playerState.velocityX = Math.min(playerState.velocityX + inertion, maxVelocityX);
        player.classList.remove("player__sprite--rotate")
    }
    else {
        if (playerState.velocityX > 0) playerState.velocityX = Math.max(playerState.velocityX - inertion, 0);
        if (playerState.velocityX < 0) playerState.velocityX = Math.min(playerState.velocityX + inertion, 0);
    }

    playerState.positionX += playerState.velocityX;

    movementPortal();
    player.style.left = `${playerState.positionX}px`;
}

function movementPortal() {
    if (playerState.positionX > containerWidth - (playerState.width/2)) playerState.positionX = -(playerState.width/2);
    if (playerState.positionX < -(playerState.width/2)) playerState.positionX = containerWidth - (playerState.width/2)
}

function jumpAnimation() {
    if (playerState.velocityY < 1.6 && playerState.velocityY > -1.6) {
        playerSprite.classList.add('player__sprite--levitate')
    }
    if (playerState.velocityY < 0) {
        isPlatformScroll = false;
        playerState.isJumping = false;
        playerSprite.classList.toggle('player__sprite--fall')
        return
    }
    playerState.velocityY -= gravity;

    if (playerState.positionY < 400) {
        isPlatformScroll = true;
        moveBackground();
        return
    }
    playerState.positionY -= playerState.velocityY;
    player.style.top = `${playerState.positionY}px`
}

function updatePlatforms() {
    for (let i = 0; i < platformPool.length; i++) {
        if (platformPool[i].offsetTop > 800) resetPlatform(i);
        if (platformPool[i].classList.length === 0) setPlatformType(i);
        if (isPlatformScroll) scrollPlatformDown(i);
        if (platformPool[i].classList.contains("moveable")) updateMovingPlatform(i);
        if (!playerState.isJumping) checkPlatformCollision(i)
    }
}

function checkPlatformCollision(i) {
    if (platformCoords[i].y <= containerHeight/2) return false;

    const playerBeneathPositionY = playerState.positionY + playerState.height;

    if (platformCoords[i].y - 2.5 >= playerBeneathPositionY ||
        platformCoords[i].y + 2.9 <= playerBeneathPositionY
    ) return false;

    const platformLimitLeft = platformCoords[i].x - playerState.width + 5;
    const platformLimitRight = platformCoords[i].x + platformWidth - 5;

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

    playerSprite.classList.remove('player__sprite--levitate')
    playerSprite.classList.toggle('player__sprite--fall');
    playerState.isJumping = true;
    playerState.velocityY = 5.2
}

function applyGravity() {
    if (playerState.velocityY < maxVelocityY) playerState.velocityY += gravity;
    if (playerState.velocityY > 1 || playerState.velocityY < -1) {
        playerSprite.classList.remove('player__sprite--levitate')
    }
    playerState.positionY += playerState.velocityY;

    player.style.top = `${playerState.positionY}px`
}

function scrollPlatformDown(i) {
    platformCoords[i].y += playerState.velocityY
    platformPool[i].style.top = `${platformCoords[i].y}px`
}

function updateMovingPlatform(i) {
    if (platformCoords[i].x < 10 || platformCoords[i].x > containerWidth - platformWidth - 10) platformCoords[i].velocity = -platformCoords[i].velocity;
    platformCoords[i].x += platformCoords[i].velocity;
    platformPool[i].style.left = `${platformCoords[i].x}px`
}

function resetPlatform(i) {
    platformPool[i].className = '';
    platformCoords[i] = 0
}

function setPlatformType(i) {
    platformCoords[i] = {x: 0, y: 0};
    platformDiffPositionY = calculateDifficultyCurve(counter) * 100 + Math.random() * (40 - platformHeight) + platformHeight;
    if (Math.random() < 0.07 && counter > 1.10) {
        platformPool[i].classList.add("platform", "crashed");
        platformDiffPositionY = Math.random() * (50 - platformHeight) + platformHeight;
        platformCoords[i].crashed = true
    }
    else if (Math.random() < 0.07 && counter > 1.10) {
        platformPool[i].classList.add("platform", "moveable");
        if (previousPlatformIndex >= 0 && platformPool[previousPlatformIndex].classList.contains("crashed")) {
            platformDiffPositionY = Math.max(platformDiffPositionY - 32, 32)
        }
        platformCoords[i].velocity = 1.5
    }
    else {
        platformPool[i].classList.add("platform");
        if (previousPlatformIndex >= 0 && platformPool[previousPlatformIndex].classList.contains("crashed")) {
            platformDiffPositionY = Math.max(platformDiffPositionY - 32, 32)
        }
    }
    if (counter === 1) {
        platformCoords[i].x = 170;
        platformCoords[i].y = 750
    }
    else {
        platformCoords[i].x = Math.random() * (containerWidth - platformWidth - 12) + 10;
        platformCoords[i].y = platformCoords[previousPlatformIndex].y - platformDiffPositionY
    }

    setPosition(platformPool[i], platformCoords[i].x, platformCoords[i].y);
    counter = Math.min(counter + 0.01, 4);
    previousPlatformIndex = i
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
        gameContainer.appendChild(el);
        platformPool.push(el)
    }
}

function resetGame() {
    playerState = {
        velocityX: 0,
        velocityY: 5.2,
        isJumping: true,
        positionX: 185,
        positionY: 800,
        width: 57,
        height: 54
    }
    gameState.gameOver = false;
    playerSprite.classList.remove('player__sprite--levitate', 'player__sprite--fall')
    for (let i = 0; i < platformPool.length; i++) {
        resetPlatform(i)
    }
    counter = 1
}

function scrollChangeUI(obj1, obj2) {
    obj1.style.top = `-${obj1.offsetHeight - 24}px`;
    obj1.style.clipPath = 'inset(100% 0 0 0)';
    setTimeout(() => {
        obj2.style.top = '40px';
        obj2.style.clipPath = 'inset(0 0 0 0)';
    }, 200)
}

function createElement(tag, className, parent, text) {
    const obj = document.createElement(tag);
    obj.className = className;
    parent.appendChild(obj);
    if (text) obj.textContent = text;

    return obj
}

const gameContainer = createElement('div', 'game', document.body);

const uiContainer = createElement('div', 'game__ui', gameContainer);
const header = createElement('div', 'header', uiContainer);
const mainMenu = createElement('div', 'menu', uiContainer);
const startBtn = createElement('span', 'menu__button', mainMenu, 'start');
const statsBtn = createElement('span', 'menu__button', mainMenu, 'stats');
const skinBtn = createElement('span', 'menu__button', mainMenu, 'skin');

const skinMenu = createElement('div', 'skin', uiContainer);
const arrowLeft = createElement('div', 'arrow arrow--left', skinMenu);
const arrowRight = createElement('div', 'arrow arrow--right', skinMenu);
const skinSprite = createElement('div', 'skin__sprite sprite--orange-cat', skinMenu);
const applyBtn = createElement('span', 'apply__button', skinMenu, 'apply');

const gameOverMenu = createElement('div', 'game-over', uiContainer);
const restartBtn = createElement('span', 'game-over__button', gameOverMenu, 'restart');
const quitBtn = createElement('span', 'game-over__button', gameOverMenu, 'quit');

const pauseBg = createElement('div', 'pause__background', gameContainer);
const pauseBtn = createElement('div', 'pause__button', gameContainer);

const background = createElement('div', 'background', gameContainer);

const player = createElement('div', 'player', gameContainer);
const playerSprite = createElement('div', 'player__sprite sprite--orange-cat', player);

gameState = {
    menu: true,
    over: false,
    pause: false
};

let playerState = {
    velocityX: 0,
    velocityY: 5.2,
    isJumping: true,
    positionX: 185,
    positionY: 800,
    width: 57,
    height: 54
};

skinList = [
    'sprite--orange-cat',
    'sprite--gray-cat',
    'sprite--white-cat',
    'sprite--black-cat'
];

const keys = {};

const maxVelocityY = 5.2;
const maxVelocityX = 2.5;

const gravity = 0.08;
const inertion = 0.07;

let platformPool = [];
let platformCoords = [];
let platformDiffPositionY;
let previousPlatformIndex = 0;

const platformWidth = 66;
const platformHeight = 27;

const containerHeight = 800;
const containerWidth = 400;

let backgroundPosition = 0;

let isPlatformScroll = false;

let counter = 1;
let skinNumber = 0;

let animationID;

document.addEventListener("keydown", (event) => keys[event.key] = true);
document.addEventListener("keyup", (event) => keys[event.key] = false);

pauseBtn.addEventListener("click", function() {
    if (gameState.pause === true) {
        gameState.pause = false;
        pauseBtn.classList.toggle('pause__button--play');
        pauseBg.style.visibility = 'hidden';
        requestAnimationFrame(gameLoop)
    }
    else {
        gameState.pause = true;
        pauseBtn.classList.toggle('pause__button--play');
        pauseBg.style.visibility = 'unset';
        cancelAnimationFrame(animationID)
    }
});

// container hide
// timeout => scroll up menu and scroll down gameOver
startBtn.addEventListener("click", function() {
    gameState.menu = false;
    uiContainer.style.top = '-240px';
    setTimeout(scrollChangeUI, 1000, mainMenu, gameOverMenu)
    pauseBtn.style.right = '10px'
});

// hide container
restartBtn.addEventListener("click", function() {
    gameState.over = false;
    uiContainer.style.top = '-240px';
    pauseBtn.style.right = '10px';
    resetGame()
});

// scroll up gameOver and scroll down menu
quitBtn.addEventListener("click", function() {
   gameState.menu = true;
   scrollChangeUI(gameOverMenu, mainMenu);
   resetGame()
});

skinBtn.addEventListener("click", function() {
   scrollChangeUI(mainMenu, skinMenu)
});

applyBtn.addEventListener("click", function() {
   scrollChangeUI(skinMenu, mainMenu)
});

arrowLeft.addEventListener("click", function() {
    skinSprite.classList.remove(skinList[skinNumber]);
    playerSprite.classList.remove(skinList[skinNumber]);
    skinNumber -= 1;
    if (skinNumber < 0) skinNumber = skinList.length - 1;
    skinSprite.classList.add(skinList[skinNumber]);
    playerSprite.classList.add(skinList[skinNumber])
});

arrowRight.addEventListener("click", function() {
    skinSprite.classList.remove(skinList[skinNumber]);
    playerSprite.classList.remove(skinList[skinNumber]);
    skinNumber += 1;
    if (skinNumber > skinList.length - 1) skinNumber = 0
    skinSprite.classList.add(skinList[skinNumber]);
    playerSprite.classList.add(skinList[skinNumber])
});

fillPlatformPool();
gameLoop();
uiContainer.style.top = '240px'