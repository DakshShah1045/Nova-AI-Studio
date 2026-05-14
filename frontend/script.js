const API_BASE = "";
let authToken = localStorage.getItem("authToken") || "";

const emailEl = document.getElementById("email");
const usernameEl = document.getElementById("username");
const passwordEl = document.getElementById("password");
const authStatusEl = document.getElementById("authStatus");
const approvalStatusEl = document.getElementById("approvalStatus");
const startBtn = document.getElementById("startBtn");
const adminKeyEl = document.getElementById("adminKey");
const adminStatusEl = document.getElementById("adminStatus");
const adminUserListEl = document.getElementById("adminUserList");
const ADMIN_KEY_STORAGE = "adminKey";

async function api(path, body, withAuth = false) {
  const headers = { "Content-Type": "application/json" };
  if (withAuth && authToken) headers.Authorization = `Bearer ${authToken}`;

  const response = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers,
    body: JSON.stringify(body)
  });

  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Request failed");
  return data;
}

function statusClass(status) {
  if (status === "approved") return "status-approved";
  if (status === "rejected") return "status-rejected";
  return "status-pending";
}

async function adminFetchUsers() {
  const key = adminKeyEl.value.trim();
  if (!key) {
    adminStatusEl.textContent = "Enter ADMIN_KEY first.";
    return;
  }

  adminStatusEl.textContent = "Loading requests...";
  try {
    const response = await fetch(`${API_BASE}/api/auth/admin/users`, {
      headers: {
        "x-admin-key": key
      }
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Failed to load users");

    localStorage.setItem(ADMIN_KEY_STORAGE, key);
    adminStatusEl.textContent = `Loaded ${data.users.length} user(s).`;
    renderAdminUsers(data.users);
  } catch (error) {
    adminStatusEl.textContent = error.message;
    adminUserListEl.innerHTML = "";
  }
}

async function setUserStatus(userId, status) {
  const key = adminKeyEl.value.trim();
  if (!key) {
    adminStatusEl.textContent = "Enter ADMIN_KEY first.";
    return;
  }
  try {
    const response = await fetch(`${API_BASE}/api/auth/admin/users/${userId}/status`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-admin-key": key
      },
      body: JSON.stringify({ status })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Failed to update user");

    adminStatusEl.textContent = `Updated ${data.user.username || data.user.email} to ${data.user.status}.`;
    await adminFetchUsers();
    await loadProfile();
  } catch (error) {
    adminStatusEl.textContent = error.message;
  }
}

function renderAdminUsers(users) {
  if (!users.length) {
    adminUserListEl.innerHTML = '<p class="status">No users found yet.</p>';
    return;
  }

  adminUserListEl.innerHTML = users
    .map(
      (user) => `
      <div class="admin-user-item">
        <div class="admin-user-top">
          <div>
            <div class="admin-user-details"><strong>${user.username || "(no username)"}</strong> • ${user.email}</div>
            <br>
            <div class="admin-user-meta">ID: ${user.id}</div>
          </div>
          <span class="status-pill ${statusClass(user.status)}">${String(user.status || "pending").toUpperCase()}</span>
        </div>
        <br>
        <div class="admin-actions">
          <button class="btn-approve" data-user-id="${user.id}" data-status="approved">Approve</button>
          <button class="btn-reject" data-user-id="${user.id}" data-status="rejected">Reject</button>
          <button class="btn-secondary" data-user-id="${user.id}" data-status="pending">Set Pending</button>
        </div>
      </div>
    `
    )
    .join("");
}

async function loadProfile() {
  if (!authToken) {
    approvalStatusEl.textContent = "Not signed in";
    startBtn.disabled = true;
    return;
  }
  try {
    const response = await fetch(`${API_BASE}/api/auth/me`, {
      headers: {
        Authorization: `Bearer ${authToken}`
      }
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Failed to fetch profile");

    const status = data.user.status || "pending";
    approvalStatusEl.textContent = status.toUpperCase();
    if (status === "approved") {
      authStatusEl.textContent = `Welcome ${data.user.username || data.user.email}. Access granted.`;
      startBtn.disabled = false;
    } else if (status === "rejected") {
      authStatusEl.textContent = "Your access request was rejected. Contact admin for review.";
      startBtn.disabled = true;
    } else {
      authStatusEl.textContent = "Your account is pending approval. You will be able to proceed once approved.";
      startBtn.disabled = true;
    }
  } catch (error) {
    authStatusEl.textContent = error.message;
    startBtn.disabled = true;
  }
}

document.getElementById("registerBtn").addEventListener("click", async () => {
  try {
    const data = await api("/api/auth/register", {
      email: emailEl.value,
      username: usernameEl.value,
      password: passwordEl.value
    });
    authToken = data.user.token;
    localStorage.setItem("authToken", authToken);
    await loadProfile();
  } catch (error) {
    authStatusEl.textContent = error.message;
  }
});

document.getElementById("loginBtn").addEventListener("click", async () => {
  try {
    const data = await api("/api/auth/login", {
      email: emailEl.value,
      password: passwordEl.value
    });
    authToken = data.user.token;
    localStorage.setItem("authToken", authToken);
    await loadProfile();
  } catch (error) {
    authStatusEl.textContent = error.message;
  }
});

startBtn.addEventListener("click", () => {
  window.location.href = "/app.html";
});

document.getElementById("loadUsersBtn").addEventListener("click", adminFetchUsers);

document.getElementById("clearAdminKeyBtn").addEventListener("click", () => {
  localStorage.removeItem(ADMIN_KEY_STORAGE);
  adminKeyEl.value = "";
  adminStatusEl.textContent = "Admin key cleared.";
  adminUserListEl.innerHTML = "";
});

adminUserListEl.addEventListener("click", async (event) => {
  const button = event.target.closest("button[data-user-id]");
  if (!button) return;
  const userId = button.getAttribute("data-user-id");
  const status = button.getAttribute("data-status");
  await setUserStatus(userId, status);
});

adminKeyEl.value = localStorage.getItem(ADMIN_KEY_STORAGE) || "";

loadProfile();
