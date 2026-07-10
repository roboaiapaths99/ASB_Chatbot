const chatbot = document.getElementById("chatbot");
const chatBox = document.getElementById("chat-box");
const messageInput = document.getElementById("message");
const sendButton = document.getElementById("send-button");

let sessionId = sessionStorage.getItem("chatSessionId");
if (!sessionId) {
    sessionId = "sess_" + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    sessionStorage.setItem("chatSessionId", sessionId);
}

const serviceLinks = {
    "🔢 Number Numerology": "https://asbreports.in/",
    "📱 Mobile Numerology": "https://mobile.asbreports.in/",
    "✨ Name Numerology": "https://name.asbreports.in/",
    "🃏 Tarot Reading": "https://asbreports.in/tarot",
    "📞 Consultation": "https://asbreports.in/consult",
    "🛒 Marketplace": "https://asbcrystal.in/",
    "👤 Complete Profile": "https://asbreports.in/complete-profile"
};

const welcomeMessage = `🙏 Namaste! Welcome to ASB AI Advisor.\n\nI'm your AI Numerology Expert.\n\nI'll guide you step-by-step to provide personalized numerology insights based on your details.\n\nLet's begin.`;

const chatFlowVersion = "asb-guided-v4";


document.addEventListener("DOMContentLoaded", async () => {
    if (localStorage.getItem("chatFlowVersion") !== chatFlowVersion) {
        clearStoredChat(false);
        localStorage.setItem("chatFlowVersion", chatFlowVersion);
    }

    const savedHistory = localStorage.getItem("chatHistoryHtml");
    if (savedHistory) {
        chatBox.innerHTML = savedHistory;
        chatBox.scrollTop = chatBox.scrollHeight;
    }

    const savedProgress = localStorage.getItem("chatProgressWidth");
    if (savedProgress) {
        const progressBar = document.getElementById("progress-bar");
        if (progressBar) {
            progressBar.style.width = savedProgress;
        }
    }

    const currentHistory = localStorage.getItem("chatHistoryHtml");
    const hasFirstQuestion = currentHistory && currentHistory.includes("Please enter your Full Name");
    const hasUserResponse = currentHistory && currentHistory.includes("user-message");

    if (!currentHistory) {
        appendBotMessage(welcomeMessage);
        appendFirstQuestion();
        persistChat();
        await initializeBackendFlow();
    } else if (!hasFirstQuestion && !hasUserResponse) {
        appendFirstQuestion();
        persistChat();
        await initializeBackendFlow();
    } else {
        restoreInputMode();
    }
});

document.getElementById("chat-toggle").onclick = () => {
    chatbot.style.display = "flex";
};

document.getElementById("close-btn").onclick = () => {
    chatbot.style.display = "none";
};

function clearStoredChat(reload = true) {
    localStorage.removeItem("chatHistoryHtml");
    localStorage.removeItem("chatProgressWidth");
    localStorage.removeItem("chatInputMode");
    sessionStorage.removeItem("profileComplete");
    if (reload) window.location.reload();
}

function clearChatHistory() {
    clearStoredChat(true);
}

function saveInputMode(inputType, placeholder = "Type here...") {
    localStorage.setItem("chatInputMode", JSON.stringify({ inputType, placeholder }));
}

function restoreInputMode() {
    const savedMode = localStorage.getItem("chatInputMode");
    if (!savedMode) {
        setInputMode("text", "Type here...");
        return;
    }

    try {
        const state = JSON.parse(savedMode);
        setInputMode(state.inputType || "text", state.placeholder || "Type here...");
    } catch (error) {
        setInputMode("text", "Type here...");
    }
}

function setInputMode(inputType, placeholder = "Type here...") {
    saveInputMode(inputType, placeholder);

    if (inputType === "date") {
        messageInput.type = "date";
        messageInput.disabled = false;
        messageInput.placeholder = "";
        if (sendButton) sendButton.disabled = false;
        return;
    }

    if (inputType === "button_only") {
        messageInput.type = "text";
        messageInput.value = "";
        messageInput.disabled = true;
        messageInput.placeholder = "Type here...";
        if (sendButton) sendButton.disabled = true;
        return;
    }

    messageInput.type = "text";
    messageInput.disabled = false;
    messageInput.placeholder = placeholder;
    if (sendButton) sendButton.disabled = false;
}

function appendBotMessage(message, extraHtml = "") {
    chatBox.innerHTML += `
        <div class="bot-message">
            <div>${message.replace(/\n/g, "<br>")}</div>
            ${extraHtml}
        </div>
    `;
    chatBox.scrollTop = chatBox.scrollHeight;
}

function appendFirstQuestion() {
    appendBotResponse({
        answer: "👤 Please enter your Full Name.",
        input_type: "text",
        placeholder: "Type your full name...",
        step: 1,
        total_steps: 6
    });
    setInputMode("text", "Type your full name...");
    updateProgress({ step: 1, total_steps: 6 });
}

