class CrashGame {
  constructor() {
      this.betAmount = 0;
      this.currentMultiplier = 1.00;
      this.isGameRunning = false;
      this.isCrashed = false;
      this.autoCashout = 0;
      this.gameHistory = [];
      this.otherBets = this.generateOtherBets();
      this.viewMode = 'history'; // 'history' или 'otherBets'
      this.init();
  }

  init() {
      this.createGameInterface();
      this.bindEvents();
      this.startNewRound();
  }

  createGameInterface() {
      const gameHTML = `
          <div class="crash-game">
              <div class="game-header">
                  <h2>Краш</h2>
                  <button class="btn-back">← Назад</button>
              </div>

              <div class="crash-container">
                  <div class="multiplier-display">
                      <div class="current-multiplier" id="currentMultiplier">1.00x</div>
                      <div class="multiplier-graph" id="multiplierGraph">
                          <canvas id="crashCanvas"></canvas>
                      </div>
                  </div>

                  <div class="game-controls">
                      <div class="bet-controls">
                          <div class="bet-amount-control">
                              <label>Сумма ставки:</label>
                              <input type="number" id="betAmount" min="10" max="1000" value="100">
                              <div class="quick-bets">
                                  <button class="quick-bet" data-amount="10">10</button>
                                  <button class="quick-bet" data-amount="50">50</button>
                                  <button class="quick-bet" data-amount="100">100</button>
                                  <button class="quick-bet" data-amount="500">500</button>
                              </div>
                          </div>

                          <div class="auto-cashout">
                              <label>Авто-вывод:</label>
                              <input type="number" id="autoCashout" min="1.1" max="100" step="0.1" value="2.0">
                              <span>x</span>
                          </div>

                          <button class="btn-place-bet" id="placeBetBtn">Сделать ставку</button>
                          <button class="btn-cashout" id="cashoutBtn" disabled>Забрать</button>
                      </div>
                  </div>

                  <div class="bets-panel">
                      <div class="panel-header">
                          <button class="tab-button ${this.viewMode === 'history' ? 'active' : ''}" data-tab="history">
                              📊 История
                          </button>
                          <button class="tab-button ${this.viewMode === 'otherBets' ? 'active' : ''}" data-tab="otherBets">
                              🔍 Ставки других
                              <div class="search-animation">🔍</div>
                          </button>
                      </div>

                      <div class="panel-content">
                          <div class="history-list" id="historyList" style="display: ${this.viewMode === 'history' ? 'block' : 'none'}">
                              <!-- История будет заполняться динамически -->
                          </div>
                          <div class="other-bets-list" id="otherBetsList" style="display: ${this.viewMode === 'otherBets' ? 'block' : 'none'}">
                              <!-- Ставки других игроков -->
                          </div>
                      </div>
                  </div>
              </div>
          </div>
      `;

      document.querySelector('.main-content').innerHTML = gameHTML;
      this.initCanvas();
  }

  initCanvas() {
      this.canvas = document.getElementById('crashCanvas');
      this.ctx = this.canvas.getContext('2d');
      this.canvas.width = this.canvas.offsetWidth;
      this.canvas.height = this.canvas.offsetHeight;
      
      this.points = [];
      this.startTime = Date.now();
  }

  bindEvents() {
      // Кнопка назад
      document.querySelector('.btn-back').addEventListener('click', () => {
          window.casinoApp.loadMainMenu();
      });

      // Быстрые ставки
      document.querySelectorAll('.quick-bet').forEach(btn => {
          btn.addEventListener('click', () => {
              document.getElementById('betAmount').value = btn.dataset.amount;
          });
      });

      // Сделать ставку
      document.getElementById('placeBetBtn').addEventListener('click', () => {
          this.placeBet();
      });

      // Забрать выигрыш
      document.getElementById('cashoutBtn').addEventListener('click', () => {
          this.cashout();
      });

      // Переключение вкладок
      document.querySelectorAll('.tab-button').forEach(btn => {
          btn.addEventListener('click', () => {
              this.switchTab(btn.dataset.tab);
          });
      });
  }

  switchTab(tab) {
      this.viewMode = tab;
      
      document.querySelectorAll('.tab-button').forEach(btn => {
          btn.classList.remove('active');
      });
      document.querySelector(`[data-tab="${tab}"]`).classList.add('active');

      document.getElementById('historyList').style.display = tab === 'history' ? 'block' : 'none';
      document.getElementById('otherBetsList').style.display = tab === 'otherBets' ? 'block' : 'none';

      if (tab === 'otherBets') {
          this.updateOtherBets();
      }
  }

  placeBet() {
      if (this.isGameRunning) return;

      this.betAmount = parseInt(document.getElementById('betAmount').value);
      this.autoCashout = parseFloat(document.getElementById('autoCashout').value);

      if (this.betAmount > window.casinoApp.currentBalance) {
          window.casinoApp.showNotification('Недостаточно средств!', 'error');
          return;
      }

      this.isGameRunning = true;
      document.getElementById('placeBetBtn').disabled = true;
      document.getElementById('cashoutBtn').disabled = false;

      window.casinoApp.currentBalance -= this.betAmount;
      window.casinoApp.updateBalanceDisplay();

      this.startGame();
  }

  startGame() {
      this.currentMultiplier = 1.00;
      this.isCrashed = false;
      this.startTime = Date.now();
      this.points = [];

      this.gameLoop();
  }

