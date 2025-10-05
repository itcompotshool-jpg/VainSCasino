// Рулетка
class RouletteGame {
  constructor() {
    this.betAmount = 0;
    this.currentBet = null;
    this.isSpinning = false;
    this.wheelNumbers = this.generateWheelNumbers();
    this.init();
  }

  init() {
    this.createWheel();
    this.bindEvents();
  }

  generateWheelNumbers() {
    // Генерация чисел от 1 до 14 с цветами
    const numbers = [];
    for (let i = 1; i <= 14; i++) {
      let color;
      if (i === 14) {
        color = 'green'; // Зеленый для 14
      } else if (i % 2 === 0) {
        color = 'black';
      } else {
        color = 'red';
      }

      numbers.push({ number: i, color });
    }
    return numbers;
  }

  createWheel() {
    // Создание визуального представления рулетки
    const wheel = document.createElement('div');
    wheel.className = 'roulette-wheel-container';
    wheel.innerHTML = this.getWheelHTML();

    // Добавление на страницу
    document.querySelector('.main-content').innerHTML = '';
    document.querySelector('.main-content').appendChild(wheel);
  }

  getWheelHTML() {
    return `
          <div class="roulette-game">
              <div class="roulette-header">
                  <h2>Рулетка</h2>
                  <button class="btn-back">← Назад</button>
              </div>
              
              <div class="roulette-container">
                  <div class="wheel">
                      ${this.wheelNumbers
                        .map(
                          (num) => `
                          <div class="wheel-number ${num.color}" data-number="${num.number}">
                              ${num.number}
                          </div>
                      `
                        )
                        .join('')}
                      <div class="wheel-pointer"></div>
                  </div>
                  
                  <div class="betting-area">
                      <div class="color-bets">
                          <div class="bet-option red" data-bet="red">Красное</div>
                          <div class="bet-option black" data-bet="black">Черное</div>
                          <div class="bet-option green" data-bet="green">Зеленое</div>
                      </div>
                      
                      <div class="number-bets">
                          ${this.wheelNumbers
                            .map(
                              (num) => `
                              <div class="number-bet ${num.color}" data-bet="${num.number}">
                                  ${num.number}
                              </div>
                          `
                            )
                            .join('')}
                      </div>
                  </div>
                  
                  <div class="bet-controls">
                      <div class="bet-amount">
                          <label>Сумма ставки:</label>
                          <input type="number" min="10" max="1000" value="100" id="betAmount">
                      </div>
                      <button class="btn-spin" id="spinBtn">Крутить</button>
                  </div>
              </div>
              
              <div class="game-history">
                  <h3>История игр</h3>
                  <div class="history-list" id="historyList"></div>
              </div>
          </div>
      `;
  }

  bindEvents() {
    // Ставки на цвета
    document.querySelectorAll('.color-bets .bet-option').forEach((bet) => {
      bet.addEventListener('click', () => {
        this.placeColorBet(bet.dataset.bet);
      });
    });

    // Ставки на числа
    document.querySelectorAll('.number-bet').forEach((bet) => {
      bet.addEventListener('click', () => {
        this.placeNumberBet(parseInt(bet.dataset.bet));
      });
    });

    // Кнопка вращения
    document.getElementById('spinBtn').addEventListener('click', () => {
      this.spinWheel();
    });

    // Кнопка назад
    document.querySelector('.btn-back').addEventListener('click', () => {
      this.returnToMainMenu();
    });
  }

  placeColorBet(color) {
    if (this.isSpinning) return;

    this.currentBet = { type: 'color', value: color };
    this.betAmount = parseInt(document.getElementById('betAmount').value);

    this.highlightBet(`[data-bet="${color}"]`);
    this.showNotification(`Ставка на ${color} - ${this.betAmount}₽`);
  }

  placeNumberBet(number) {
    if (this.isSpinning) return;

    this.currentBet = { type: 'number', value: number };
    this.betAmount = parseInt(document.getElementById('betAmount').value);

    this.highlightBet(`[data-bet="${number}"]`);
    this.showNotification(`Ставка на число ${number} - ${this.betAmount}₽`);
  }

  highlightBet(selector) {
    // Сброс предыдущих выделений
    document.querySelectorAll('.bet-option, .number-bet').forEach((el) => {
      el.classList.remove('active');
    });

    // Выделение текущей ставки
    document.querySelector(selector).classList.add('active');
  }

  spinWheel() {
    if (this.isSpinning || !this.currentBet) return;

    this.isSpinning = true;
    const spinBtn = document.getElementById('spinBtn');
    spinBtn.disabled = true;

    // Анимация вращения
    const wheel = document.querySelector('.wheel');
    const duration = 3000 + Math.random() * 2000;
    const spins = 5 + Math.random() * 3;

    wheel.style.transition = `transform ${duration}ms cubic-bezier(0.2, 0.8, 0.3, 1)`;
    wheel.style.transform = `rotate(${360 * spins}deg)`;

    // Определение результата
    setTimeout(() => {
      const result = this.getSpinResult();
      this.processResult(result);
    }, duration);
  }

  getSpinResult() {
    // Случайный результат
    const randomIndex = Math.floor(Math.random() * this.wheelNumbers.length);
    return this.wheelNumbers[randomIndex];
  }

  processResult(result) {
    this.isSpinning = false;
    document.getElementById('spinBtn').disabled = false;

    // Показ результата
    this.showResult(result);

    // Расчет выигрыша
    const winAmount = this.calculateWin(result);

    // Обновление истории
    this.addToHistory(result, winAmount);

    // Сброс ставки
    this.currentBet = null;
  }

  calculateWin(result) {
    if (!this.currentBet) return 0;

    let multiplier = 1;

    if (this.currentBet.type === 'color') {
      if (this.currentBet.value === result.color) {
        multiplier = 2; // 2x за цвет
      }
    } else if (this.currentBet.type === 'number') {
      if (this.currentBet.value === result.number) {
        multiplier = 14 * 0.995; // 13.93x за число (минус 0.5%)
      }
    }

    return this.betAmount * multiplier;
  }

  showResult(result) {
    const notification = document.createElement('div');
    notification.className = `result-notification ${result.color}`;
    notification.innerHTML = `
          <h3>Результат: ${result.number} ${result.color}</h3>
      `;

    document.querySelector('.roulette-container').appendChild(notification);

    setTimeout(() => {
      notification.remove();
    }, 3000);
  }

  addToHistory(result, winAmount) {
    const historyList = document.getElementById('historyList');
    const historyItem = document.createElement('div');
    historyItem.className = 'history-item';
    historyItem.innerHTML = `
          <span class="result-number ${result.color}">${result.number}</span>
          <span class="win-amount">${
            winAmount > 0 ? '+' + winAmount + '₽' : 'Проигрыш'
          }</span>
      `;

    historyList.insertBefore(historyItem, historyList.firstChild);

    // Ограничение истории
    if (historyList.children.length > 10) {
      historyList.removeChild(historyList.lastChild);
    }
  }

  returnToMainMenu() {
    // Возврат в главное меню
    window.casinoApp.loadMainMenu();
  }

  showNotification(message) {
    // Вспомогательный метод для уведомлений
    if (window.casinoApp && window.casinoApp.showNotification) {
      window.casinoApp.showNotification(message, 'success');
    }
  }
}

// Экспорт для использования в основном приложении
window.RouletteGame = RouletteGame;
