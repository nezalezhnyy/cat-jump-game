export let playerState = {
    velocityX: 0,
    velocityY: 5.2,
    isJumping: true,
    positionX: 185,
    positionY: 800,
    width: 57,
    height: 54,
    score: 0,
};


export let gameState = {
    menu: true,
    over: false,
    pause: false,

    platformDiffPositionY: 0,
    previousPlatformIndex: 0,

    backgroundPosition: 0,

    isPlatformScroll: false,

    counter: 1,

    skinNumber: 0,
    animationID: null,

    keys: {},
};

export const platformPool = [];
export const platformCoords = [];