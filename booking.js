/* ==========================================================================
   ROX GAMING HUB - RESERVATION SLOT CONTROLLER
   ========================================================================== */

// Pricing rates definition
const ROX_OFFICIAL_PRICES = {
  1:   { 1: 90,  2: 150, 3: 220, 4: 290 },
  1.5: { 1: 130, 2: 250, 3: 350, 4: 450 },
  2:   { 1: 170, 2: 300, 3: 430, 4: 560 },
  2.5: { 1: 210, 2: 380, 3: 550, 4: 710 },
  3:   { 1: 250, 2: 450, 3: 650, 4: 840 }
};

let bookingState = {
  platform: "ps5",
  controllers: 2,
  duration: 2
};

document.addEventListener("DOMContentLoaded", () => {
  initBookingDateLimits();
  updateBookingSummary();
});

// --------------------------------------------------------------------------
// 1. DATE PICKER CONSTRAINTS
// --------------------------------------------------------------------------
function initBookingDateLimits() {
  const dateInput = document.getElementById("booking-date");
  if (!dateInput) return;

  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const dd = String(today.getDate()).padStart(2, '0');

  // Format today's date for 'min'
  const minDate = `${yyyy}-${mm}-${dd}`;
  dateInput.min = minDate;
  dateInput.value = minDate;

  // Set maximum booking date to 14 days in future
  const maxDateObj = new Date();
  maxDateObj.setDate(today.getDate() + 14);
  const max_yyyy = maxDateObj.getFullYear();
  const max_mm = String(maxDateObj.getMonth() + 1).padStart(2, '0');
  const max_dd = String(maxDateObj.getDate()).padStart(2, '0');
  
  dateInput.max = `${max_yyyy}-${max_mm}-${max_dd}`;
}

// --------------------------------------------------------------------------
// 2. INPUT SELECTION TRIGGERS
// --------------------------------------------------------------------------
function setBookingPlatform(platformCode) {
  bookingState.platform = platformCode;

  // Toggle active class on cards
  const cards = document.querySelectorAll(".console-select-card");
  cards.forEach(card => {
    card.classList.remove("active");
    if (card.getAttribute("data-platform") === platformCode) {
      card.classList.add("active");
    }
  });

  updateBookingSummary();
}

function setBookingControllers(count) {
  bookingState.controllers = count;

  // Toggle active class on buttons
  const buttons = document.querySelectorAll(".controller-btn");
  buttons.forEach(btn => {
    btn.classList.remove("active");
  });
  
  const activeBtn = document.getElementById(`ctrl-btn-${count}`);
  if (activeBtn) {
    activeBtn.classList.add("active");
  }

  updateBookingSummary();
}

// --------------------------------------------------------------------------
// 3. BILLING CALCULATOR
// --------------------------------------------------------------------------
function calculateRoxPrice(hours, controllers) {
  if (ROX_OFFICIAL_PRICES[hours]) {
    return ROX_OFFICIAL_PRICES[hours][controllers] || 0;
  }
  let total = 0;
  let remainingHours = hours;
  while (remainingHours > 3) {
    total += ROX_OFFICIAL_PRICES[3][controllers];
    remainingHours -= 3;
  }
  if (remainingHours > 0) {
    const roundedRemainder = Math.round(remainingHours * 2) / 2;
    if (ROX_OFFICIAL_PRICES[roundedRemainder]) {
      total += ROX_OFFICIAL_PRICES[roundedRemainder][controllers];
    } else {
      total += (ROX_OFFICIAL_PRICES[1][controllers] * remainingHours);
    }
  }
  return total;
}

function updateBookingSummary() {
  const durationSlider = document.getElementById("booking-duration");
  if (!durationSlider) return;

  const duration = parseFloat(durationSlider.value);
  bookingState.duration = duration;

  // Format display label
  let displayLabel = "";
  if (duration === 1) {
    displayLabel = "1 Hour";
  } else if (duration === 1.5) {
    displayLabel = "1 ½ Hours";
  } else if (duration === 2) {
    displayLabel = "2 Hours";
  } else if (duration === 2.5) {
    displayLabel = "2 ½ Hours";
  } else {
    displayLabel = `${duration} Hours`;
  }

  // Update hours slider label
  document.getElementById("booking-duration-label").innerText = displayLabel;

  // Read rates from lookup
  const total = calculateRoxPrice(duration, bookingState.controllers);

  // Resolve platform printable name
  const platformNames = {
    ps5: "PlayStation 5",
    ps2: "PlayStation 2",
    xbox: "Xbox Series X",
    vr: "VR Arena"
  };

  // Render text details in summary box
  document.getElementById("summary-platform").innerText = platformNames[bookingState.platform] || "PS5";
  document.getElementById("summary-controllers").innerText = `${bookingState.controllers} ${bookingState.controllers === 1 ? 'Controller' : 'Controllers'}`;
  
  // Display session rate details
  let rateDetail = "";
  if (ROX_OFFICIAL_PRICES[duration]) {
    rateDetail = `₹${total} Session`;
  } else {
    rateDetail = "Scaled Rate";
  }
  document.getElementById("summary-rate").innerText = rateDetail;
  document.getElementById("summary-hours").innerText = displayLabel;
  document.getElementById("summary-total-price").innerText = `₹${total}`;
}

