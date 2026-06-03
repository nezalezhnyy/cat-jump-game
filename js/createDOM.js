import { createElement } from "./main.js";

export function createDOM() {
    const gameContainer = createElement('div', 'game', document.body);
    const uiContainer = createElement('div', 'game__ui', gameContainer);
    const header = createElement('div', 'header', uiContainer);
    
    const mainMenu = createElement('div', 'menu menu--main', uiContainer);
    const startBtn = createElement('span', 'menu__button', mainMenu, 'start');
    const statsBtn = createElement('span', 'menu__button', mainMenu, 'stats');
    const skinBtn = createElement('span', 'menu__button', mainMenu, 'skin');

    const statsMenu = createElement('div', 'menu menu--stats', uiContainer);
    const leaderboard = createElement('div', 'leaderboard', statsMenu);
    const backMenuBtn = createElement('span', 'menu__button', statsMenu, 'back');

    const skinMenu = createElement('div', 'menu menu--skin', uiContainer);
    const skinContainer = createElement('div', 'skin__container', skinMenu)
    const arrowLeft = createElement('div', 'arrow arrow--left', skinContainer);
    const skinSprite = createElement('div', 'skin__sprite sprite--orange-cat', skinContainer);
    const arrowRight = createElement('div', 'arrow arrow--right', skinContainer);
    const applyBtn = createElement('span', 'menu__button', skinMenu, 'apply');

    const gameOverMenu = createElement('div', 'menu menu--game-over', uiContainer);
    const restartBtn = createElement('span', 'menu__button', gameOverMenu, 'restart');
    const saveScoreBtn = createElement('span', 'menu__button', gameOverMenu, 'save');
    const quitBtn = createElement('span', 'menu__button', gameOverMenu, 'quit');

    const saveScoreMenu = createElement('div', 'menu menu--save-score', uiContainer);
    const userNameInput = createElement('input', 'save-score__input-name', saveScoreMenu);
    userNameInput.maxLength = 10;
    const userNameEnter = createElement('span', 'menu__button', saveScoreMenu, 'enter');
    const userNameAlert = createElement('p', 'save-score__input-alert', saveScoreMenu, 'Username should be at least 3 chars!');

    const pauseBg = createElement('div', 'pause__background', gameContainer);
    const pauseBtn = createElement('div', 'pause__button', gameContainer);
    const scoreLabel = createElement('span', 'score__label', gameContainer, 'score: 0');

    const background = createElement('div', 'background', gameContainer);

    const player = createElement('div', 'player', gameContainer);
    const playerSprite = createElement('div', 'player__sprite sprite--orange-cat', player);

    return {
        gameContainer,
        uiContainer, 
        header, 
        
        mainMenu, 
        startBtn, 
        statsBtn,
        skinBtn,

        statsMenu, 
        leaderboard, 
        backMenuBtn,

        skinMenu, 
        skinContainer, 
        arrowLeft, 
        skinSprite, 
        arrowRight, 
        applyBtn,

        gameOverMenu, 
        restartBtn, 
        saveScoreBtn, 
        quitBtn, 

        saveScoreMenu, 
        userNameInput, 
        userNameEnter, 
        userNameAlert,

        pauseBg, 
        pauseBtn, 
        scoreLabel,

        background,

        player, playerSprite
    };
}