async function initializeBackendFlow() {
    try {
        await fetch("http://127.0.0.1:8000/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                message: "Name Correction",
                session_id: sessionId
            })
        });
    } catch (error) {
        console.error(error);
    }
}

function appendUserMessage(message) {
    chatBox.innerHTML += `
        <div class="user-message">
            ${message}
        </div>
    `;
}

function appendTyping(typingId) {
    chatBox.innerHTML += `
        <div class="bot-message" id="${typingId}">
            <div style="display: flex; flex-direction: column; gap: 6px;">
                <span style="font-size: 13px; color: #6b7280;">🔮 Preparing guidance...</span>
                <div class="typing-indicator">
                    <div class="typing-dot"></div>
                    <div class="typing-dot"></div>
                    <div class="typing-dot"></div>
                </div>
            </div>
        </div>
    `;
}

function updateProgress(data) {
    const progressBar = document.getElementById("progress-bar");
    if (!progressBar) return;

    if (data.step && data.total_steps) {
        const percentage = (data.step / data.total_steps) * 100;
        progressBar.style.width = `${percentage}%`;
        localStorage.setItem("chatProgressWidth", `${percentage}%`);
    } else {
        progressBar.style.width = "0%";
        localStorage.removeItem("chatProgressWidth");
    }
}

function renderButtons(buttons) {
    if (!buttons) return "";

    return buttons.map(btn => `
        <button class="option-btn" onclick='quickQuestion(${JSON.stringify(btn)})'>
            ${btn}
        </button>
    `).join("");
}

function renderServiceButtons(services) {
    if (!services) return "";

    const buttons = services.map(service => `
        <button class="option-btn service-option-btn" onclick='openService(${JSON.stringify(service.url)})'>
            ${service.title}
        </button>
    `).join("");

    return `<div class="option-buttons service-buttons">${buttons}</div>`;
}

function appendBotResponse(data) {
    let stepBadgeHtml = "";
    if (data.step && data.total_steps && data.step <= data.total_steps && !data.profileComplete) {
        stepBadgeHtml = `<div class="step-badge">Step ${data.step} of ${data.total_steps}</div>`;
    }

    const answerHtml = data.answer.replace(/\n/g, "<br>");

    if (data.type === "service_cards") {
        chatBox.innerHTML += `
            <div class="bot-message">
                ${stepBadgeHtml}
                <div>${answerHtml}</div>
                ${renderServiceButtons(data.services)}
            </div>
        `;
        return;
    }

    if (data.buttons) {
        chatBox.innerHTML += `
            <div class="bot-message">
                ${stepBadgeHtml}
                <div>${answerHtml}</div>
                <div class="option-buttons">
                    ${renderButtons(data.buttons)}
                </div>
            </div>
        `;
        return;
    }

    chatBox.innerHTML += `
        <div class="bot-message">
            ${stepBadgeHtml}
            <div>${answerHtml}</div>
        </div>
    `;
}

async function callChatApi(message, showUserMessage = true) {
    if (showUserMessage) appendUserMessage(message);
    setInputMode("button_only");

    const typingId = "typing_" + Date.now();
    appendTyping(typingId);
    chatBox.scrollTop = chatBox.scrollHeight;

    const startTime = Date.now();

    try {
        const response = await fetch("http://127.0.0.1:8000/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                message: message,
                session_id: sessionId
            })
        });

        const data = await response.json();
        const elapsed = Date.now() - startTime;
        const remainingDelay = Math.max(0, 500 - elapsed);
        await new Promise(resolve => setTimeout(resolve, remainingDelay));

        const typingElement = document.getElementById(typingId);
        if (typingElement) typingElement.remove();

        setInputMode(data.input_type || "button_only", data.placeholder || "Type here...");
        updateProgress(data);

        if (data.profileComplete) {
            sessionStorage.setItem("profileComplete", "true");
        }

        appendBotResponse(data);
        persistChat();
    } catch (error) {
        const typingElement = document.getElementById(typingId);
        if (typingElement) typingElement.remove();

        appendBotMessage("⚠️ Unable to connect to ASB AI server.");
        setInputMode("button_only");
        console.error(error);
    }

    chatBox.scrollTop = chatBox.scrollHeight;
}

async function startGuidedFlow() {
    appendFirstQuestion();
    persistChat();
    await initializeBackendFlow();
}

async function sendMessage() {
    if (messageInput.disabled) return;

    const message = messageInput.value.trim();
    if (!message) return;

    messageInput.value = "";
    await callChatApi(message, true);
}

messageInput.addEventListener("keypress", function(event) {
    if (event.key === "Enter") {
        sendMessage();
    }
});

function quickQuestion(question) {
    if (serviceLinks[question]) {
        openService(serviceLinks[question]);
        return;
    }

    callChatApi(question, true);
}

function openService(url) {
    window.open(url, "_blank");
}

function persistChat() {
    localStorage.setItem("chatHistoryHtml", chatBox.innerHTML);
}