// --------------------------------------------------------------------------
// 4. OVERLAP COLLISION CHECKS (DOUBLE-BOOKING CHECKS)
// --------------------------------------------------------------------------
function checkSlotOverlap(newDate, newTimeStr, newDurationHours, platform) {
  // Read existing reservations
  const raw = localStorage.getItem("rox_bookings");
  if (!raw) return false;

  const bookings = JSON.parse(raw);

  // Compute boundaries for new booking (times as numerical hours e.g. 14.5 for 14:30)
  const [newStartHour, newStartMin] = newTimeStr.split(":").map(Number);
  const newStart = newStartHour + (newStartMin / 60);
  const newEnd = newStart + newDurationHours;

  // Look for any collisions on same date and same console platform
  const collision = bookings.find(b => {
    // Only check active/approved bookings on the same date for the same platform
    if (b.date !== newDate || b.platform !== platform || b.status === "cancelled") {
      return false;
    }

    const [bStartHour, bStartMin] = b.time.split(":").map(Number);
    const bStart = bStartHour + (bStartMin / 60);
    const bEnd = bStart + b.duration;

    // Check if ranges overlap: StartA < EndB and StartB < EndA
    const overlaps = newStart < bEnd && bStart < newEnd;
    return overlaps;
  });

  return collision;
}

// --------------------------------------------------------------------------
// 5. SUBMIT RESERVATION ACTION
// --------------------------------------------------------------------------
function handleFormSubmission(event) {
  event.preventDefault();

  const name = document.getElementById("customer-name").value.trim();
  const phone = document.getElementById("customer-phone").value.trim();
  const date = document.getElementById("booking-date").value;
  const time = document.getElementById("booking-time").value;
  
  if (!name || !phone || !date || !time) {
    alert("Please fill out all fields.");
    return;
  }

  // Calculate bill details
  const duration = bookingState.duration;
  const totalBill = calculateRoxPrice(duration, bookingState.controllers);

  // Collision overlap verification
  const overlappingBooking = checkSlotOverlap(date, time, duration, bookingState.platform);
  if (overlappingBooking) {
    alert(`Conflict Alert: The chosen console platform (${bookingState.platform.toUpperCase()}) is already reserved during this time slot on ${date} (Occupied by: ${overlappingBooking.time} to ${calculateEnd(overlappingBooking.time, overlappingBooking.duration)}). Please pick a different time or platform.`);
    return;
  }

  // Create booking ID
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  const bookingId = `ROX-${randomNum}`;

  const newBooking = {
    id: bookingId,
    name: name,
    phone: phone,
    platform: bookingState.platform,
    controllers: bookingState.controllers,
    date: date,
    time: time,
    duration: duration,
    bill: totalBill,
    status: "pending", // Status: pending, approved, completed, cancelled
    createdAt: new Date().toISOString()
  };

  // Sync to local storage
  let currentBookings = [];
  const raw = localStorage.getItem("rox_bookings");
  if (raw) {
    currentBookings = JSON.parse(raw);
  }
  currentBookings.push(newBooking);
  localStorage.setItem("rox_bookings", JSON.stringify(currentBookings));

  // Show confirmation details
  document.getElementById("success-id-text").innerText = `#${bookingId}`;
  document.getElementById("success-overlay").classList.add("active");
}

function calculateEnd(startStr, durationVal) {
  const [hour, min] = startStr.split(":").map(Number);
  let endHour = hour + durationVal;
  const ampm = endHour >= 12 ? 'PM' : 'AM';
  
  // Format to standard printable hours
  let displayHour = endHour;
  if (displayHour > 12) displayHour -= 12;
  if (displayHour === 0) displayHour = 12;
  
  return `${String(displayHour).padStart(2, '0')}:${String(min).padStart(2, '0')} ${ampm}`;
}

function closeSuccessModal() {
  document.getElementById("success-overlay").classList.remove("active");
  window.location.href = "index.html";
}
