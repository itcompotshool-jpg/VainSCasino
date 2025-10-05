// Управление модальными окнами
class ModalManager {
  constructor() {
      this.init();
  }

  init() {
      this.bindModalEvents();
      this.showWelcomeModal();
      this.bindFormEvents();
  }

  bindModalEvents() {
      // Закрытие модальных окон
      document.querySelectorAll('.close-modal').forEach(button => {
          button.addEventListener('click', (e) => {
              this.closeModal(e.target.closest('.modal'));
          });
      });

      // Закрытие по клику вне модального окна
      document.querySelectorAll('.modal').forEach(modal => {
          modal.addEventListener('click', (e) => {
              if (e.target === modal) {
                  this.closeModal(modal);
              }
          });
      });

      // Закрытие по ESC
      document.addEventListener('keydown', (e) => {
          if (e.key === 'Escape') {
              this.closeAllModals();
          }
      });
  }

  bindFormEvents() {
      // Выбор способа оплаты
      document.querySelectorAll('.payment-method').forEach(method => {
          method.addEventListener('click', () => {
              document.querySelectorAll('.payment-method').forEach(m => m.classList.remove('active'));
              method.classList.add('active');
          });
      });

      // Обработка формы пополнения
      const depositForm = document.querySelector('.deposit-form');
      if (depositForm) {
          depositForm.addEventListener('submit', (e) => {
              e.preventDefault();
              this.processDeposit();
          });
      }

      // Обработка формы настроек
      const settingsForm = document.querySelector('.settings-form');
      if (settingsForm) {
          settingsForm.addEventListener('submit', (e) => {
              e.preventDefault();
              this.saveSettings();
          });
      }
  }

  showWelcomeModal() {
      if (!localStorage.getItem('vainsCasino_welcomeShown')) {
          const modal = document.getElementById('welcomeModal');
          this.openModal(modal);
          
          document.getElementById('understandBtn').addEventListener('click', () => {
              localStorage.setItem('vainsCasino_welcomeShown', 'true');
              this.closeModal(modal);
          });
      }
  }

  openModal(modal) {
      modal.style.display = 'block';
      document.body.style.overflow = 'hidden';
      
      const content = modal.querySelector('.modal-content');
      content.style.animation = 'modalAppear 0.3s ease-out';
  }

  closeModal(modal) {
      const content = modal.querySelector('.modal-content');
      content.style.animation = 'modalAppear 0.3s ease-out reverse';
      
      setTimeout(() => {
          modal.style.display = 'none';
          document.body.style.overflow = 'auto';
      }, 250);
  }

  closeAllModals() {
      document.querySelectorAll('.modal').forEach(modal => {
          this.closeModal(modal);
      });
  }

  processDeposit() {
      const amountInput = document.querySelector('.deposit-form input[type="number"]');
      const amount = parseFloat(amountInput.value);
      
      if (amount && window.casinoApp) {
          window.casinoApp.animateDeposit(amount);
          
          setTimeout(() => {
              this.closeModal(document.getElementById('depositModal'));
              window.casinoApp.showNotification(`Счет успешно пополнен на ${amount}${window.casinoApp.currency}`, 'success');
          }, 2000);
      }
  }

  saveSettings() {
      const themeToggle = document.querySelector('.toggle-switch input');
      const currencySelect = document.getElementById('currencySelect');
      
      if (window.casinoApp) {
          window.casinoApp.theme = themeToggle.checked ? 'dark' : 'light';
          window.casinoApp.currency = currencySelect.value === 'rub' ? '₽' : '$';
          
          window.casinoApp.applyTheme();
          window.casinoApp.updateBalanceDisplay();
          window.casinoApp.saveUserPreferences();
          
          this.closeModal(document.getElementById('settingsModal'));
          window.casinoApp.showNotification('Настройки сохранены', 'success');
      }
  }
}

// Инициализация менеджера модальных окон
document.addEventListener('DOMContentLoaded', () => {
  window.modalManager = new ModalManager();
});