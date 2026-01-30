const grid = document.getElementById("daysGrid");
const calculateBtn = document.getElementById("calculateBtn");
const saveBtn = document.getElementById("saveBtn");
const installBtn = document.getElementById("installBtn");
const resultsDiv = document.getElementById("results");
const salaryInput = document.getElementById("salary");
const holidayInput = document.getElementById("holidayHours");
const historyList = document.getElementById("historyList");

const values = ["", "1", "2", "H", "Y"];
let lastTotal = 0;

// Gün kutuları
for (let i = 1; i <= 31; i++) {
  const box = document.createElement("div");
  box.className = "day";
  box.dataset.value = "";
  box.dataset.day = i;
  
  const dayNumber = document.createElement("div");
  dayNumber.className = "day-number";
  dayNumber.innerText = i;
  
  const dayValue = document.createElement("div");
  dayValue.className = "day-value";
  dayValue.innerText = "";
  
  box.appendChild(dayNumber);
  box.appendChild(dayValue);
  
  box.addEventListener("click", () => {
    let current = box.dataset.value;
    let index = values.indexOf(current);
    let next = values[(index + 1) % values.length];
    box.dataset.value = next;
    box.className = "day";
    if (next) {
      box.classList.add("active-" + next);
      dayValue.innerText = next;
    } else {
      dayValue.innerText = "";
    }
  });
  grid.appendChild(box);
}

calculateBtn.addEventListener("click", () => {
  const salary = parseFloat(salaryInput.value);
  const holidayHours = parseFloat(holidayInput.value || 0);
  if (isNaN(salary)) {
    alert("Lütfen geçerli bir maaş girin.");
    return;
  }

  const hourly = salary / 225;
  const days = document.querySelectorAll(".day");
  let counts = { "1": 0, "2": 0, "H": 0, "Y": 0 };

  days.forEach((d) => {
    let val = d.dataset.value;
    if (counts[val] !== undefined) counts[val]++;
  });

  const totalWorkDays = counts["1"] + counts["2"];
  const totalY = counts["Y"];
  const nightCount = counts["2"];

  let totalHours = 0;
  let extra = 0;

  if (totalY > 0) {
    totalHours = (totalY * 7.5) + (totalWorkDays * 11);
    extra = totalHours - 195;
  } else {
    totalHours = totalWorkDays * 11;
    extra = totalHours - 195;
  }

  extra = Math.max(0, extra);
  const extraPay = extra * hourly * 1.5;
  const road = 2748;
  const nightFood = nightCount * 300;
  const holidayPay = holidayHours * hourly * 2;
  const total = salary + extraPay + road + holidayPay;

  lastTotal = total.toFixed(2);

  resultsDiv.innerHTML = `
  <div class="result-item">📊 Saatlik Ücret: <strong>${hourly.toFixed(2)} TL</strong></div>
  <div class="result-item">🌞 Gündüz: <strong>${counts["1"]} gün</strong>   🌙 Gece: <strong>${counts["2"]} gün</strong></div>
  <div class="result-item">📅 Yıllık İzin: <strong>${counts["Y"]} gün</strong></div>
  <div class="result-item justify">
    <span>🕑 Fazla Mesai: ${extra.toFixed(0)} saat</span>
    <strong>${extraPay.toFixed(2)} TL</strong>
  </div>
  <div class="result-item">🎌 Resmi Tatil Ücreti: <strong>${holidayPay.toFixed(2)} TL</strong></div>
  <div class="result-item">🚌 Yol Ücreti: <strong>${road} TL</strong></div>
  <div class="result-item">🍽️ SETCARD (Gece): <strong>${nightFood} TL</strong></div>
  <div class="total-box">💰 TOPLAM MAAŞ: ${total.toFixed(2)} TL</div>
`;

  saveBtn.style.display = "block";
});

