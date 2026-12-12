const state = {
  activeTab: "chats",
  search: "",
  darkMode: false,
  profile: {
    name: "MyChat User",
    about: "Building something bigger than WhatsApp",
    username: "@mychat_user"
  },
  chats: [
    { id: 1, name: "Arman", lastMsg: "Kal milte hain!", time: "10:41 PM", pinned: true },
    { id: 2, name: "Rahul", lastMsg: "App ka naya feature mast hai", time: "10:41 PM", pinned: false },
    { id: 3, name: "Sameer", lastMsg: "Status dekha kya?", time: "10:35 AM", pinned: false }
  ],
  statuses: [],
  groups: [],
  calls: []
};

const mainContent = document.getElementById("mainContent");
const searchInput = document.getElementById("searchInput");
const themeToggleBtn = document.getElementById("themeToggleBtn");
const newActionBtn = document.getElementById("newActionBtn");
const navButtons = document.querySelectorAll(".nav-btn");

function getInitial(name) {
  return (name || "U").trim().charAt(0).toUpperCase();
}

function render() {
  const q = state.search.toLowerCase().trim();

  if (state.activeTab === "chats") {
    const filtered = state.chats.filter(
      (c) => c.name.toLowerCase().includes(q) || c.lastMsg.toLowerCase().includes(q)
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
                  <span class="item-time">${chat.time}</span>
                </div>
                <div class="item-sub">${chat.lastMsg}</div>
              </div>
            </div>
          `
              )
              .join("")
          : `<div class="empty-state">Koi chat nahi mili.</div>`
      }
    `;
  } else if (state.activeTab === "status") {
    mainContent.innerHTML = `
      <div class="section-title">Status</div>
      <div class="empty-state">Abhi koi status nahi hai. Upar "+ New Chat" ya status feature jodne ke liye agla step karein.</div>
    `;
  } else if (state.activeTab === "groups") {
    mainContent.innerHTML = `
      <div class="section-title">Groups</div>
      <div class="empty-state">Abhi koi group nahi bana hai.</div>
    `;
  } else if (state.activeTab === "calls") {
    mainContent.innerHTML = `
      <div class="section-title">Calls</div>
      <div class="empty-state">Call history khali hai.</div>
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

navButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    navButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    state.activeTab = btn.dataset.tab;
    render();
  });
});

searchInput.addEventListener("input", (e) => {
  state.search = e.target.value;
  render();
});

themeToggleBtn.addEventListener("click", () => {
  state.darkMode = !state.darkMode;
  document.body.classList.toggle("dark", state.darkMode);
  themeToggleBtn.textContent = state.darkMode ? "☀️" : "🌙";
});

newActionBtn.addEventListener("click", () => {
  const name = prompt("Nayi chat ke liye naam likhein:");
  if (name && name.trim()) {
    state.chats.unshift({
      id: Date.now(),
      name: name.trim(),
      lastMsg: "Nayi chat shuru hui",
      time: "Now",
      pinned: false
    });
    state.activeTab = "chats";
    navButtons.forEach((b) => b.classList.toggle("active", b.dataset.tab === "chats"));
    render();
  }
});

render();
