const STORAGE_KEY = "mychat_v2_data";

const defaultState = {
  activeTab: "chats",
  activeChatId: null,
  search: "",
  darkMode: false,
  profile: {
    name: "MyChat User",
    about: "Building MyChat step by step",
    username: "@mychat_user"
  },
  chats: [
    {
      id: 1,
      name: "Arman",
      pinned: true,
      disappearSec: 0,
      messages: [
        { id: 101, sender: "in", text: "Bhai MyChat ka naya update kab aa raha?", time: "10:40 PM", edited: false },
        { id: 102, sender: "out", text: "Abhi naye features add kar rahe hain!", time: "10:41 PM", edited: false }
      ]
    },
    {
      id: 2,
      name: "Rahul",
      pinned: false,
      disappearSec: 0,
      messages: [
        { id: 201, sender: "in", text: "App ka naya feature mast hai", time: "10:41 PM", edited: false }
      ]
    },
    {
      id: 3,
      name: "Sameer",
      pinned: false,
      disappearSec: 0,
      messages: [
        { id: 301, sender: "in", text: "Status dekha kya?", time: "10:35 AM", edited: false }
      ]
    }
  ],
  statuses: [
    {
      id: 11,
      author: "Arman",
      text: "MyChat ka naya update test kar raha hoon!",
      bg: "#008069",
      time: "Today, 10:15 AM"
    },
    {
      id: 12,
      author: "Rahul",
      text: "Aaj shaam ko milte hain!",
      bg: "#1d4ed8",
      time: "Today, 11:05 AM"
    }
  ]
};

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return structuredClone(defaultState);
    const parsed = JSON.parse(saved);
    return { ...structuredClone(defaultState), ...parsed };
  } catch {
    return structuredClone(defaultState);
  }
}

let state = loadState();

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

const mainHeader = document.getElementById("mainHeader");
const chatHeader = document.getElementById("chatHeader");
const mainContent = document.getElementById("mainContent");
const chatView = document.getElementById("chatView");
const bottomNav = document.getElementById("bottomNav");

const messagesList = document.getElementById("messagesList");
const messageForm = document.getElementById("messageForm");
const messageInput = document.getElementById("messageInput");
const backToListBtn = document.getElementById("backToListBtn");
const activeChatName = document.getElementById("activeChatName");
const activeChatStatus = document.getElementById("activeChatStatus");
const pinChatBtn = document.getElementById("pinChatBtn");
const disappearToggleBtn = document.getElementById("disappearToggleBtn");

const searchInput = document.getElementById("searchInput");
const themeToggleBtn = document.getElementById("themeToggleBtn");
const newActionBtn = document.getElementById("newActionBtn");
const navButtons = document.querySelectorAll(".nav-btn");

function getInitial(name) {
  return (name || "U").trim().charAt(0).toUpperCase();
}

function nowTime() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function getActiveChat() {
  return state.chats.find((c) => c.id === state.activeChatId) || null;
}

function getSortedChats() {
  return [...state.chats].sort((a, b) => Number(b.pinned) - Number(a.pinned));
}

function getLastMessageText(chat) {
  if (!chat.messages || !chat.messages.length) return "Abhi koi message nahi";
  return chat.messages[chat.messages.length - 1].text;
}

function getLastMessageTime(chat) {
  if (!chat.messages || !chat.messages.length) return "";
  return chat.messages[chat.messages.length - 1].time;
}

function applyTheme() {
  if (themeToggleBtn) {
    document.body.classList.toggle("dark", Boolean(state.darkMode));
    themeToggleBtn.textContent = state.darkMode ? "☀️" : "🌙";
  }
}

function openChat(chatId) {
  state.activeChatId = chatId;
  saveState();
  render();
}

function closeChat() {
  state.activeChatId = null;
  saveState();
  render();
}