// Maaşı kaydet
saveBtn.addEventListener("click", () => {
  const now = new Date();
  const aylar = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran",
                 "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
  const label = `${aylar[now.getMonth()]} ${now.getFullYear()}`;

  let history = JSON.parse(localStorage.getItem("maasHistory") || "[]");
  history = history.filter(entry => !entry.label.startsWith(label));
  history.push({ label: label, total: lastTotal });

  localStorage.setItem("maasHistory", JSON.stringify(history));
  renderHistory();
});

// Geçmiş maaşları göster
function renderHistory() {
  const container = document.getElementById("savedSalaries");
  const history = JSON.parse(localStorage.getItem("maasHistory") || "[]");
  container.innerHTML = "";

  history.forEach((entry, index) => {
    const card = document.createElement("div");
    card.className = "salary-card";

    const info = document.createElement("div");
    info.className = "info";

    const month = document.createElement("span");
    month.className = "month";
    month.textContent = `📅 ${entry.label}`;

    const amount = document.createElement("span");
    amount.className = "amount";
    amount.textContent = `💰 ${entry.total} TL`;

    info.appendChild(month);
    info.appendChild(amount);

    const delBtn = document.createElement("button");
    delBtn.innerHTML = "🗑️";
    delBtn.title = "Sil";
    delBtn.addEventListener("click", () => {
      history.splice(index, 1);
      localStorage.setItem("maasHistory", JSON.stringify(history));
      renderHistory();
    });

    card.appendChild(info);
    card.appendChild(delBtn);
    container.appendChild(card);
  });
}

renderHistory();

// Tema geçiş (🌞/🌙 slider)
const themeToggle = document.getElementById("themeToggle");
themeToggle.addEventListener("click", () => {
  const isDark = document.body.classList.toggle("dark");
  localStorage.setItem("theme", isDark ? "dark" : "light");
});

const savedTheme = localStorage.getItem("theme");
if (savedTheme === "dark") {
  document.body.classList.add("dark");
}

// PWA yükleme
let deferredPrompt;
window.addEventListener('beforeinstallprompt', (e) => {
  if (/iphone|ipad|ipod/i.test(navigator.userAgent)) return;
  e.preventDefault();
  deferredPrompt = e;
  installBtn.style.display = 'block';

  installBtn.addEventListener('click', () => {
    installBtn.style.display = 'none';
    deferredPrompt.prompt();
    deferredPrompt.userChoice.then((choiceResult) => {
      console.log('Yükleme durumu:', choiceResult.outcome);
      deferredPrompt = null;
    });
  });
});

// Service Worker
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('service-worker.js')
    .then(() => console.log('Service Worker başarıyla kaydedildi'));
}

// Renk Anlamları Accordion
const legendToggle = document.getElementById("legendToggle");
const legendWrapper = document.querySelector(".legend-wrapper");

legendToggle.addEventListener("click", () => {
  legendWrapper.classList.toggle("open");
});

// Vardiya Takvimi
const calendarToggle = document.getElementById("calendarToggle");
const calendarWrapper = document.querySelectorAll(".legend-wrapper")[1];
const calendarMonth = document.getElementById("calendarMonth");
const calendarYear = document.getElementById("calendarYear");
const calendarGrid = document.getElementById("calendarGrid");
const saveCalendarBtn = document.getElementById("saveCalendarBtn");

// Yıl seçeneklerini oluştur
const currentYear = new Date().getFullYear();
for (let y = currentYear - 2; y <= currentYear + 2; y++) {
  const option = document.createElement("option");
  option.value = y;
  option.textContent = y;
  if (y === currentYear) option.selected = true;
  calendarYear.appendChild(option);
}

// Mevcut ay ve yılı seç
const now = new Date();
calendarMonth.value = now.getMonth();

calendarToggle.addEventListener("click", () => {
  calendarWrapper.classList.toggle("open");
  if (calendarWrapper.classList.contains("open")) {
    renderCalendar();
  }
});

