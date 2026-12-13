(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  const loginCard = $("#loginCard");
  const loginForm = $("#loginForm");
  const loginError = $("#loginError");
  const loginBtn = $("#loginBtn");
  const responseView = $("#responseView");
  const loadingIndicator = $("#loadingIndicator");
  const responseList = $("#responseList");
  const emptyState = $("#emptyState");
  const totalCount = $("#totalCount");
  const yesCount = $("#yesCount");
  const noCount = $("#noCount");
  const refreshBtn = $("#refreshBtn");
  const exportBtn = $("#exportBtn");
  const logoutBtn = $("#logoutBtn");
  const filterAttending = $("#filterAttending");
  const searchBox = $("#searchBox");

  let adminKey = "";
  let allResponses = [];
  let filteredResponses = [];

  // ================= LOGIN ================= 
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const key = $("#adminKey").value.trim();
    if (!key) return;

    loginError.hidden = true;
    loginBtn.disabled = true;
    loginBtn.textContent = "Đang đăng nhập...";

    try {
      const success = await loadResponses(key);
      if (success) {
        adminKey = key;
        sessionStorage.setItem("admin_key", key);
        loginCard.hidden = true;
        responseView.hidden = false;
      } else {
        loginError.hidden = false;
        $("#adminKey").value = "";
        $("#adminKey").focus();
      }
    } catch (err) {
      console.error(err);
      loginError.hidden = false;
    } finally {
      loginBtn.disabled = false;
      loginBtn.textContent = "Đăng nhập";
    }
  });

  // ================= LOAD DATA =================
  async function loadResponses(key) {
    const config = window.SUPABASE_CONFIG;
    if (!config || !config.url || !config.anonKey) {
      alert("Chưa cấu hình Supabase trong file config.js");
      return false;
    }

    // Kiểm tra mật khẩu admin
    if (key !== window.ADMIN_PASSWORD) {
      return false;
    }

    loadingIndicator.hidden = false;
    responseList.innerHTML = "";
    emptyState.hidden = true;

    try {
      // Lấy dữ liệu từ Supabase
      const url = `${config.url}/rest/v1/responses?select=*&order=created_at.desc`;
      const res = await fetch(url, {
        headers: {
          "apikey": config.anonKey,
          "Authorization": `Bearer ${config.anonKey}`
        }
      });

      if (!res.ok) {
        console.error("Supabase error:", await res.text());
        return false;
      }

      const data = await res.json();
      
      // Chuyển đổi dữ liệu từ Supabase sang format của frontend
      allResponses = data.map((r) => ({
        id: r.id,
        timestamp: r.created_at,
        attending: r.attending,
        reason: r.reason,
        fullName: r.full_name,
        tenure: r.tenure,
        attendedBefore: r.attended_before,
        expectations: r.expectations,
        keywords: r.keywords,
        message: r.message
      }));

      applyFilters();
      return true;
    } catch (err) {
      console.error("Load error:", err);
      return false;
    } finally {
      loadingIndicator.hidden = true;
    }
  }

  // ================= FILTER & SEARCH =================
  function applyFilters() {
    const attendingFilter = filterAttending.value;
    const searchTerm = searchBox.value.trim().toLowerCase();

    filteredResponses = allResponses.filter((r) => {
      // Filter by attending status
      if (attendingFilter && r.attending !== attendingFilter) return false;

      // Filter by search term
      if (searchTerm) {
        const searchable = [
          r.fullName,
          r.reason,
          r.tenure,
          r.expectations,
          r.keywords,
          r.message,
        ]
          .join(" ")
          .toLowerCase();
        if (!searchable.includes(searchTerm)) return false;
      }

      return true;
    });

    updateStats();
    renderResponses();
  }

  filterAttending.addEventListener("change", applyFilters);
  searchBox.addEventListener("input", applyFilters);

  // ================= RENDER =================
  function updateStats() {
    totalCount.textContent = allResponses.length;
    yesCount.textContent = allResponses.filter((r) => r.attending === "Có").length;
    noCount.textContent = allResponses.filter((r) => r.attending === "Không").length;
  }

  function renderResponses() {
    if (filteredResponses.length === 0) {
      responseList.innerHTML = "";
      emptyState.hidden = false;
      return;
    }

    emptyState.hidden = true;

    // Sort by timestamp descending
    const sorted = [...filteredResponses].sort((a, b) => {
      const dateA = new Date(a.timestamp);
      const dateB = new Date(b.timestamp);
      return dateB - dateA;
    });

    responseList.innerHTML = sorted.map(renderResponse).join("");
    
    // Attach delete button handlers
    $$(".btn-delete", responseList).forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const id = btn.dataset.id;
        deleteResponse(id);
      });
    });
  }

  function renderResponse(r) {
    const isYes = r.attending === "Có";
    const timestamp = formatTimestamp(r.timestamp);

    if (!isYes) {
      // Simple layout for "Không" responses
      return `
        <div class="response-item response-item--no" data-id="${r.id}">
          <div class="response-header">
            <div class="response-header-left">
              <div class="response-name">Không tham dự</div>
              <div class="response-meta">${timestamp}</div>
            </div>
            <div class="response-header-right">
              <span class="response-status response-status--no">Không</span>
              <button class="btn-delete" data-id="${r.id}" title="Xóa phản hồi">🗑️ Xóa</button>
            </div>
          </div>
          <div class="response-grid">
            ${
              r.reason
                ? `<div class="response-field">
              <span class="response-field-label">Lý do</span>
              <div class="response-field-value">${escapeHtml(r.reason)}</div>
            </div>`
                : ""
            }
          </div>
        </div>
      `;
    }

    // Full layout for "Có" responses
    return `
      <div class="response-item response-item--yes" data-id="${r.id}">
        <div class="response-header">
          <div class="response-header-left">
            <div class="response-name">${escapeHtml(r.fullName || "—")}</div>
            <div class="response-meta">${timestamp}</div>
          </div>
          <div class="response-header-right">
            <span class="response-status response-status--yes">Tham dự</span>
            <button class="btn-delete" data-id="${r.id}" title="Xóa phản hồi">🗑️ Xóa</button>
          </div>
        </div>
        <div class="response-grid">
          ${
            r.tenure
              ? `<div class="response-field">
            <span class="response-field-label">Thời gian làm việc</span>
            <div class="response-field-value">${escapeHtml(r.tenure)}</div>
          </div>`
              : ""
          }
          ${
            r.attendedBefore
              ? `<div class="response-field">
            <span class="response-field-label">Đã tham gia CT truyền thống</span>
            <div class="response-field-value">${escapeHtml(r.attendedBefore)}</div>
          </div>`
              : ""
          }
          ${
            r.keywords
              ? `<div class="response-field">
            <span class="response-field-label">Từ khóa về Tuổi Trẻ</span>
            <div class="response-field-value response-words">${escapeHtml(r.keywords)}</div>
          </div>`
              : ""
          }
          ${
            r.expectations
              ? `<div class="response-field" style="grid-column: 1 / -1;">
            <span class="response-field-label">Mong đợi</span>
            <div class="response-field-value">${escapeHtml(r.expectations)}</div>
          </div>`
              : ""
          }
          ${
            r.message
              ? `<div class="response-field" style="grid-column: 1 / -1;">
            <span class="response-field-label">Gửi gắm / Chia sẻ</span>
            <div class="response-field-value">${escapeHtml(r.message)}</div>
          </div>`
              : ""
          }
        </div>
      </div>
    `;
  }

  function formatTimestamp(ts) {
    if (!ts) return "—";
    const d = new Date(ts);
    const date = d.toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
    const time = d.toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    });
    return `${date} · ${time}`;
  }

  function escapeHtml(str) {
    if (!str) return "";
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  // ================= DELETE RESPONSE =================
  async function deleteResponse(id) {
    if (!confirm("Bạn có chắc muốn xóa phản hồi này không?")) return;

    const config = window.SUPABASE_CONFIG;
    if (!config || !config.url || !config.anonKey) {
      alert("Lỗi cấu hình Supabase");
      return;
    }

    try {
      const response = await fetch(`${config.url}/rest/v1/responses?id=eq.${id}`, {
        method: "DELETE",
        headers: {
          "apikey": config.anonKey,
          "Authorization": `Bearer ${config.anonKey}`,
        },
      });

      if (!response.ok) {
        const error = await response.text();
        console.error("Delete error:", error);
        alert("Không thể xóa phản hồi. Vui lòng thử lại.");
        return;
      }

      // Xóa khỏi local data và re-render
      allResponses = allResponses.filter((r) => r.id !== parseInt(id));
      applyFilters();
      
      // Show success message briefly
      const item = $(`.response-item[data-id="${id}"]`);
      if (item) {
        item.style.opacity = "0.5";
        item.style.pointerEvents = "none";
      }
    } catch (err) {
      console.error("Delete error:", err);
      alert("Không thể xóa phản hồi. Vui lòng thử lại.");
    }
  }

  // ================= EXPORT CSV =================
  exportBtn.addEventListener("click", () => {
    if (filteredResponses.length === 0) {
      alert("Không có dữ liệu để xuất");
      return;
    }

    const headers = [
      "Thời gian gửi",
      "Tham dự",
      "Lý do không tham dự",
      "Họ và tên",
      "Thời gian làm việc",
      "Đã tham gia CT truyền thống",
      "Mong đợi",
      "Từ khóa",
      "Gửi gắm / Chia sẻ",
    ];

    const rows = filteredResponses.map((r) => [
      r.timestamp || "",
      r.attending || "",
      r.reason || "",
      r.fullName || "",
      r.tenure || "",
      r.attendedBefore || "",
      r.expectations || "",
      r.keywords || "",
      r.message || "",
    ]);

    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\n");

    const bom = "\uFEFF"; // UTF-8 BOM for Excel
    const blob = new Blob([bom + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `tuoi-tre-invitation-responses-${Date.now()}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  // ================= REFRESH =================
  refreshBtn.addEventListener("click", async () => {
    refreshBtn.disabled = true;
    refreshBtn.textContent = "⟳ Đang làm mới...";
    await loadResponses(adminKey);
    refreshBtn.disabled = false;
    refreshBtn.textContent = "↻ Làm mới";
  });

  // ================= LOGOUT =================
  logoutBtn.addEventListener("click", () => {
    if (!confirm("Đăng xuất khỏi trang admin?")) return;
    sessionStorage.removeItem("admin_key");
    adminKey = "";
    allResponses = [];
    filteredResponses = [];
    loginCard.hidden = false;
    responseView.hidden = true;
    $("#adminKey").value = "";
  });

  // ================= AUTO-LOGIN =================
  const savedKey = sessionStorage.getItem("admin_key");
  if (savedKey) {
    $("#adminKey").value = savedKey;
    loginForm.dispatchEvent(new Event("submit"));
  }

  // ================= INVITATION GENERATOR =================
  const generateForm = $("#generateForm");
  const generateBtn = $("#generateBtn");
  const generatedResult = $("#generatedResult");
  const generatedLink = $("#generatedLink");
  const copyBtn = $("#copyBtn");
  const invitationsList = $("#invitationsList");
  const invitationCount = $("#invitationCount");

  let allInvitations = [];

  // Generate unique code from name
  function generateCode(name) {
    const cleaned = name
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "") // Remove diacritics
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    const timestamp = Date.now().toString(36);
    return `${cleaned}-${timestamp}`;
  }

  // Generate invitation link
  generateForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = $("#guestName").value.trim();
    if (!name) return;

    const config = window.SUPABASE_CONFIG;
    if (!config || !config.url || !config.anonKey) {
      alert("Lỗi cấu hình Supabase");
      return;
    }

    generateBtn.disabled = true;
    generateBtn.textContent = "Đang tạo...";

    try {
      const code = generateCode(name);
      const link = `${window.location.origin}/?code=${code}&name=${encodeURIComponent(name)}`;

      // Save to Supabase
      const response = await fetch(`${config.url}/rest/v1/invitations`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "apikey": config.anonKey,
          "Authorization": `Bearer ${config.anonKey}`,
          "Prefer": "return=representation"
        },
        body: JSON.stringify({
          guest_name: name,
          invitation_link: link,
          invitation_code: code,
          sent: false,
          opened: false,
          responded: false
        })
      });

      if (!response.ok) {
        const error = await response.text();
        console.error("Create invitation error:", error);
        alert("Không thể tạo link. Vui lòng thử lại.");
        return;
      }

      // Show result
      generatedLink.value = link;
      generatedResult.hidden = false;
      $("#guestName").value = "";

      // Reload invitations list
      await loadInvitations();
    } catch (err) {
      console.error("Generate error:", err);
      alert("Không thể tạo link. Vui lòng thử lại.");
    } finally {
      generateBtn.disabled = false;
      generateBtn.textContent = "Tạo link";
    }
  });

  // Copy link
  copyBtn.addEventListener("click", () => {
    generatedLink.select();
    document.execCommand("copy");
    copyBtn.textContent = "✅ Đã copy!";
    setTimeout(() => {
      copyBtn.textContent = "📋 Copy";
    }, 2000);
  });

  // Load invitations
  async function loadInvitations() {
    const config = window.SUPABASE_CONFIG;
    if (!config || !config.url || !config.anonKey) return;

    try {
      const response = await fetch(
        `${config.url}/rest/v1/invitations?select=*&order=created_at.desc`,
        {
          headers: {
            "apikey": config.anonKey,
            "Authorization": `Bearer ${config.anonKey}`
          }
        }
      );

      if (!response.ok) {
        console.error("Load invitations error:", await response.text());
        return;
      }

      allInvitations = await response.json();
      renderInvitations();
    } catch (err) {
      console.error("Load invitations error:", err);
    }
  }

  // Render invitations
  function renderInvitations() {
    invitationCount.textContent = allInvitations.length;

    if (allInvitations.length === 0) {
      invitationsList.innerHTML = '<p class="empty-state">Chưa có thư mời nào được tạo.</p>';
      return;
    }

    invitationsList.innerHTML = allInvitations
      .map(
        (inv) => `
      <div class="invitation-item">
        <div class="invitation-info">
          <div class="invitation-name">${escapeHtml(inv.guest_name)}</div>
          <div class="invitation-meta">
            ${formatTimestamp(inv.created_at)} · Code: ${inv.invitation_code}
          </div>
        </div>
        <div class="invitation-status">
          ${inv.responded ? '<span class="status-badge status-badge--responded">Đã phản hồi</span>' : ""}
          ${inv.opened && !inv.responded ? '<span class="status-badge status-badge--opened">Đã mở</span>' : ""}
          ${!inv.opened && !inv.responded ? '<span class="status-badge status-badge--sent">Đã tạo</span>' : ""}
        </div>
        <div class="invitation-actions">
          <button class="btn-icon" data-action="copy" data-link="${escapeHtml(inv.invitation_link)}" title="Copy link">
            📋
          </button>
          <button class="btn-icon" data-action="delete" data-id="${inv.id}" title="Xóa">
            🗑️
          </button>
        </div>
      </div>
    `
      )
      .join("");

    // Attach event listeners
    $$(".btn-icon", invitationsList).forEach((btn) => {
      btn.addEventListener("click", async (e) => {
        const action = btn.dataset.action;
        if (action === "copy") {
          const link = btn.dataset.link;
          navigator.clipboard.writeText(link);
          btn.textContent = "✅";
          setTimeout(() => {
            btn.textContent = "📋";
          }, 2000);
        } else if (action === "delete") {
          const id = btn.dataset.id;
          if (!confirm("Xóa thư mời này?")) return;
          await deleteInvitation(id);
        }
      });
    });
  }

  // Delete invitation
  async function deleteInvitation(id) {
    const config = window.SUPABASE_CONFIG;
    if (!config || !config.url || !config.anonKey) return;

    try {
      const response = await fetch(`${config.url}/rest/v1/invitations?id=eq.${id}`, {
        method: "DELETE",
        headers: {
          "apikey": config.anonKey,
          "Authorization": `Bearer ${config.anonKey}`
        }
      });

      if (!response.ok) {
        console.error("Delete invitation error:", await response.text());
        alert("Không thể xóa. Vui lòng thử lại.");
        return;
      }

      allInvitations = allInvitations.filter((inv) => inv.id !== parseInt(id));
      renderInvitations();
    } catch (err) {
      console.error("Delete invitation error:", err);
      alert("Không thể xóa. Vui lòng thử lại.");
    }
  }

  // Auto-load invitations when login success
  const originalLoadResponses = loadResponses;
  loadResponses = async function (key) {
    const success = await originalLoadResponses(key);
    if (success) {
      await loadInvitations();
    }
    return success;
  };
})();

  // ================= INVITATION GENERATOR =================
  const generateForm = $("#generateForm");
  const generateBtn = $("#generateBtn");
  const generatedResult = $("#generatedResult");
  const generatedLink = $("#generatedLink");
  const copyBtn = $("#copyBtn");
  const invitationsList = $("#invitationsList");
  const invitationCount = $("#invitationCount");

  let allInvitations = [];

  // Generate unique code from name
  function generateCode(name) {
    const cleaned = name
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "") // Remove diacritics
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    const timestamp = Date.now().toString(36);
    return `${cleaned}-${timestamp}`;
  }

  // Generate invitation link
  generateForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = $("#guestName").value.trim();
    if (!name) return;

    const config = window.SUPABASE_CONFIG;
    if (!config || !config.url || !config.anonKey) {
      alert("Lỗi cấu hình Supabase");
      return;
    }

    generateBtn.disabled = true;
    generateBtn.textContent = "Đang tạo...";

    try {
      const code = generateCode(name);
      const link = `${window.location.origin}/?code=${code}&name=${encodeURIComponent(name)}`;

      // Save to Supabase
      const response = await fetch(`${config.url}/rest/v1/invitations`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "apikey": config.anonKey,
          "Authorization": `Bearer ${config.anonKey}`,
          "Prefer": "return=representation"
        },
        body: JSON.stringify({
          guest_name: name,
          invitation_link: link,
          invitation_code: code,
          sent: false,
          opened: false,
          responded: false
        })
      });

      if (!response.ok) {
        const error = await response.text();
        console.error("Create invitation error:", error);
        alert("Không thể tạo link. Vui lòng thử lại.");
        return;
      }

      // Show result
      generatedLink.value = link;
      generatedResult.hidden = false;
      $("#guestName").value = "";

      // Reload invitations list
      await loadInvitations();
    } catch (err) {
      console.error("Generate error:", err);
      alert("Không thể tạo link. Vui lòng thử lại.");
    } finally {
      generateBtn.disabled = false;
      generateBtn.textContent = "Tạo link";
    }
  });

  // Copy link
  copyBtn.addEventListener("click", () => {
    generatedLink.select();
    document.execCommand("copy");
    copyBtn.textContent = "✅ Đã copy!";
    setTimeout(() => {
      copyBtn.textContent = "📋 Copy";
    }, 2000);
  });

  // Load invitations
  async function loadInvitations() {
    const config = window.SUPABASE_CONFIG;
    if (!config || !config.url || !config.anonKey) return;

    try {
      const response = await fetch(
        `${config.url}/rest/v1/invitations?select=*&order=created_at.desc`,
        {
          headers: {
            "apikey": config.anonKey,
            "Authorization": `Bearer ${config.anonKey}`
          }
        }
      );

      if (!response.ok) {
        console.error("Load invitations error:", await response.text());
        return;
      }

      allInvitations = await response.json();
      renderInvitations();
    } catch (err) {
      console.error("Load invitations error:", err);
    }
  }

  // Render invitations
  function renderInvitations() {
    invitationCount.textContent = allInvitations.length;

    if (allInvitations.length === 0) {
      invitationsList.innerHTML = '<p class="empty-state">Chưa có thư mời nào được tạo.</p>';
      return;
    }

    invitationsList.innerHTML = allInvitations
      .map(
        (inv) => `
      <div class="invitation-item">
        <div class="invitation-info">
          <div class="invitation-name">${escapeHtml(inv.guest_name)}</div>
          <div class="invitation-meta">
            ${formatTimestamp(inv.created_at)} · Code: ${inv.invitation_code}
          </div>
        </div>
        <div class="invitation-status">
          ${inv.responded ? '<span class="status-badge status-badge--responded">Đã phản hồi</span>' : ""}
          ${inv.opened && !inv.responded ? '<span class="status-badge status-badge--opened">Đã mở</span>' : ""}
          ${!inv.opened && !inv.responded ? '<span class="status-badge status-badge--sent">Đã tạo</span>' : ""}
        </div>
        <div class="invitation-actions">
          <button class="btn-icon" data-action="copy" data-link="${escapeHtml(inv.invitation_link)}" title="Copy link">
            📋
          </button>
          <button class="btn-icon" data-action="delete" data-id="${inv.id}" title="Xóa">
            🗑️
          </button>
        </div>
      </div>
    `
      )
      .join("");

    // Attach event listeners
    $$(".btn-icon", invitationsList).forEach((btn) => {
      btn.addEventListener("click", async (e) => {
        const action = btn.dataset.action;
        if (action === "copy") {
          const link = btn.dataset.link;
          navigator.clipboard.writeText(link);
          btn.textContent = "✅";
          setTimeout(() => {
            btn.textContent = "📋";
          }, 2000);
        } else if (action === "delete") {
          const id = btn.dataset.id;
          if (!confirm("Xóa thư mời này?")) return;
          await deleteInvitation(id);
        }
      });
    });
  }

  // Delete invitation
  async function deleteInvitation(id) {
    const config = window.SUPABASE_CONFIG;
    if (!config || !config.url || !config.anonKey) return;

    try {
      const response = await fetch(`${config.url}/rest/v1/invitations?id=eq.${id}`, {
        method: "DELETE",
        headers: {
          "apikey": config.anonKey,
          "Authorization": `Bearer ${config.anonKey}`
        }
      });

      if (!response.ok) {
        console.error("Delete invitation error:", await response.text());
        alert("Không thể xóa. Vui lòng thử lại.");
        return;
      }

      allInvitations = allInvitations.filter((inv) => inv.id !== parseInt(id));
      renderInvitations();
    } catch (err) {
      console.error("Delete invitation error:", err);
      alert("Không thể xóa. Vui lòng thử lại.");
    }
  }

  // Auto-load invitations when login success
  const originalLoadResponses = loadResponses;
  loadResponses = async function (key) {
    const success = await originalLoadResponses(key);
    if (success) {
      await loadInvitations();
    }
    return success;
  };
})();
