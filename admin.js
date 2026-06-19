/* ==========================================================================
   ROX GAMING HUB - ADMINISTRATIVE PORTAL CONTROLLER
   ========================================================================== */

let adminActiveFilter = "all";

document.addEventListener("DOMContentLoaded", () => {
  loadBookings();
});

// --------------------------------------------------------------------------
// 1. QUERY & RENDER BOOKINGS WITH FILTERS
// --------------------------------------------------------------------------
function loadBookings() {
  const tableBody = document.getElementById("admin-table-body");
  if (!tableBody) return;

  // Clear existing table content
  tableBody.innerHTML = "";

  // Read bookings array
  let bookings = [];
  const raw = localStorage.getItem("rox_bookings");
  if (raw) {
    bookings = JSON.parse(raw);
  }

  // Sort bookings by creation date desc
  bookings.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  // Compute stats metrics
  let totalRevenue = 0;
  let approvedCount = 0;
  let pendingCount = 0;
  let cancelledCount = 0;

  bookings.forEach(b => {
    if (b.status === "completed" || b.status === "approved") {
      totalRevenue += b.bill;
    }
    if (b.status === "approved") approvedCount++;
    if (b.status === "pending") pendingCount++;
    if (b.status === "cancelled") cancelledCount++;
  });

  // Render stats counters
  document.getElementById("stats-revenue").innerText = `₹${totalRevenue}`;
  document.getElementById("stats-approved").innerText = approvedCount;
  document.getElementById("stats-pending").innerText = pendingCount;
  document.getElementById("stats-cancelled").innerText = cancelledCount;

  // Get search filters query
  const query = document.getElementById("admin-search").value.toLowerCase();

  // Apply filters
  const filteredBookings = bookings.filter(b => {
    const matchesSearch = b.name.toLowerCase().includes(query) || 
                          b.phone.toLowerCase().includes(query) || 
                          b.id.toLowerCase().includes(query);
                          
    const matchesStatus = adminActiveFilter === "all" || b.status === adminActiveFilter;

    return matchesSearch && matchesStatus;
  });

  if (filteredBookings.length === 0) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="8" class="no-records">
          <i class="fa-solid fa-folder-open" style="font-size: 3rem; margin-bottom: 1rem; display: block; color: var(--color-hot-pink);"></i>
          No bookings found.
        </td>
      </tr>
    `;
    return;
  }

  // Render table rows
  filteredBookings.forEach(b => {
    const row = document.createElement("tr");
    
    // Resolve platform naming
    const platformPrintNames = {
      ps5: "PlayStation 5",
      ps2: "PlayStation 2",
      xbox: "Xbox Series X",
      vr: "VR Arena"
    };
    
    const platformName = platformPrintNames[b.platform] || "PS5";

    // Format schedule
    const schedule = `${b.date} at ${b.time} (${b.duration}h)`;

    // Action button templates depending on state
    let actionButtons = "";
    if (b.status === "pending") {
      actionButtons = `
        <button class="admin-action-btn admin-action-btn--approve" onclick="updateBookingStatus('${b.id}', 'approved')" title="Approve Booking">
          <i class="fa-solid fa-thumbs-up"></i> Approve
        </button>
        <button class="admin-action-btn admin-action-btn--cancel" onclick="updateBookingStatus('${b.id}', 'cancelled')" title="Cancel Slot">
          <i class="fa-solid fa-xmark"></i> Cancel
        </button>
      `;
    } else if (b.status === "approved") {
      actionButtons = `
        <button class="admin-action-btn admin-action-btn--complete" onclick="updateBookingStatus('${b.id}', 'completed')" title="Complete Session">
          <i class="fa-solid fa-check"></i> Complete
        </button>
        <button class="admin-action-btn admin-action-btn--cancel" onclick="updateBookingStatus('${b.id}', 'cancelled')" title="Cancel Slot">
          <i class="fa-solid fa-xmark"></i> Cancel
        </button>
      `;
    } else {
      actionButtons = `<span style="font-size: 0.85rem; color: var(--text-muted);">No actions available</span>`;
    }

    row.innerHTML = `
      <td><strong style="color: var(--color-soft-pink); font-family: var(--font-display);">${b.id}</strong></td>
      <td>${b.name}</td>
      <td>${b.phone}</td>
      <td><span style="font-weight: 600;">${platformName}</span> <br> <span style="font-size: 0.8rem; color: var(--text-muted);">${b.controllers} Controllers</span></td>
      <td>${schedule}</td>
      <td><strong>₹${b.bill}</strong></td>
      <td><span class="status-badge status-${b.status}">${b.status}</span></td>
      <td class="admin-actions-cell">${actionButtons}</td>
    `;
    
    tableBody.appendChild(row);
  });
}

function setAdminFilter(statusFilter) {
  adminActiveFilter = statusFilter;

  // Toggle active class on tabs
  const tabs = document.querySelectorAll("#admin-status-tabs .filter-tab");
  tabs.forEach(tab => {
    tab.classList.remove("active");
    if (tab.getAttribute("data-filter") === statusFilter) {
      tab.classList.add("active");
    }
  });

  loadBookings();
}

// --------------------------------------------------------------------------
// 2. STATE TRANSITIONS
// --------------------------------------------------------------------------
function updateBookingStatus(bookingId, newStatus) {
  const raw = localStorage.getItem("rox_bookings");
  if (!raw) return;

  let bookings = JSON.parse(raw);
  
  // Find and update item status
  const index = bookings.findIndex(b => b.id === bookingId);
  if (index !== -1) {
    bookings[index].status = newStatus;
    localStorage.setItem("rox_bookings", JSON.stringify(bookings));
    loadBookings();
  }
}

// --------------------------------------------------------------------------
// 3. DATABASE CONTROLS (SEEDS AND RESETS)
// --------------------------------------------------------------------------
function clearDatabase() {
  if (confirm("Are you sure you want to clear all reservation records from the database?")) {
    localStorage.removeItem("rox_bookings");
    loadBookings();
  }
}

function seedMockData() {
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const dd = String(today.getDate()).padStart(2, '0');
  
  const formattedToday = `${yyyy}-${mm}-${dd}`;

  // Tomorrow calculation
  const tomorrowObj = new Date(today);
  tomorrowObj.setDate(today.getDate() + 1);
  const tom_yyyy = tomorrowObj.getFullYear();
  const tom_mm = String(tomorrowObj.getMonth() + 1).padStart(2, '0');
  const tom_dd = String(tomorrowObj.getDate()).padStart(2, '0');
  const formattedTomorrow = `${tom_yyyy}-${tom_mm}-${tom_dd}`;

  // Yesterday calculation
  const yesterdayObj = new Date(today);
  yesterdayObj.setDate(today.getDate() - 1);
  const yes_yyyy = yesterdayObj.getFullYear();
  const yes_mm = String(yesterdayObj.getMonth() + 1).padStart(2, '0');
  const yes_dd = String(yesterdayObj.getDate()).padStart(2, '0');
  const formattedYesterday = `${yes_yyyy}-${yes_mm}-${yes_dd}`;

  const mockBookings = [
    {
      id: "ROX-8802",
      name: "Sanjay Prasanna",
      phone: "9840212345",
      platform: "ps5",
      controllers: 2,
      date: formattedToday,
      time: "15:00",
      duration: 2,
      bill: 200,
      status: "approved",
      createdAt: new Date(today.setHours(10, 0, 0)).toISOString()
    },
    {
      id: "ROX-5091",
      name: "Goutham Kumar",
      phone: "8637373116",
      platform: "ps5",
      controllers: 4,
      date: formattedTomorrow,
      time: "18:00",
      duration: 3,
      bill: 240,
      status: "pending",
      createdAt: new Date(today.setHours(11, 30, 0)).toISOString()
    },
    {
      id: "ROX-4105",
      name: "Naveen Raj",
      phone: "9444182275",
      platform: "ps2",
      controllers: 1,
      date: formattedYesterday,
      time: "11:00",
      duration: 1,
      bill: 90,
      status: "completed",
      createdAt: new Date(yesterdayObj.setHours(9, 15, 0)).toISOString()
    },
    {
      id: "ROX-1294",
      name: "Arun Swaminathan",
      phone: "7358249876",
      platform: "xbox",
      controllers: 2,
      date: formattedToday,
      time: "20:00",
      duration: 2,
      bill: 170,
      status: "pending",
      createdAt: new Date().toISOString()
    },
    {
      id: "ROX-7763",
      name: "Abishek Sharma",
      phone: "9962354128",
      platform: "vr",
      controllers: 1,
      date: formattedYesterday,
      time: "16:00",
      duration: 2,
      bill: 240,
      status: "cancelled",
      createdAt: new Date(yesterdayObj.setHours(14, 0, 0)).toISOString()
    }
  ];

  localStorage.setItem("rox_bookings", JSON.stringify(mockBookings));
  loadBookings();
  alert("Mock data successfully injected into the local database!");
}