function renderCalendar() {
  const month = parseInt(calendarMonth.value);
  const year = parseInt(calendarYear.value);
  const key = `${year}-${month}`;
  
  // Kaydedilmiş vardiyaları yükle
  const savedShifts = JSON.parse(localStorage.getItem("shiftCalendar") || "{}");
  const monthShifts = savedShifts[key] || {};
  
  // Ayın gün sayısı
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();
  const adjustedFirstDay = firstDay === 0 ? 6 : firstDay - 1; // Pazartesi = 0
  
  calendarGrid.innerHTML = "";
  
  // Hafta günleri başlıkları
  const weekDays = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
  weekDays.forEach(day => {
    const header = document.createElement("div");
    header.className = "calendar-header";
    header.textContent = day;
    calendarGrid.appendChild(header);
  });
  
  // Boş günler
  for (let i = 0; i < adjustedFirstDay; i++) {
    const empty = document.createElement("div");
    empty.className = "calendar-day empty";
    calendarGrid.appendChild(empty);
  }
  
  // Günler
  for (let d = 1; d <= daysInMonth; d++) {
    const dayBox = document.createElement("div");
    dayBox.className = "calendar-day";
    dayBox.dataset.day = d;
    dayBox.dataset.value = monthShifts[d] || "";
    
    const dayNum = document.createElement("div");
    dayNum.className = "calendar-day-number";
    dayNum.textContent = d;
    
    const dayVal = document.createElement("div");
    dayVal.className = "calendar-day-value";
    
    // Değer açıklamalarını ekle
    let displayText = "";
    if (monthShifts[d] === "1") displayText = "Gün";
    else if (monthShifts[d] === "2") displayText = "Gec";
    else if (monthShifts[d] === "H") displayText = "İzin";
    else if (monthShifts[d] === "Y") displayText = "Y.İzin";
    
    dayVal.textContent = displayText;
    
    if (monthShifts[d]) {
      dayBox.classList.add("active-" + monthShifts[d]);
    }
    
    dayBox.appendChild(dayNum);
    dayBox.appendChild(dayVal);
    
    dayBox.addEventListener("click", () => {
      let current = dayBox.dataset.value;
      let index = values.indexOf(current);
      let next = values[(index + 1) % values.length];
      dayBox.dataset.value = next;
      dayBox.className = "calendar-day";
      
      let newDisplayText = "";
      if (next === "1") newDisplayText = "Gün";
      else if (next === "2") newDisplayText = "Gec";
      else if (next === "H") newDisplayText = "İzin";
      else if (next === "Y") newDisplayText = "Y.İzin";
      
      if (next) {
        dayBox.classList.add("active-" + next);
        dayVal.textContent = newDisplayText;
      } else {
        dayVal.textContent = "";
      }
    });
    
    calendarGrid.appendChild(dayBox);
  }
}

calendarMonth.addEventListener("change", renderCalendar);
calendarYear.addEventListener("change", renderCalendar);

saveCalendarBtn.addEventListener("click", () => {
  const month = parseInt(calendarMonth.value);
  const year = parseInt(calendarYear.value);
  const key = `${year}-${month}`;
  
  const savedShifts = JSON.parse(localStorage.getItem("shiftCalendar") || "{}");
  const monthShifts = {};
  
  document.querySelectorAll(".calendar-day:not(.empty)").forEach(day => {
    const dayNum = day.dataset.day;
    const value = day.dataset.value;
    if (value) {
      monthShifts[dayNum] = value;
    }
  });
  
  savedShifts[key] = monthShifts;
  localStorage.setItem("shiftCalendar", JSON.stringify(savedShifts));
  
  alert("Vardiya takvimi kaydedildi! ✅");
});

const pageToggle = document.getElementById("pageToggle");

if (pageToggle) {
  pageToggle.addEventListener("click", () => {
    document.body.style.transition = "transform 0.5s ease";
    document.body.style.transform = "translateX(-100vw)";

    setTimeout(() => {
      window.location.href = "vardiya.html";
    }, 500);
  });
}