  gameLoop() {
      if (!this.isGameRunning) return;

      const elapsed = (Date.now() - this.startTime) / 1000;
      
      // Формула для роста множителя (может crashнуть в любой момент)
      const crashPoint = this.generateCrashPoint();
      this.currentMultiplier = Math.min(this.calculateMultiplier(elapsed), crashPoint);

      this.updateDisplay();
      this.drawGraph();

      // Проверка автовывода
      if (this.autoCashout > 0 && this.currentMultiplier >= this.autoCashout) {
          this.cashout();
          return;
      }

      // Проверка краша
      if (this.currentMultiplier >= crashPoint) {
          this.crash();
          return;
      }

      requestAnimationFrame(() => this.gameLoop());
  }

  generateCrashPoint() {
      // Алгоритм определения точки краша (упрощенный)
      const r = Math.random();
      return Math.max(1.1, 1 / (1 - r) * 0.05);
  }

  calculateMultiplier(time) {
      // Экспоненциальный рост множителя
      return Math.pow(1.05, time * 10);
  }

  updateDisplay() {
      const multiplierElement = document.getElementById('currentMultiplier');
      multiplierElement.textContent = this.currentMultiplier.toFixed(2) + 'x';
      
      // Изменение цвета при росте множителя
      if (this.currentMultiplier > 5) {
          multiplierElement.style.color = '#ff3366';
      } else if (this.currentMultiplier > 2) {
          multiplierElement.style.color = '#ffd700';
      } else {
          multiplierElement.style.color = '#00ff88';
      }
  }

  drawGraph() {
      const time = (Date.now() - this.startTime) / 1000;
      this.points.push({ time, multiplier: this.currentMultiplier });

      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      
      // Рисование сетки
      this.ctx.strokeStyle = '#333';
      this.ctx.lineWidth = 1;
      for (let i = 1; i <= 10; i++) {
          const y = this.canvas.height - (i / 10) * this.canvas.height;
          this.ctx.beginPath();
          this.ctx.moveTo(0, y);
          this.ctx.lineTo(this.canvas.width, y);
          this.ctx.stroke();
      }

      // Рисование графика
      this.ctx.strokeStyle = '#00ff88';
      this.ctx.lineWidth = 3;
      this.ctx.beginPath();

      this.points.forEach((point, index) => {
          const x = (point.time / 10) * this.canvas.width;
          const y = this.canvas.height - (point.multiplier / 10) * this.canvas.height;
          
          if (index === 0) {
              this.ctx.moveTo(x, y);
          } else {
              this.ctx.lineTo(x, y);
          }
      });

      this.ctx.stroke();
  }

  cashout() {
      if (!this.isGameRunning || this.isCrashed) return;

      const winAmount = this.betAmount * this.currentMultiplier;
      window.casinoApp.currentBalance += winAmount;
      window.casinoApp.updateBalanceDisplay();

      this.addToHistory(this.currentMultiplier, true, winAmount);
      this.resetGame();

      window.casinoApp.showNotification(`Вы успешно забрали ${winAmount.toFixed(2)}₽!`, 'success');
  }

  crash() {
      this.isCrashed = true;
      this.addToHistory(this.currentMultiplier, false, 0);
      this.resetGame();

      document.getElementById('currentMultiplier').textContent = 'КРАШ!';
      document.getElementById('currentMultiplier').style.color = '#ff3366';

      window.casinoApp.showNotification('Краш! Ставка проиграна.', 'error');
  }

  resetGame() {
      this.isGameRunning = false;
      document.getElementById('placeBetBtn').disabled = false;
      document.getElementById('cashoutBtn').disabled = true;

      setTimeout(() => {
          this.startNewRound();
      }, 3000);
  }

  startNewRound() {
      document.getElementById('currentMultiplier').textContent = '1.00x';
      document.getElementById('currentMultiplier').style.color = '#00ff88';
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }

  addToHistory(multiplier, won, amount) {
      const historyItem = {
          multiplier: multiplier.toFixed(2),
          won,
          amount: amount.toFixed(2),
          timestamp: new Date().toLocaleTimeString()
      };

      this.gameHistory.unshift(historyItem);
      this.updateHistoryDisplay();

      // Сохраняем только последние 20 записей
      if (this.gameHistory.length > 20) {
          this.gameHistory.pop();
      }
  }

  updateHistoryDisplay() {
      const historyList = document.getElementById('historyList');
      historyList.innerHTML = this.gameHistory.map(item => `
          <div class="history-item ${item.won ? 'won' : 'lost'}">
              <span class="multiplier">${item.multiplier}x</span>
              <span class="result">${item.won ? `+${item.amount}₽` : 'Краш'}</span>
              <span class="time">${item.timestamp}</span>
          </div>
      `).join('');
  }

  generateOtherBets() {
      // Генерация демо-ставок других игроков
      const bets = [];
      const players = ['Игрок_1', 'CoolGamer', 'ProBet', 'Lucky', 'Winner', 'NewPlayer'];
      
      for (let i = 0; i < 15; i++) {
          bets.push({
              player: players[Math.floor(Math.random() * players.length)],
              amount: (Math.floor(Math.random() * 20) + 1) * 50,
              autoCashout: (Math.random() * 10 + 1).toFixed(1),
              won: Math.random() > 0.3
          });
      }
      
      return bets;
  }

  updateOtherBets() {
      const otherBetsList = document.getElementById('otherBetsList');
      otherBetsList.innerHTML = this.otherBets.map(bet => `
          <div class="other-bet-item ${bet.won ? 'won' : 'lost'}">
              <span class="player-name">${bet.player}</span>
              <span class="bet-amount">${bet.amount}₽</span>
              <span class="auto-cashout-value">до ${bet.autoCashout}x</span>
              <span class="bet-result">${bet.won ? '✅' : '❌'}</span>
          </div>
      `).join('');
  }
}

window.CrashGame = CrashGame;