function addStatusItem() {
  const text = prompt("Apna naya Status likhein:");
  if (!text || !text.trim()) return;

  const colors = ["#008069", "#1d4ed8", "#7c3aed", "#b45309", "#be123c"];
  const chosenBg = colors[Math.floor(Math.random() * colors.length)];

  state.statuses.unshift({
    id: Date.now(),
    author: state.profile.name || "MyChat User",
    text: text.trim(),
    bg: chosenBg,
    time: `Today, ${nowTime()}`
  });
  state.activeTab = "status";
  saveState();
  render();
}

function renderChatRoom() {
  const chat = getActiveChat();
  if (!chat) {
    closeChat();
    return;
  }

  if (mainHeader) mainHeader.classList.add("hidden");
  if (mainContent) mainContent.classList.add("hidden");
  if (bottomNav) bottomNav.classList.add("hidden");

  if (chatHeader) chatHeader.classList.remove("hidden");
  if (chatView) chatView.classList.remove("hidden");

  if (activeChatName) activeChatName.textContent = `${chat.pinned ? "📌 " : ""}${chat.name}`;
  if (activeChatStatus) {
    activeChatStatus.textContent =
      chat.disappearSec > 0
        ? `Disappearing ON (${chat.disappearSec}s auto-delete)`
        : "Online • Smart Chat";
  }

  if (pinChatBtn) {
    pinChatBtn.classList.toggle("active-chip", Boolean(chat.pinned));
    pinChatBtn.textContent = chat.pinned ? "📌 Pinned" : "📌 Pin";
  }

  if (disappearToggleBtn) {
    disappearToggleBtn.classList.toggle("active-chip", chat.disappearSec > 0);
    disappearToggleBtn.textContent = chat.disappearSec > 0 ? `⏳ ${chat.disappearSec}s` : "⏳ Off";
  }

  if (messagesList) {
    messagesList.innerHTML = chat.messages.length
      ? chat.messages
          .map(
            (m) => `
        <div class="msg-bubble ${m.sender === "out" ? "msg-out" : "msg-in"}">
          <div>${m.text}</div>
          <div class="msg-meta">
            <span>${m.edited ? "edited • " : ""}${m.time}</span>
          </div>
          ${
            m.sender === "out"
              ? `<div class="msg-actions">
                  <button type="button" class="msg-action-link" data-edit-id="${m.id}">Edit</button>
                  <button type="button" class="msg-action-link" data-del-id="${m.id}">Delete</button>
                </div>`
              : ""
          }
        </div>
      `
          )
          .join("")
      : `<div class="empty-state">Yahan se baat shuru karein!</div>`;

    messagesList.scrollTop = messagesList.scrollHeight;
  }
}

