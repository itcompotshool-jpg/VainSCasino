class BlackjackGame {
  constructor() {
      this.deck = [];
      this.playerHand = [];
      this.dealerHand = [];
      this.betAmount = 0;
      this.gameState = 'betting'; // betting, playerTurn, dealerTurn, gameOver
      this.init();
  }

  init() {
      this.createGameInterface();
      this.bindEvents();
      this.newDeck();
  }

  createGameInterface() {
      const gameHTML = `
          <div class="blackjack-game">
              <div class="game-header">
                  <h2>Блэкджек (21 очко)</h2>
                  <button class="btn-back">← Назад</button>
              </div>

              <div class="game-container">
                  <!-- Рука дилера -->
                  <div class="hand dealer-hand">
                      <h3>Дилер</h3>
                      <div class="cards" id="dealerCards"></div>
                      <div class="hand-value" id="dealerValue"></div>
                  </div>

                  <!-- Игровое поле -->
                  <div class="game-info">
                      <div class="game-status" id="gameStatus">Сделайте ставку</div>
                      <div class="player-actions" id="playerActions" style="display: none;">
                          <button class="btn-hit" id="hitBtn">Ещё карту</button>
                          <button class="btn-stand" id="standBtn">Хватит</button>
                          <button class="btn-double" id="doubleBtn" style="display: none;">Удвоить</button>
                      </div>
                  </div>

                  <!-- Рука игрока -->
                  <div class="hand player-hand">
                      <h3>Ваша рука</h3>
                      <div class="cards" id="playerCards"></div>
                      <div class="hand-value" id="playerValue"></div>
                  </div>

                  <!-- Панель ставок -->
                  <div class="betting-panel">
                      <div class="bet-controls">
                          <label>Сумма ставки:</label>
                          <input type="number" id="betAmount" min="10" max="1000" value="100">
                          <div class="quick-bets">
                              <button class="quick-bet" data-amount="10">10</button>
                              <button class="quick-bet" data-amount="50">50</button>
                              <button class="quick-bet" data-amount="100">100</button>
                              <button class="quick-bet" data-amount="500">500</button>
                          </div>
                          <button class="btn-place-bet" id="placeBetBtn">Сделать ставку</button>
                      </div>

                      <div class="game-controls" style="display: none;" id="newGameControls">
                          <button class="btn-new-game" id="newGameBtn">Новая игра</button>
                      </div>
                  </div>
              </div>

              <div class="game-history">
                  <h3>История игр</h3>
                  <div class="history-list" id="historyList"></div>
              </div>
          </div>
      `;

      document.querySelector('.main-content').innerHTML = gameHTML;
  }

  bindEvents() {
      document.querySelector('.btn-back').addEventListener('click', () => {
          window.casinoApp.loadMainMenu();
      });

      document.querySelectorAll('.quick-bet').forEach(btn => {
          btn.addEventListener('click', () => {
              document.getElementById('betAmount').value = btn.dataset.amount;
          });
      });

      document.getElementById('placeBetBtn').addEventListener('click', () => {
          this.placeBet();
      });

      document.getElementById('hitBtn').addEventListener('click', () => {
          this.playerHit();
      });

      document.getElementById('standBtn').addEventListener('click', () => {
          this.playerStand();
      });

      document.getElementById('doubleBtn').addEventListener('click', () => {
          this.playerDouble();
      });

      document.getElementById('newGameBtn').addEventListener('click', () => {
          this.newGame();
      });
  }

  newDeck() {
      const suits = ['♠', '♥', '♦', '♣'];
      const values = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
      
      this.deck = [];
      for (let suit of suits) {
          for (let value of values) {
              this.deck.push({ suit, value });
          }
      }
      this.shuffleDeck();
  }

  shuffleDeck() {
      for (let i = this.deck.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [this.deck[i], this.deck[j]] = [this.deck[j], this.deck[i]];
      }
  }

  dealCard(hand) {
      if (this.deck.length === 0) this.newDeck();
      return this.deck.pop();
  }

  calculateHandValue(hand) {
      let value = 0;
      let aces = 0;

      for (let card of hand) {
          if (card.value === 'A') {
              aces++;
              value += 11;
          } else if (['K', 'Q', 'J'].includes(card.value)) {
              value += 10;
          } else {
              value += parseInt(card.value);
          }
      }

      // Обработка тузов
      while (value > 21 && aces > 0) {
          value -= 10;
          aces--;
      }

      return value;
  }

  placeBet() {
      this.betAmount = parseInt(document.getElementById('betAmount').value);

      if (this.betAmount > window.casinoApp.currentBalance) {
          window.casinoApp.showNotification('Недостаточно средств!', 'error');
          return;
      }

      window.casinoApp.currentBalance -= this.betAmount;
      window.casinoApp.updateBalanceDisplay();

      this.startGame();
  }

  startGame() {
      this.playerHand = [];
      this.dealerHand = [];
      this.gameState = 'playerTurn';

      // Раздача начальных карт
      this.playerHand.push(this.dealCard(this.playerHand));
      this.dealerHand.push(this.dealCard(this.dealerHand));
      this.playerHand.push(this.dealCard(this.playerHand));
      this.dealerHand.push(this.dealCard(this.dealerHand));

      this.updateDisplay();
      this.updateGameStatus();

      document.getElementById('placeBetBtn').style.display = 'none';
      document.getElementById('playerActions').style.display = 'flex';

      // Показываем кнопку удвоения если баланс позволяет
      if (window.casinoApp.currentBalance >= this.betAmount) {
          document.getElementById('doubleBtn').style.display = 'block';
      }
  }

  playerHit() {
      this.playerHand.push(this.dealCard(this.playerHand));
      this.updateDisplay();

      const playerValue = this.calculateHandValue(this.playerHand);

      if (playerValue > 21) {
          this.endGame('playerBust');
      } else if (playerValue === 21) {
          this.playerStand();
      }
  }

  playerStand() {
      this.gameState = 'dealerTurn';
      this.dealerPlay();
  }

  playerDouble() {
      if (window.casinoApp.currentBalance >= this.betAmount) {
          window.casinoApp.currentBalance -= this.betAmount;
          window.casinoApp.updateBalanceDisplay();
          this.betAmount *= 2;

          this.playerHit();
          if (this.gameState !== 'gameOver') {
              this.playerStand();
          }
      }
  }

  dealerPlay() {
      this.updateDisplay(true); // Показываем все карты дилера

      const dealerValue = this.calculateHandValue(this.dealerHand);

      if (dealerValue < 17) {
          setTimeout(() => {
              this.dealerHand.push(this.dealCard(this.dealerHand));
              this.dealerPlay();
          }, 1000);
      } else {
          this.endGame();
      }
  }

  endGame(reason) {
      this.gameState = 'gameOver';
      const playerValue = this.calculateHandValue(this.playerHand);
      const dealerValue = this.calculateHandValue(this.dealerHand);

      let result = '';
      let winMultiplier = 0;

      if (reason === 'playerBust') {
          result = 'Перебор! Вы проиграли';
          winMultiplier = 0;
      } else if (dealerValue > 21) {
          result = 'Дилер перебрал! Вы выиграли';
          winMultiplier = 2;
      } else if (playerValue > dealerValue) {
          result = 'Вы выиграли!';
          winMultiplier = 2;
      } else if (playerValue === dealerValue) {
          result = 'Ничья! Ставка возвращена';
          winMultiplier = 1;
      } else {
          result = 'Дилер выиграл';
          winMultiplier = 0;
      }

      // Блэкджек pays 3:2
      if (playerValue === 21 && this.playerHand.length === 2 && winMultiplier > 0) {
          winMultiplier = 2.5;
          result += ' (Блэкджек!)';
      }

      const winAmount = this.betAmount * winMultiplier;
      window.casinoApp.currentBalance += winAmount;
      window.casinoApp.updateBalanceDisplay();

      this.updateGameStatus(result);
      this.addToHistory(result, winAmount);

      document.getElementById('playerActions').style.display = 'none';
      document.getElementById('newGameControls').style.display = 'block';
  }

  newGame() {
      this.playerHand = [];
      this.dealerHand = [];
      this.gameState = 'betting';

      document.getElementById('placeBetBtn').style.display = 'block';
      document.getElementById('playerActions').style.display = 'none';
      document.getElementById('newGameControls').style.display = 'none';
      document.getElementById('doubleBtn').style.display = 'none';

      this.updateDisplay();
      this.updateGameStatus('Сделайте ставку');
  }

  updateDisplay(showAllDealerCards = false) {
      this.updateHandDisplay('playerCards', this.playerHand, 'playerValue');
      this.updateHandDisplay('dealerCards', this.dealerHand, 'dealerValue', showAllDealerCards);
  }

  updateHandDisplay(cardsElementId, hand, valueElementId, showAll = true) {
      const cardsElement = document.getElementById(cardsElementId);
      const valueElement = document.getElementById(valueElementId);

      cardsElement.innerHTML = hand.map((card, index) => {
          if (!showAll && index === 0 && hand === this.dealerHand && this.gameState === 'playerTurn') {
              return `<div class="card hidden">?</div>`;
          }
          return `<div class="card ${card.suit}">${card.value}${card.suit}</div>`;
      }).join('');

      if (showAll || hand !== this.dealerHand || this.gameState !== 'playerTurn') {
          const value = this.calculateHandValue(hand);
          valueElement.textContent = `Очки: ${value}`;
          
          if (value > 21) {
              valueElement.style.color = '#ff3366';
          } else if (value === 21) {
              valueElement.style.color = '#00ff88';
          } else {
              valueElement.style.color = '#ffffff';
          }
      } else {
          valueElement.textContent = 'Очки: ?';
          valueElement.style.color = '#ffffff';
      }
  }

  updateGameStatus(status) {
      document.getElementById('gameStatus').textContent = status;
  }

  addToHistory(result, amount) {
      const historyList = document.getElementById('historyList');
      const historyItem = document.createElement('div');
      historyItem.className = 'history-item';
      historyItem.innerHTML = `
          <span class="result">${result}</span>
          <span class="amount">${amount > 0 ? '+' + amount + '₽' : ''}</span>
          <span class="time">${new Date().toLocaleTimeString()}</span>
      `;
      
      historyList.insertBefore(historyItem, historyList.firstChild);
      
      if (historyList.children.length > 10) {
          historyList.removeChild(historyList.lastChild);
      }
  }
}

window.BlackjackGame = BlackjackGame;