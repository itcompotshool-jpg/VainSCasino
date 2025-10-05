class AuthManager {
  constructor() {
    this.isLoggedIn = false;
    this.currentUser = null;
    this.init();
  }

  init() {
    this.checkAuthStatus();
    this.setupDemoAuth();
  }

  checkAuthStatus() {
    // В демо-версии всегда "залогинен"
    this.isLoggedIn = true;
    this.currentUser = {
      id: 'demo_user',
      username: 'Demo Player',
      balance: 1000.0,
      registrationDate: new Date().toISOString(),
    };

    // Сохраняем в localStorage для демонстрации
    localStorage.setItem('vainsCasino_user', JSON.stringify(this.currentUser));
  }

  setupDemoAuth() {
    console.log('Демо-режим активирован. Пользователь: ', this.currentUser);

    // Периодическое обновление онлайн-статистики
    setInterval(() => {
      this.updateOnlineStats();
    }, 10000);
  }

  updateOnlineStats() {
    const playersElements = document.querySelectorAll('.players-online');
    playersElements.forEach((element) => {
      const current = parseInt(element.textContent);
      const change = Math.floor(Math.random() * 21) - 10; // -10 to +10
      const newCount = Math.max(100, current + change);
      element.textContent = newCount.toLocaleString('ru-RU') + ' игроков';
    });
  }

  // Методы для будущей реализации
  async login(email, password) {
    return new Promise((resolve) => {
      setTimeout(() => {
        this.isLoggedIn = true;
        this.currentUser = {
          id: 'user_' + Date.now(),
          username: email.split('@')[0],
          balance: 1000.0,
          registrationDate: new Date().toISOString(),
        };
        localStorage.setItem(
          'vainsCasino_user',
          JSON.stringify(this.currentUser)
        );
        resolve(this.currentUser);
      }, 1000);
    });
  }

  logout() {
    this.isLoggedIn = false;
    this.currentUser = null;
    localStorage.removeItem('vainsCasino_user');
  }

  getCurrentUser() {
    return this.currentUser;
  }

  isAuthenticated() {
    return this.isLoggedIn;
  }

  // Обновление баланса пользователя
  updateUserBalance(amount) {
    if (this.currentUser) {
      this.currentUser.balance += amount;
      localStorage.setItem(
        'vainsCasino_user',
        JSON.stringify(this.currentUser)
      );
    }
  }
}

// Инициализация менеджера аутентификации
document.addEventListener('DOMContentLoaded', () => {
  window.authManager = new AuthManager();
});
