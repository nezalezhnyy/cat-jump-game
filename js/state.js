export const playerState = {
    velocityX: 0,
    velocityY: 5.2,
    isJumping: true,
    positionX: 185,
    positionY: 800,
    width: 19 * 3,
    height: 18 * 3,
    score: 0,
};


export const gameState = {
    menu: true,
    over: false,
    pause: false,

    prevIndex: 0,

    backgroundPosition: 0,

    isPlatformScroll: false,

    counter: 0,

    skinNumber: 0,
    animationID: null,

    keys: {},
};

export const objectPool = [];
export const objectProperties = [];