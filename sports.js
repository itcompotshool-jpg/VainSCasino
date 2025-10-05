class SportsBetting {
  constructor() {
    this.sports = {
      esports: {
        name: 'Киберспорт',
        teams: [
          'G2',
          "Na'Vi",
          'Alpha',
          'XfatTeam',
          'LokiFAst',
          'Deadline',
          'Unity',
        ],
        matches: [],
      },
      football: {
        name: 'Футбол',
        teams: [
          'Реал Мадрид',
          'Барселона',
          'Манчестер Юнайтед',
          'Ливерпуль',
          'Бавария',
          'ПСЖ',
        ],
        matches: [],
      },
      hockey: {
        name: 'Хоккей',
        teams: [
          'СКА',
          'ЦСКА',
          'Ак Барс',
          'Металлург',
          'Салават Юлаев',
          'Динамо',
        ],
        matches: [],
      },
    };
    this.currentSport = 'esports';
    this.currentBets = [];
    this.betSlip = [];
    this.init();
  }

  init() {
    this.generateMatches();
    this.createGameInterface();
    this.bindEvents();
    this.displayMatches();
  }

  generateMatches() {
    for (let sport in this.sports) {
      const sportData = this.sports[sport];
      sportData.matches = [];

      //  6 матчей для каждого вида спорта
      for (let i = 0; i < 6; i++) {
        const team1 =
          sportData.teams[Math.floor(Math.random() * sportData.teams.length)];
        let team2 =
          sportData.teams[Math.floor(Math.random() * sportData.teams.length)];

        while (team2 === team1) {
          team2 =
            sportData.teams[Math.floor(Math.random() * sportData.teams.length)];
        }

        const match = {
          id: `${sport}_${i}`,
          team1,
          team2,
          date: this.generateFutureDate(),
          odds: {
            team1: (1.5 + Math.random() * 2).toFixed(2),
            draw: (2 + Math.random() * 1.5).toFixed(2),
            team2: (1.5 + Math.random() * 2).toFixed(2),
          },
        };

        sportData.matches.push(match);
      }
    }
  }

  generateFutureDate() {
    const date = new Date();
    date.setDate(date.getDate() + Math.floor(Math.random() * 7) + 1);
    date.setHours(Math.floor(Math.random() * 24), 0, 0, 0);
    return date.toLocaleString('ru-RU');
  }

  createGameInterface() {
    const gameHTML = `
          <div class="sports-betting">
              <div class="game-header">
                  <h2>Ставки на спорт</h2>
                  <button class="btn-back">← Назад</button>
              </div>

              <div class="sports-container">
                  <!-- Панель видов спорта -->
                  <div class="sports-sidebar">
                      <h3>Виды спорта</h3>
                      <div class="sport-buttons">
                          <button class="sport-btn active" data-sport="esports">
                              🎮 Киберспорт
                          </button>
                          <button class="sport-btn" data-sport="football">
                              ⚽ Футбол
                          </button>
                          <button class="sport-btn" data-sport="hockey">
                              🏒 Хоккей
                          </button>
                      </div>

                      <!-- Купон ставок -->
                      <div class="bet-slip">
                          <h3>Ваш купон</h3>
                          <div class="bets-list" id="betsList"></div>
                          <div class="slip-controls">
                              <div class="total-bet">
                                  <label>Сумма ставки:</label>
                                  <input type="number" id="slipAmount" min="10" max="1000" value="100">
                              </div>
                              <div class="potential-win">
                                  Возможный выигрыш: <span id="potentialWin">0</span>₽
                              </div>
                              <button class="btn-place-bet" id="placeBetBtn">Сделать ставку</button>
                          </div>
                      </div>
                  </div>

                  <!-- Список матчей -->
                  <div class="matches-panel">
                      <h3 id="currentSportTitle">Киберспорт - Предстоящие матчи</h3>
                      <div class="matches-list" id="matchesList">
                          <!-- Матчи будут загружены здесь -->
                      </div>
                  </div>
              </div>

              <div class="betting-history">
                  <h3>История ставок</h3>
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

    // Переключение видов спорта
    document.querySelectorAll('.sport-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document
          .querySelectorAll('.sport-btn')
          .forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        this.currentSport = btn.dataset.sport;
        this.displayMatches();
      });
    });

    // Обновление потенциального выигрыша
    document.getElementById('slipAmount').addEventListener('input', () => {
      this.updatePotentialWin();
    });

    // Размещение ставки
    document.getElementById('placeBetBtn').addEventListener('click', () => {
      this.placeBet();
    });
  }

  displayMatches() {
    const matchesList = document.getElementById('matchesList');
    const sportData = this.sports[this.currentSport];

    document.getElementById(
      'currentSportTitle'
    ).textContent = `${sportData.name} - Предстоящие матчи`;

    matchesList.innerHTML = sportData.matches
      .map(
        (match) => `
          <div class="match-card">
              <div class="match-header">
                  <span class="match-date">${match.date}</span>
              </div>
              <div class="match-teams">
                  <div class="team">
                      <span class="team-name">${match.team1}</span>
                      <button class="odds-btn" data-match="${match.id}" data-bet="team1">
                          ${match.odds.team1}
                      </button>
                  </div>
                  <div class="vs">VS</div>
                  <div class="team">
                      <button class="odds-btn" data-match="${match.id}" data-bet="draw">
                          ${match.odds.draw}
                      </button>
                      <span class="team-name">${match.team2}</span>
                  </div>
              </div>
              <div class="match-odds">
                  <span>Ничья: ${match.odds.draw}</span>
              </div>
          </div>
      `
      )
      .join('');

    // Привязка событий к кнопкам коэффициентов
    document.querySelectorAll('.odds-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.addToBetSlip(
          btn.dataset.match,
          btn.dataset.bet,
          parseFloat(btn.textContent)
        );
      });
    });
  }

  addToBetSlip(matchId, betType, odds) {
    const match = this.findMatchById(matchId);
    if (!match) return;

    const betDescription = this.getBetDescription(match, betType);

    // Проверяем, не добавлена ли уже эта ставка
    const existingBet = this.betSlip.find(
      (bet) => bet.matchId === matchId && bet.betType === betType
    );

    if (existingBet) {
      window.casinoApp.showNotification('Эта ставка уже в купоне!', 'error');
      return;
    }

    const bet = {
      matchId,
      betType,
      odds,
      description: betDescription,
    };

    this.betSlip.push(bet);
    this.updateBetSlip();
    window.casinoApp.showNotification('Ставка добавлена в купон!', 'success');
  }

  findMatchById(matchId) {
    for (let sport in this.sports) {
      const match = this.sports[sport].matches.find((m) => m.id === matchId);
      if (match) return match;
    }
    return null;
  }

  getBetDescription(match, betType) {
    switch (betType) {
      case 'team1':
        return `${match.team1} - Победа`;
      case 'team2':
        return `${match.team2} - Победа`;
      case 'draw':
        return `${match.team1} vs ${match.team2} - Ничья`;
      default:
        return 'Неизвестная ставка';
    }
  }

  updateBetSlip() {
    const betsList = document.getElementById('betsList');

    if (this.betSlip.length === 0) {
      betsList.innerHTML =
        '<div class="empty-slip">Добавьте ставки в купон</div>';
      document.getElementById('placeBetBtn').disabled = true;
    } else {
      betsList.innerHTML = this.betSlip
        .map(
          (bet, index) => `
              <div class="bet-item">
                  <div class="bet-description">${bet.description}</div>
                  <div class="bet-odds">Коэф: ${bet.odds}</div>
                  <button class="remove-bet" data-index="${index}">×</button>
              </div>
          `
        )
        .join('');

      document.getElementById('placeBetBtn').disabled = false;

      // Привязка событий удаления ставок
      document.querySelectorAll('.remove-bet').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.removeFromBetSlip(parseInt(btn.dataset.index));
        });
      });
    }

    this.updatePotentialWin();
  }

  removeFromBetSlip(index) {
    this.betSlip.splice(index, 1);
    this.updateBetSlip();
  }

  updatePotentialWin() {
    if (this.betSlip.length === 0) {
      document.getElementById('potentialWin').textContent = '0';
      return;
    }

    const betAmount =
      parseFloat(document.getElementById('slipAmount').value) || 0;
    const totalOdds = this.betSlip.reduce((acc, bet) => acc * bet.odds, 1);
    const potentialWin = betAmount * totalOdds;

    document.getElementById('potentialWin').textContent =
      potentialWin.toFixed(2);
  }

  placeBet() {
    const betAmount = parseFloat(document.getElementById('slipAmount').value);

    if (betAmount > window.casinoApp.currentBalance) {
      window.casinoApp.showNotification('Недостаточно средств!', 'error');
      return;
    }

    if (this.betSlip.length === 0) {
      window.casinoApp.showNotification('Добавьте ставки в купон!', 'error');
      return;
    }

    // Симуляция результата ставки
    const totalOdds = this.betSlip.reduce((acc, bet) => acc * bet.odds, 1);
    const won = Math.random() > 0.4; // 60% шанс на выигрыш для демо
    const winAmount = won ? betAmount * totalOdds : 0;

    window.casinoApp.currentBalance -= betAmount;
    window.casinoApp.currentBalance += winAmount;
    window.casinoApp.updateBalanceDisplay();

    this.addToHistory(betAmount, winAmount, won);
    this.betSlip = [];
    this.updateBetSlip();

    if (won) {
      window.casinoApp.showNotification(
        `Ставка выиграла! +${winAmount.toFixed(2)}₽`,
        'success'
      );
    } else {
      window.casinoApp.showNotification('Ставка проиграла', 'error');
    }
  }

  addToHistory(betAmount, winAmount, won) {
    const historyList = document.getElementById('historyList');
    const historyItem = document.createElement('div');
    historyItem.className = `history-item ${won ? 'won' : 'lost'}`;
    historyItem.innerHTML = `
          <span class="bet-info">Мультиставка (${
            this.betSlip.length
          } событий)</span>
          <span class="bet-amount">${betAmount}₽</span>
          <span class="result">${
            won ? `+${winAmount.toFixed(2)}₽` : 'Проигрыш'
          }</span>
          <span class="time">${new Date().toLocaleTimeString()}</span>
      `;

    historyList.insertBefore(historyItem, historyList.firstChild);

    if (historyList.children.length > 10) {
      historyList.removeChild(historyList.lastChild);
    }
  }
}

window.SportsBetting = SportsBetting;
