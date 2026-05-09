
let stuff = [
    { id: 'oxy',  name: 'Кисень',  icon: '💨', val: 60, max: 100, unit: '%' },
    { id: 'eng',  name: 'Енергія', icon: '⚡', val: 60, max: 100, unit: 'МВт' },
    { id: 'wtr',  name: 'Вода',    icon: '💧', val: 60, max: 100, unit: 'л' },
    { id: 'food', name: 'Їжа',     icon: '🥫', val: 60, max: 100, unit: 'кг' }
];

let xp = 0;
let level = 1;
let isGameOver = false;
let currentInterval = 3000; 
let timerId = null;


const cardsBox = document.getElementById('cards');
const logList = document.getElementById('logList');
const gameOverScreen = document.getElementById('gameOverScreen');


function addLog(text) {
    let li = document.createElement('li');
    li.textContent = "[" + new Date().toLocaleTimeString('uk-UA') + "] " + text;
    logList.prepend(li);
    
    
    if (logList.children.length > 4) {
        logList.removeChild(logList.lastChild);
    }
}


function updateCard(item) {
    let card = document.getElementById('card-' + item.id);
    if (!card) return;
    
    
    card.querySelector('.val').textContent = item.val + " " + item.unit;
    
    
    let fill = card.querySelector('.fill');
    fill.style.width = (item.val / item.max) * 100 + "%";
    
    
    if (item.val < 25) {
        fill.style.background = "#ff0000";
    } else {
        fill.style.background = "#ff5e2c";
    }

    
    let btn = card.querySelector('.btn-plus');
    if (item.val >= item.max) {
        btn.disabled = true;
    } else {
        btn.disabled = false;
    }
}


function addResource(id) {
    if (isGameOver) return;
    
    let item = stuff.find(function(r) { 
        return r.id === id; 
    });

    if (item.val >= item.max) return;

    
    item.val = Math.min(item.max, item.val + 10);
    updateCard(item);

    
    xp = xp + 20;
    if (xp >= 100) {
        level = level + 1;
        xp = 0;
        addLog("📈 ДОСЯГНУТО РІВЕНЬ " + level + "!");
        
        // Починаємо прискорювати гру, якщо рівень 3 або вище
        if (level >= 3) {
            addLog("⚠️ СИСТЕМИ ПЕРЕГРІВАЮТЬСЯ: Швидкість зросла!");
            updateDifficulty();
        }
    }
    
    document.getElementById('playerXP').textContent = "Досвід: " + xp;
    document.getElementById('playerLevel').textContent = "Рівень: " + level;
}

// Функція для зміни швидкості гри
function updateDifficulty() {
    // Очищаємо старий таймер, щоб не було помилок і зайвих циклів
    if (timerId !== null) {
        clearInterval(timerId);
    }
    
    // Робимо інтервал коротшим на 500мс за кожен рівень після 3-го
    currentInterval = 3000 - (level - 3) * 500;
    
    // Гра не може бути швидшою за 0.6 секунди
    if (currentInterval < 600) {
        currentInterval = 600;
    }
    
    // Запускаємо новий цикл із новою швидкістю
    timerId = setInterval(autoDrain, currentInterval);
}

// Перевірка на програш (коли всі ресурси на нулі)
function checkGameOver() {
    let total = 0;
    stuff.forEach(function(item) {
        total = total + item.val;
    });

    if (total <= 0 && isGameOver === false) {
        isGameOver = true;
        clearInterval(timerId); // Повністю зупиняємо автоматичне списання
        gameOverScreen.classList.remove('hidden');
        document.querySelector('.cards').style.opacity = "0.3";
        addLog("❌ КРИТИЧНИЙ СТАН: БАЗУ ВТРАЧЕНО");
    }
}

// Автоматичне зменшення ресурсів (основний двигун гри)
function autoDrain() {
    if (isGameOver) return;

    // Вибираємо тільки ті ресурси, які ще не порожні
    let activeStuff = stuff.filter(function(item) {
        return item.val > 0;
    });
    
    if (activeStuff.length === 0) {
        checkGameOver();
        return;
    }

    // Випадкова картка з доступних
    let target = activeStuff[Math.floor(Math.random() * activeStuff.length)];
    
    // На високих рівнях (5+) база втрачає більше ресурсів
    let minusValue;
    if (level >= 5) {
        let options = [5, 10, 15, 20];
        minusValue = options[Math.floor(Math.random() * options.length)];
    } else {
        minusValue = (Math.random() > 0.5) ? 5 : 10;
    }
    
    target.val = Math.max(0, target.val - minusValue);
    updateCard(target);
    addLog("⚠️ Подія: " + target.name + " -" + minusValue);

    // Додаємо ефект трясіння для картки, яка отримала пошкодження
    let cardElement = document.getElementById('card-' + target.id);
    cardElement.classList.add('shake');
    setTimeout(function() {
        cardElement.classList.remove('shake');
    }, 200);

    checkGameOver();
}

// Функція створення розмітки для картки
function createCardElement(item) {
    let div = document.createElement('div');
    div.className = 'card';
    div.id = 'card-' + item.id;
    div.innerHTML = `
        <div class="icon">${item.icon}</div>
        <div class="name">${item.name}</div>
        <div class="val">${item.val} ${item.unit}</div>
        <div class="bar"><div class="fill"></div></div>
        <button class="btn-plus">+</button>
    `;
    
    div.querySelector('.btn-plus').onclick = function() {
        addResource(item.id);
    };
    
    return div;
}

// Запуск гри при завантаженні сторінки
function start() {
    cardsBox.innerHTML = '';
    stuff.forEach(function(item) {
        cardsBox.appendChild(createCardElement(item));
        updateCard(item);
    });
    
    // Запускаємо перший цикл автоматичних подій
    timerId = setInterval(autoDrain, currentInterval);
    addLog("🚀 База активована. Системи в нормі.");
}

window.addEventListener('DOMContentLoaded', start);