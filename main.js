class VainSCasino {
  constructor() {
      this.currentBalance = 1000.00;
      this.currency = '₽';
      this.theme = 'dark';
      this.init();
  }

  init() {
      this.bindEvents();
      this.loadUserPreferences();
      this.updateBalanceDisplay();
  }

  bindEvents() {
      // Кнопки игр
      document.querySelectorAll('.btn-play').forEach(button => {
          button.addEventListener('click', (e) => {
              const gameCard = e.target.closest('.game-card');
              const gameType = gameCard.dataset.game;
              this.startGame(gameType);
          });
      });

      // Кнопки шапки
      document.getElementById('depositBtn').addEventListener('click', () => {
          this.showDepositModal();
      });

      document.getElementById('settingsBtn').addEventListener('click', () => {
          this.showSettingsModal();
      });
  }

  startGame(gameType) {
      // Анимация перехода к игре
      const gameCard = document.querySelector(`[data-game="${gameType}"]`);
      this.animateGameStart(gameCard);

      // Загрузка соответствующего игрового модуля
      setTimeout(() => {
          switch(gameType) {
              case 'roulette':
                  this.loadRouletteGame();
                  break;
              case 'crash':
                  this.loadCrashGame();
                  break;
              case 'blackjack':
                  this.loadBlackjackGame();
                  break;
              case 'sports':
                  this.loadSportsBetting();
                  break;
          }
      }, 1000);
  }

  animateGameStart(gameCard) {
      gameCard.style.transform = 'scale(0.95)';
      gameCard.style.transition = 'all 0.3s ease';
      
      setTimeout(() => {
          gameCard.style.transform = 'scale(1)';
      }, 300);

      // Эффект частиц
      this.createParticleEffect(gameCard);
  }

  createParticleEffect(element) {
      const rect = element.getBoundingClientRect();
      const particles = 10;
      
      for (let i = 0; i < particles; i++) {
          const particle = document.createElement('div');
          particle.style.cssText = `
              position: fixed;
              width: 4px;
              height: 4px;
              background: var(--primary-green);
              border-radius: 50%;
              pointer-events: none;
              left: ${rect.left + rect.width/2}px;
              top: ${rect.top + rect.height/2}px;
              z-index: 1000;
          `;
          
          document.body.appendChild(particle);
          
          const angle = Math.random() * Math.PI * 2;
          const velocity = 2 + Math.random() * 3;
          const vx = Math.cos(angle) * velocity;
          const vy = Math.sin(angle) * velocity;
          
          let opacity = 1;
          const animate = () => {
              particle.style.left = parseFloat(particle.style.left) + vx + 'px';
              particle.style.top = parseFloat(particle.style.top) + vy + 'px';
              opacity -= 0.02;
              particle.style.opacity = opacity;
              
              if (opacity > 0) {
                  requestAnimationFrame(animate);
              } else {
                  particle.remove();
              }
          };
          
          animate();
      }
  }

  showDepositModal() {
      const modal = document.getElementById('depositModal');
      modal.style.display = 'block';
  }

  showSettingsModal() {
      const modal = document.getElementById('settingsModal');
      modal.style.display = 'block';
  }

  updateBalanceDisplay() {
      const balanceElement = document.querySelector('.balance-amount');
      const currencyElement = document.querySelector('.currency');
      
      balanceElement.textContent = this.currentBalance.toLocaleString('ru-RU', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2
      });
      currencyElement.textContent = this.currency;
  }

  loadUserPreferences() {
      const savedTheme = localStorage.getItem('vainsCasino_theme');
      const savedCurrency = localStorage.getItem('vainsCasino_currency');
      
      if (savedTheme) this.theme = savedTheme;
      if (savedCurrency) this.currency = savedCurrency;
      
      this.applyTheme();
  }

  saveUserPreferences() {
      localStorage.setItem('vainsCasino_theme', this.theme);
      localStorage.setItem('vainsCasino_currency', this.currency);
  }

  applyTheme() {
      if (this.theme === 'light') {
          document.documentElement.style.setProperty('--dark-bg', '#f0f0f0');
          document.documentElement.style.setProperty('--card-bg', '#ffffff');
          document.documentElement.style.setProperty('--text-light', '#333333');
          document.documentElement.style.setProperty('--text-gray', '#666666');
      } else {
          document.documentElement.style.setProperty('--dark-bg', '#0a0a0a');
          document.documentElement.style.setProperty('--card-bg', '#1a1a1a');
          document.documentElement.style.setProperty('--text-light', '#ffffff');
          document.documentElement.style.setProperty('--text-gray', '#888888');
      }
  }

  showNotification(message, type = 'success') {
      const notification = document.createElement('div');
      notification.className = `notification ${type}`;
      notification.textContent = message;
      notification.style.cssText = `
          position: fixed;
          top: 20px;
          right: 20px;
          background: ${type === 'success' ? 'var(--primary-green)' : 'var(--accent-red)'};
          color: var(--dark-bg);
          padding: 1rem 2rem;
          border-radius: 10px;
          z-index: 3000;
          font-weight: bold;
          transform: translateX(100%);
          transition: transform 0.3s ease;
      `;
      
      document.body.appendChild(notification);
      
      setTimeout(() => {
          notification.style.transform = 'translateX(0)';
      }, 100);
      
      setTimeout(() => {
          notification.style.transform = 'translateX(100%)';
          setTimeout(() => notification.remove(), 300);
      }, 3000);
  }

  // Методы для загрузки игр
  loadRouletteGame() {
      try {
          if (window.RouletteGame) {
              new window.RouletteGame();
              this.showNotification('Рулетка загружена!', 'success');
          }
      } catch (error) {
          console.error('Ошибка загрузки рулетки:', error);
          this.showNotification('Ошибка загрузки игры', 'error');
      }
  }

  loadCrashGame() {
      try {
          if (window.CrashGame) {
              new window.CrashGame();
              this.showNotification('Краш загружен!', 'success');
          }
      } catch (error) {
          console.error('Ошибка загрузки краша:', error);
          this.showNotification('Ошибка загрузки игры', 'error');
      }
  }

  loadBlackjackGame() {
      try {
          if (window.BlackjackGame) {
              new window.BlackjackGame();
              this.showNotification('Блэкджек загружен!', 'success');
          }
      } catch (error) {
          console.error('Ошибка загрузки блэкджека:', error);
          this.showNotification('Ошибка загрузки игры', 'error');
      }
  }

  loadSportsBetting() {
      try {
          if (window.SportsBetting) {
              new window.SportsBetting();
              this.showNotification('Ставки на спорт загружены!', 'success');
          }
      } catch (error) {
          console.error('Ошибка загрузки ставок на спорт:', error);
          this.showNotification('Ошибка загрузки игры', 'error');
      }
  }

  loadMainMenu() {
      // Перезагрузка главного меню
      window.location.reload();
  }
}

// Инициализация приложения
document.addEventListener('DOMContentLoaded', () => {
  window.casinoApp = new VainSCasino();
});