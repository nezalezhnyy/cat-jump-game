import { gameState, playerState } from './state.js';
import { createDOM } from './createDOM.js';
import { gameConfig } from './config.js';

export function eventsListener(DOM, scrollChangeUI, saveScore, resetGame, gameLoop) {
    document.addEventListener("keydown", (event) => gameState.keys[event.key] = true);
    document.addEventListener("keyup", (event) => gameState.keys[event.key] = false);

    DOM.pauseBtn.addEventListener("click", function() {
        if (gameState.pause === true) {
            gameState.pause = false;
            DOM.pauseBtn.classList.toggle('pause__button--play');
            DOM.pauseBg.style.visibility = 'hidden';
            requestAnimationFrame(gameLoop)
        }
        else {
            gameState.pause = true;
            DOM.pauseBtn.classList.toggle('pause__button--play');
            DOM.pauseBg.style.visibility = 'unset';
            cancelAnimationFrame(gameState.animationID)
        }
    });

    DOM.startBtn.addEventListener("click", function() {
        gameState.menu = false;
        DOM.uiContainer.style.top = '-240px';
        setTimeout(scrollChangeUI, 1000, DOM.mainMenu, DOM.gameOverMenu);
        DOM.pauseBtn.style.right = '10px';
        DOM.scoreLabel.style.left = '10px'
    });

    DOM.restartBtn.addEventListener("click", function() {
        gameState.over = false;
        DOM.uiContainer.style.top = '-240px';
        DOM.pauseBtn.style.right = '10px';
        resetGame()
    });

    DOM.saveScoreBtn.addEventListener("click", function() {
        DOM.userNameAlert.style.visibility = 'hidden';
        scrollChangeUI(DOM.gameOverMenu, DOM.saveScoreMenu);
    });

    DOM.userNameEnter.addEventListener("click", function() {
        if (DOM.userNameInput.value.length < 3) {
            DOM.userNameAlert.style.visibility = 'visible';
            return
        }

        gameState.menu = true;
        DOM.scoreLabel.style.left = '-200px';
        scrollChangeUI(DOM.saveScoreMenu, DOM.mainMenu);
        saveScore(DOM.userNameInput.value, playerState.score)
        resetGame();
    });

    DOM.statsBtn.addEventListener("click", function() {
        scrollChangeUI(DOM.mainMenu, DOM.statsMenu)
    });

    DOM.backMenuBtn.addEventListener("click", function() {
        scrollChangeUI(DOM.statsMenu, DOM.mainMenu)
    });

    DOM.quitBtn.addEventListener("click", function() {
        gameState.menu = true;
        DOM.scoreLabel.style.left = '-200px'
        scrollChangeUI(DOM.gameOverMenu, DOM.mainMenu);
        resetGame()
    });

    DOM.skinBtn.addEventListener("click", function() {
        scrollChangeUI(DOM.mainMenu, DOM.skinMenu)
    });

    DOM.applyBtn.addEventListener("click", function() {
        scrollChangeUI(DOM.skinMenu, DOM.mainMenu)
    });

    DOM.arrowLeft.addEventListener("click", function() {
        DOM.skinSprite.classList.remove(gameConfig.skinList[gameState.skinNumber]);
        DOM.playerSprite.classList.remove(gameConfig.skinList[gameState.skinNumber]);
        gameState.skinNumber -= 1;
        if (gameState.skinNumber < 0) gameState.skinNumber = gameConfig.skinList.length - 1;
        DOM.skinSprite.classList.add(gameConfig.skinList[gameState.skinNumber]);
        DOM.playerSprite.classList.add(gameConfig.skinList[gameState.skinNumber])
    });

    DOM.arrowRight.addEventListener("click", function() {
        DOM.skinSprite.classList.remove(gameConfig.skinList[gameState.skinNumber]);
        DOM.playerSprite.classList.remove(gameConfig.skinList[gameState.skinNumber]);
        gameState.skinNumber += 1;
        if (gameState.skinNumber > gameConfig.skinList.length - 1) gameState.skinNumber = 0
        DOM.skinSprite.classList.add(gameConfig.skinList[gameState.skinNumber]);
        DOM.playerSprite.classList.add(gameConfig.skinList[gameState.skinNumber])
    });
}