function renderMainTabs() {
  if (chatHeader) chatHeader.classList.add("hidden");
  if (chatView) chatView.classList.add("hidden");

  if (mainHeader) mainHeader.classList.remove("hidden");
  if (mainContent) mainContent.classList.remove("hidden");
  if (bottomNav) bottomNav.classList.remove("hidden");

  if (newActionBtn) {
    newActionBtn.textContent = state.activeTab === "status" ? "+ Add Status" : "+ New Chat";
  }

  if (!mainContent) return;

  const q = (state.search || "").toLowerCase().trim();

  if (state.activeTab === "chats") {
    const filtered = getSortedChats().filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        getLastMessageText(c).toLowerCase().includes(q)
    );

    mainContent.innerHTML = `
      <div class="section-title">Chats (${filtered.length})</div>
      ${
        filtered.length
          ? filtered
              .map(
                (chat) => `
            <div class="list-item" data-chat-id="${chat.id}">
              <div class="avatar">${getInitial(chat.name)}</div>
              <div class="item-info">
                <div class="item-row">
                  <span class="item-name">${chat.pinned ? "📌 " : ""}${chat.name}</span>
                  <span class="item-time">${getLastMessageTime(chat)}</span>
                </div>
                <div class="item-sub">${getLastMessageText(chat)}</div>
              </div>
            </div>
          `
              )
              .join("")
          : `<div class="empty-state">Koi chat nahi mili.</div>`
      }
    `;

    mainContent.querySelectorAll("[data-chat-id]").forEach((el) => {
      el.addEventListener("click", () => openChat(Number(el.dataset.chatId)));
    });
  } else if (state.activeTab === "status") {
    const filteredStatuses = (state.statuses || []).filter(
      (s) =>
        s.author.toLowerCase().includes(q) ||
        s.text.toLowerCase().includes(q)
    );

    mainContent.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <div class="section-title" style="margin-bottom:0;">Status (${filteredStatuses.length})</div>
        <button type="button" class="primary-pill-btn" id="inlineAddStatusBtn" style="background:var(--primary);color:#fff;">+ New Status</button>
      </div>
      ${
        filteredStatuses.length
          ? filteredStatuses
              .map(
                (st) => `
            <div class="list-item" data-status-id="${st.id}" style="align-items:flex-start;">
              <div class="avatar" style="background:${st.bg || "#008069"};color:#fff;">${getInitial(st.author)}</div>
              <div class="item-info">
                <div class="item-row">
                  <span class="item-name">${st.author}</span>
                  <span class="item-time">${st.time}</span>
                </div>
                <div style="margin-top:6px;padding:12px;border-radius:12px;background:${st.bg || "#008069"};color:#fff;font-weight:600;font-size:0.95rem;">
                  ${st.text}
                </div>
                <div class="msg-actions" style="margin-top:6px;">
                  <button type="button" class="msg-action-link" data-reply-status="${st.id}">Reply</button>
                  <button type="button" class="msg-action-link" data-del-status="${st.id}">Delete</button>
                </div>
              </div>
            </div>
          `
              )
              .join("")
          : `<div class="empty-state">Abhi koi status nahi hai. Naya status jodein!</div>`
      }
    `;

    const inlineBtn = document.getElementById("inlineAddStatusBtn");
    if (inlineBtn) inlineBtn.addEventListener("click", addStatusItem);

    mainContent.querySelectorAll("[data-reply-status]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const st = state.statuses.find((item) => String(item.id) === btn.dataset.replyStatus);
        if (!st) return;
        const reply = prompt(`"${st.author}" ke status par kya reply bhejna hai?`);
        if (!reply || !reply.trim()) return;

        let targetChat = state.chats.find((c) => c.name.toLowerCase() === st.author.toLowerCase());
        if (!targetChat) {
          targetChat = {
            id: Date.now(),
            name: st.author,
            pinned: false,
            disappearSec: 0,
            messages: []
          };
          state.chats.unshift(targetChat);
        }
        targetChat.messages.push({
          id: Date.now() + 1,
          sender: "out",
          text: `Status reply ("${st.text}"): ${reply.trim()}`,
          time: nowTime(),
          edited: false
        });
        saveState();
        openChat(targetChat.id);
      });
    });

    mainContent.querySelectorAll("[data-del-status]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        state.statuses = state.statuses.filter((item) => String(item.id) !== btn.dataset.delStatus);
        saveState();
        render();
      });
    });
  } else if (state.activeTab === "groups") {
    mainContent.innerHTML = `
      <div class="section-title">Groups</div>
      <div class="empty-state">Groups feature agle step mein joda jayega.</div>
    `;
  } else if (state.activeTab === "calls") {
    mainContent.innerHTML = `
      <div class="section-title">Calls</div>
      <div class="empty-state">Calls feature agle step mein joda jayega.</div>
    `;
  } else if (state.activeTab === "profile") {
    mainContent.innerHTML = `
      <div class="profile-card">
        <div class="avatar">${getInitial(state.profile.name)}</div>
        <h2>${state.profile.name}</h2>
        <p class="item-sub" style="margin-top:4px;">${state.profile.about}</p>
      </div>
      <div class="profile-field"><span>Name</span><span class="profile-value">${state.profile.name}</span></div>
      <div class="profile-field"><span>About</span><span class="profile-value">${state.profile.about}</span></div>
      <div class="profile-field"><span>Username</span><span class="profile-value">${state.profile.username}</span></div>
    `;
  }
}

function render() {
  applyTheme();
  navButtons.forEach((b) => b.classList.toggle("active", b.dataset.tab === state.activeTab));
  if (state.activeChatId !== null) {
    renderChatRoom();
  } else {
    renderMainTabs();
  }
}

navButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    state.activeTab = btn.dataset.tab;
    state.activeChatId = null;
    saveState();
    render();
  });
});

if (searchInput) {
  searchInput.addEventListener("input", (e) => {
    state.search = e.target.value;
    render();
  });
}

if (themeToggleBtn) {
  themeToggleBtn.addEventListener("click", () => {
    state.darkMode = !state.darkMode;
    saveState();
    applyTheme();
  });
}

if (newActionBtn) {
  newActionBtn.addEventListener("click", () => {
    if (state.activeTab === "status") {
      addStatusItem();
      return;
    }
    const name = prompt("Nayi chat ke liye naam likhein:");
    if (name && name.trim()) {
      const newChat = {
        id: Date.now(),
        name: name.trim(),
        pinned: false,
        disappearSec: 0,
        messages: []
      };
      state.chats.unshift(newChat);
      state.activeTab = "chats";
      state.activeChatId = newChat.id;
      saveState();
      render();
    }
  });
}

if (backToListBtn) backToListBtn.addEventListener("click", closeChat);

if (pinChatBtn) {
  pinChatBtn.addEventListener("click", () => {
    const chat = getActiveChat();
    if (!chat) return;
    chat.pinned = !chat.pinned;
    saveState();
    render();
  });
}

if (disappearToggleBtn) {
  disappearToggleBtn.addEventListener("click", () => {
    const chat = getActiveChat();
    if (!chat) return;
    const order = [0, 10, 30];
    const nextIdx = (order.indexOf(chat.disappearSec) + 1) % order.length;
    chat.disappearSec = order[nextIdx];
    saveState();
    render();
  });
}

if (messageForm && messageInput) {
  messageForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = messageInput.value.trim();
    const chat = getActiveChat();
    if (!text || !chat) return;

    const msgId = Date.now() + Math.floor(Math.random() * 1000);
    chat.messages.push({
      id: msgId,
      sender: "out",
      text,
      time: nowTime(),
      edited: false
    });
    messageInput.value = "";
    saveState();
    render();

    if (chat.disappearSec > 0) {
      const delayMs = chat.disappearSec * 1000;
      setTimeout(() => {
        chat.messages = chat.messages.filter((m) => m.id !== msgId);
        saveState();
        if (state.activeChatId === chat.id) render();
      }, delayMs);
    }

    setTimeout(() => {
      const currentChat = getActiveChat();
      if (!currentChat || currentChat.id !== chat.id) return;
      const replyId = Date.now() + 1;
      currentChat.messages.push({
        id: replyId,
        sender: "in",
        text: `Received: "${text}"`,
        time: nowTime(),
        edited: false
      });
      saveState();
      if (state.activeChatId === chat.id) render();
    }, 700);
  });
}

if (messagesList) {
  messagesList.addEventListener("click", (e) => {
    const chat = getActiveChat();
    if (!chat) return;

    const editId = e.target.dataset.editId;
    const delId = e.target.dataset.delId;

    if (editId) {
      const target = chat.messages.find((m) => String(m.id) === editId);
      if (!target) return;
      const updated = prompt("Message edit karein:", target.text);
      if (updated && updated.trim()) {
        target.text = updated.trim();
        target.edited = true;
        saveState();
        render();
      }
    }

    if (delId) {
      chat.messages = chat.messages.filter((m) => String(m.id) !== delId);
      saveState();
      render();
    }
  });
}

render();
