const ws = new WebSocket('ws://' + location.host);
const chatDiv = document.getElementById('chat');
const msgInput = document.getElementById('msg');
const nameInput = document.getElementById('name');
const onlineSpan = document.getElementById('online');

let userName = nameInput.value.trim() || 'Аноним';

ws.onopen = () => {
    chatDiv.innerHTML += '<p style="color:green">Система: Подключено к чату!</p>';
};

ws.onmessage = (event) => {
    try {
        const data = JSON.parse(event.data);
        if (data.type === 'online') {
            onlineSpan.textContent = data.count;
            onlineSpan.innerHTML=data.count;
            return;
        }
        
    } catch (e) {
        // Это обычное текстовое сообщение
        const p = document.createElement('p');
        p.textContent = event.data;
        p.style.margin = '5px 0';
        chatDiv.appendChild(p);
        chatDiv.scrollTop = chatDiv.scrollHeight;
    }
};

// Функция для кнопки "Отправить"
function sendMsg() {
    const text = msgInput.value.trim();
    if (text) {
        ws.send(`[${userName}]: ${text}`);
        msgInput.value = '';
    }
}

// Функция для кнопки "Войти"
function setName() {
    userName = nameInput.value.trim() || 'Аноним';
    chatDiv.innerHTML += `<p style="color:blue">Система: Ваш ник изменен на ${userName}</p>`;
}


// Отправка по Enter
msgInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendMsg();
});


function online(){

}