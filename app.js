const currency = new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND", maximumFractionDigits: 0 });
const today = new Date().toISOString().slice(0, 10);
const STORAGE_KEY = "spa-minhie-state-v4";

const modules = {
  dashboard: "Tổng quan",
  tasks: "Công việc",
  calendar: "Lịch ngày/tuần/tháng",
  inventory: "Hàng hóa",
  orders: "Đơn hàng",
  cashier: "Thu ngân",
  appointments: "Lịch hẹn",
  customers: "Khách hàng",
  treatments: "Thẻ liệu trình",
  staff: "Nhân viên",
  attendance: "Chấm công",
  payroll: "Tính lương",
  finance: "Doanh thu",
  accounting: "Kế toán",
  marketing: "Marketing",
  webstore: "KiotViet Web",
  integrations: "Zalo & QR",
  inbox: "Inbox",
  customerApp: "MINHIE App",
  apiSecurity: "API & bảo mật",
  prescriptions: "Đơn thuốc",
  analytics: "Phân tích kinh doanh",
  more: "Khác",
  permissions: "Phân quyền",
};

const roleNames = {
  owner: "Chủ spa",
  manager: "Quản lý",
  reception: "Lễ tân",
  technician: "Kỹ thuật viên",
  accountant: "Kế toán",
  marketing: "Marketing",
};

const rolePermissions = {
  owner: Object.keys(modules),
  manager: ["dashboard", "tasks", "calendar", "appointments", "customers", "treatments", "staff", "attendance", "payroll", "finance", "marketing", "webstore", "integrations", "inbox", "customerApp", "prescriptions", "analytics"],
  reception: ["dashboard", "tasks", "calendar", "appointments", "customers", "treatments", "webstore", "integrations", "inbox", "customerApp"],
  technician: ["dashboard", "tasks", "calendar", "appointments", "customers", "treatments", "attendance", "prescriptions"],
  accountant: ["dashboard", "attendance", "payroll", "finance", "accounting", "integrations", "apiSecurity", "analytics"],
  marketing: ["dashboard", "customers", "marketing", "webstore", "integrations", "inbox", "customerApp", "analytics"],
};

const demoData = createDemoData();
let state = migrateState(loadState());
let activeConversationId = state.conversations[0]?.id || null;

bindNavigation();
bindForms();
document.getElementById("todayLabel").textContent = new Date().toLocaleDateString("vi-VN", { weekday: "long", day: "2-digit", month: "2-digit", year: "numeric" });
document.getElementById("appointmentDate").value = today;
document.getElementById("appointmentTime").value = "10:00";
document.getElementById("transactionDate").value = today;
document.getElementById("treatmentExpiry").value = addDays(today, 120);
document.getElementById("paymentCode").value = `MINHIE${Date.now().toString().slice(-6)}`;
document.getElementById("taskDueDate").value = today;
document.getElementById("attendanceDate").value = today;
document.getElementById("attendanceCheckIn").value = "08:05";
document.getElementById("attendanceCheckOut").value = "17:45";
document.getElementById("onlineDate").value = addDays(today, 1);
document.getElementById("onlineTime").value = "09:30";
renderAll();

function createDemoData() {
  const customers = [
    { id: uid(), name: "Nguyễn Minh Anh", phone: "0901234567", source: "Facebook", note: "Quan tâm chăm sóc da, thích đặt lịch sau 18:00." },
    { id: uid(), name: "Lê Hoàng Yến", phone: "0918888899", source: "Zalo", note: "Đã mua liệu trình body 5 buổi." },
    { id: uid(), name: "Phạm Thu Hà", phone: "0987654321", source: "TikTok", note: "Cần nhắc lại sau 7 ngày." },
  ];
  const staff = [
    { id: uid(), name: "Trần Ngọc Linh", role: "Kỹ thuật viên", permissionRole: "technician", baseSalary: 8500000, commission: 8, workdays: 26, adjustment: 300000 },
    { id: uid(), name: "Mai Thanh Vân", role: "Kỹ thuật viên", permissionRole: "technician", baseSalary: 7800000, commission: 7, workdays: 24, adjustment: 0 },
    { id: uid(), name: "Đỗ Kim Chi", role: "Kế toán", permissionRole: "accountant", baseSalary: 9000000, commission: 1, workdays: 26, adjustment: 0 },
  ];
  const appointments = [
    { id: uid(), customerId: customers[0].id, staffId: staff[0].id, service: "Chăm sóc da chuyên sâu", date: today, time: "09:30", price: 850000, cost: 180000, status: "Đã đặt", paymentStatus: "Đã gửi yêu cầu" },
    { id: uid(), customerId: customers[1].id, staffId: staff[1].id, service: "Massage body đá nóng", date: today, time: "14:00", price: 650000, cost: 120000, status: "Hoàn thành", paymentStatus: "Đã thanh toán" },
    { id: uid(), customerId: customers[2].id, staffId: staff[0].id, service: "Điều trị mụn", date: addDays(today, 1), time: "16:30", price: 1200000, cost: 250000, status: "Đã đặt", paymentStatus: "Chưa thanh toán" },
  ];
  return {
    customers,
    staff,
    appointments,
    tasks: [
      { id: uid(), title: "Gọi xác nhận lịch khách Minh Anh", staffId: staff[2].id, dueDate: today, priority: "Cao", status: "Đang làm", note: "Nhắc khách đến trước 10 phút." },
      { id: uid(), title: "Kiểm kho serum trị mụn", staffId: staff[0].id, dueDate: addDays(today, 1), priority: "Trung bình", status: "Chưa làm", note: "Báo thiếu hàng cho quản lý." },
      { id: uid(), title: "Chụp ảnh không gian phòng VIP", staffId: staff[1].id, dueDate: addDays(today, 2), priority: "Thấp", status: "Hoàn thành", note: "Dùng cho website đặt hẹn." },
    ],
    treatments: [
      { id: uid(), customerId: customers[1].id, name: "Body thư giãn 5 buổi", sessions: 5, used: 2, price: 2800000, expiry: addDays(today, 90) },
      { id: uid(), customerId: customers[2].id, name: "Trị mụn 6 buổi", sessions: 6, used: 1, price: 5200000, expiry: addDays(today, 120) },
    ],
    attendance: [
      { id: uid(), staffId: staff[0].id, date: today, checkIn: "08:08", checkOut: "18:12", unit: "1", method: "QR" },
      { id: uid(), staffId: staff[1].id, date: today, checkIn: "08:31", checkOut: "17:20", unit: "1", method: "Vân tay" },
      { id: uid(), staffId: staff[2].id, date: today, checkIn: "13:00", checkOut: "17:10", unit: "0.5", method: "Thủ công" },
    ],
    campaigns: [
      { id: uid(), name: "Combo da sáng cuối tháng", channel: "Facebook", budget: 3500000, leads: 42, status: "Đang chạy" },
      { id: uid(), name: "Remarketing khách cũ", channel: "Zalo", budget: 1200000, leads: 18, status: "Lên kế hoạch" },
    ],
    services: [
      { id: uid(), name: "Chăm sóc da chuyên sâu", price: 850000, duration: 75, image: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=900&q=80" },
      { id: uid(), name: "Massage body đá nóng", price: 650000, duration: 60, image: "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=900&q=80" },
      { id: uid(), name: "Điều trị mụn", price: 1200000, duration: 90, image: "https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?auto=format&fit=crop&w=900&q=80" },
    ],
    onlineBookings: [
      { id: uid(), name: "Hoàng An", phone: "0933333222", service: "Chăm sóc da chuyên sâu", date: addDays(today, 1), time: "09:30", status: "Chờ xác nhận" },
    ],
    prescriptions: [
      { id: uid(), customerId: customers[2].id, session: "Buổi 1 - trị mụn", items: "BHA 2%, serum phục hồi, kem chống nắng SPF50", advice: "Không tẩy da chết trong 3 ngày, chống nắng kỹ." },
    ],
    invoices: [
      { id: uid(), customerId: customers[1].id, service: "Massage body đá nóng", amount: 650000, method: "Tiền mặt", time: new Date().toLocaleString("vi-VN") },
    ],
    transactions: [
      { id: uid(), type: "expense", category: "Mỹ phẩm trị liệu", amount: 2400000, date: today, note: "Nhập kho serum" },
      { id: uid(), type: "expense", category: "Thuê mặt bằng", amount: 12000000, date: today.slice(0, 8) + "01", note: "Chi phí cố định" },
      { id: uid(), type: "income", category: "Bán liệu trình", amount: 2800000, date: today, note: "Khách Lê Hoàng Yến" },
    ],
    integrationLogs: [
      { id: uid(), time: new Date().toLocaleString("vi-VN"), channel: "Zalo ZNS", customerId: customers[0].id, content: "Nhắc lịch hẹn 09:30", status: "Đã xếp hàng" },
    ],
    conversations: [
      { id: uid(), channel: "Facebook", customerName: "Nguyễn Minh Anh", unread: 2, messages: [{ from: "customer", text: "Spa MINHIE còn lịch tối nay không?" }, { from: "staff", text: "Dạ Spa MINHIE còn khung 18:30 chị nhé." }] },
      { id: uid(), channel: "Zalo OA", customerName: "Phạm Thu Hà", unread: 1, messages: [{ from: "customer", text: "Cho em xin QR thanh toán liệu trình." }] },
    ],
  };
}

function bindNavigation() {
  document.querySelectorAll(".nav-item").forEach((button) => button.addEventListener("click", () => switchView(button.dataset.view)));
  document.querySelectorAll("[data-switch]").forEach((button) => button.addEventListener("click", () => switchView(button.dataset.switch)));
  document.getElementById("currentRole").addEventListener("change", () => {
    applyPermissions();
    const firstVisible = document.querySelector(".nav-item:not([hidden])");
    if (firstVisible) switchView(firstVisible.dataset.view);
  });
  document.getElementById("resetDemo").addEventListener("click", () => {
    state = createDemoData();
    activeConversationId = state.conversations[0]?.id || null;
    saveState();
    renderAll();
  });
  document.getElementById("globalSearch").addEventListener("input", renderAll);
  document.getElementById("appointmentFilter").addEventListener("change", renderAppointments);
  document.querySelectorAll("#calendarMode button").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll("#calendarMode button").forEach((item) => item.classList.toggle("active", item === button));
      renderCalendar();
    });
  });
}

function bindForms() {
  document.getElementById("taskForm").addEventListener("submit", (event) => {
    event.preventDefault();
    state.tasks.push({ id: uid(), title: value("taskTitle"), staffId: value("taskStaff"), dueDate: value("taskDueDate"), priority: value("taskPriority"), status: "Chưa làm", note: value("taskNote") });
    resetForm(event.target);
  });

  document.getElementById("appointmentForm").addEventListener("submit", (event) => {
    event.preventDefault();
    state.appointments.push({
      id: uid(),
      customerId: value("appointmentCustomer"),
      staffId: value("appointmentStaff"),
      service: value("appointmentService"),
      date: value("appointmentDate"),
      time: value("appointmentTime"),
      price: numberValue("appointmentPrice"),
      cost: numberValue("appointmentCost"),
      status: value("appointmentStatus"),
      paymentStatus: value("appointmentPaymentStatus"),
    });
    resetForm(event.target);
  });

  document.getElementById("customerForm").addEventListener("submit", (event) => {
    event.preventDefault();
    state.customers.push({ id: uid(), name: value("customerName"), phone: value("customerPhone"), source: value("customerSource"), note: value("customerNote") });
    resetForm(event.target);
  });

  document.getElementById("treatmentForm").addEventListener("submit", (event) => {
    event.preventDefault();
    state.treatments.push({ id: uid(), customerId: value("treatmentCustomer"), name: value("treatmentName"), sessions: numberValue("treatmentSessions"), used: numberValue("treatmentUsed"), price: numberValue("treatmentPrice"), expiry: value("treatmentExpiry") });
    resetForm(event.target);
  });

  document.getElementById("staffForm").addEventListener("submit", (event) => {
    event.preventDefault();
    state.staff.push({ id: uid(), name: value("staffName"), role: value("staffRole"), permissionRole: value("staffPermissionRole"), baseSalary: numberValue("staffBaseSalary"), commission: numberValue("staffCommission"), workdays: numberValue("staffWorkdays"), adjustment: 0 });
    resetForm(event.target);
  });

  document.getElementById("attendanceForm").addEventListener("submit", (event) => {
    event.preventDefault();
    state.attendance.push({ id: uid(), staffId: value("attendanceStaff"), date: value("attendanceDate"), checkIn: value("attendanceCheckIn"), checkOut: value("attendanceCheckOut"), unit: value("attendanceUnit"), method: value("attendanceMethod") });
    resetForm(event.target);
  });

  document.getElementById("transactionForm").addEventListener("submit", (event) => {
    event.preventDefault();
    state.transactions.push({ id: uid(), type: value("transactionType"), category: value("transactionCategory"), amount: numberValue("transactionAmount"), date: value("transactionDate"), note: value("transactionNote") });
    resetForm(event.target);
  });

  document.getElementById("campaignForm").addEventListener("submit", (event) => {
    event.preventDefault();
    state.campaigns.push({ id: uid(), name: value("campaignName"), channel: value("campaignChannel"), budget: numberValue("campaignBudget"), leads: numberValue("campaignLeads"), status: value("campaignStatus") });
    resetForm(event.target);
  });

  document.getElementById("onlineBookingForm").addEventListener("submit", (event) => {
    event.preventDefault();
    state.onlineBookings.push({ id: uid(), name: value("onlineName"), phone: value("onlinePhone"), service: value("onlineService"), date: value("onlineDate"), time: value("onlineTime"), status: "Chờ xác nhận" });
    resetForm(event.target);
  });

  document.getElementById("cashierForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const customerId = value("cashierCustomer");
    const service = value("cashierService");
    const amount = numberValue("cashierAmount");
    state.invoices.unshift({ id: uid(), customerId, service, amount, method: value("cashierMethod"), time: new Date().toLocaleString("vi-VN") });
    state.transactions.unshift({ id: uid(), type: "income", category: `Thu ngân - ${service}`, amount, date: today, note: customerNameText(customerId) });
    state.integrationLogs.unshift({ id: uid(), time: new Date().toLocaleString("vi-VN"), channel: "Thu ngân", customerId, content: `${service} - ${currency.format(amount)}`, status: "Đã thanh toán" });
    resetForm(event.target);
  });

  document.getElementById("paymentRequestForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const customer = findById(state.customers, value("paymentCustomer"));
    const amount = numberValue("paymentAmount");
    const code = value("paymentCode");
    const bank = value("paymentBank").toUpperCase();
    const account = value("paymentAccount");
    const qrUrl = `https://img.vietqr.io/image/${encodeURIComponent(bank)}-${encodeURIComponent(account)}-compact2.png?amount=${amount}&addInfo=${encodeURIComponent(code)}&accountName=SPA%20MINHIE`;
    document.getElementById("qrBox").innerHTML = `<img src="${qrUrl}" alt="QR thanh toán"><strong>${currency.format(amount)}</strong><span>${escapeHtml(customer?.name || "")} - ${escapeHtml(code)}</span>`;
    const appointment = findById(state.appointments, value("paymentAppointment"));
    if (appointment) {
      appointment.paymentStatus = "Đã gửi yêu cầu";
    }
    state.integrationLogs.unshift({ id: uid(), time: new Date().toLocaleString("vi-VN"), channel: "QR động", customerId: customer?.id, content: `${code} - ${currency.format(amount)}`, status: "Đã tạo yêu cầu" });
    saveState();
    renderAll();
  });

  document.getElementById("znsForm").addEventListener("submit", (event) => {
    event.preventDefault();
    state.integrationLogs.unshift({ id: uid(), time: new Date().toLocaleString("vi-VN"), channel: "Zalo ZNS", customerId: value("znsCustomer"), content: `${value("znsTemplate")}: ${value("znsMessage")}`, status: "Đã xếp hàng" });
    resetForm(event.target);
  });

  document.getElementById("chatForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const conversation = findById(state.conversations, activeConversationId);
    const message = value("chatInput");
    if (!conversation || !message) return;
    conversation.messages.push({ from: "staff", text: message });
    conversation.unread = 0;
    document.getElementById("chatInput").value = "";
    saveState();
    renderInbox();
    renderDashboard();
  });

  document.getElementById("prescriptionForm").addEventListener("submit", (event) => {
    event.preventDefault();
    state.prescriptions.push({ id: uid(), customerId: value("prescriptionCustomer"), session: value("prescriptionSession"), items: value("prescriptionItems"), advice: value("prescriptionAdvice") });
    resetForm(event.target);
  });
}

function resetForm(form) {
  form.reset();
  document.getElementById("appointmentDate").value = today;
  document.getElementById("appointmentTime").value = "10:00";
  document.getElementById("transactionDate").value = today;
  document.getElementById("treatmentExpiry").value = addDays(today, 120);
  document.getElementById("paymentCode").value = `MINHIE${Date.now().toString().slice(-6)}`;
  document.getElementById("taskDueDate").value = today;
  document.getElementById("attendanceDate").value = today;
  document.getElementById("attendanceCheckIn").value = "08:00";
  document.getElementById("attendanceCheckOut").value = "17:30";
  document.getElementById("onlineDate").value = addDays(today, 1);
  document.getElementById("onlineTime").value = "09:30";
  saveState();
  renderAll();
}

function renderAll() {
  applyPermissions();
  renderSelects();
  renderDashboard();
  renderInventory();
  renderOrders();
  renderCashier();
  renderTasks();
  renderCalendar();
  renderAppointments();
  renderCustomers();
  renderTreatments();
  renderStaff();
  renderAttendance();
  renderPayroll();
  renderFinance();
  renderAccounting();
  renderMarketing();
  renderWebstore();
  renderIntegrations();
  renderInbox();
  renderCustomerApp();
  renderApiSecurity();
  renderPrescriptions();
  renderAnalytics();
  renderPermissions();
}

function renderSelects() {
  const customerOptions = state.customers.map((customer) => option(customer.id, `${customer.name} - ${customer.phone}`)).join("");
  ["appointmentCustomer", "treatmentCustomer", "paymentCustomer", "znsCustomer", "prescriptionCustomer", "cashierCustomer"].forEach((id) => document.getElementById(id).innerHTML = customerOptions);
  const staffOptions = state.staff.map((staff) => option(staff.id, staff.name)).join("");
  ["appointmentStaff", "taskStaff", "attendanceStaff"].forEach((id) => document.getElementById(id).innerHTML = staffOptions);
  document.getElementById("onlineService").innerHTML = state.services.map((service) => option(service.name, `${service.name} - ${currency.format(service.price)}`)).join("");
  document.getElementById("cashierService").innerHTML = state.services.map((service) => option(service.name, `${service.name} - ${currency.format(service.price)}`)).join("");
  document.getElementById("paymentAppointment").innerHTML = `<option value="">Không gắn lịch hẹn</option>` + state.appointments
    .filter((appointment) => appointment.paymentStatus !== "Đã thanh toán" && appointment.status !== "Hủy")
    .map((appointment) => option(appointment.id, `${customerNameText(appointment.customerId)} - ${appointment.service} - ${currency.format(appointment.price)}`))
    .join("");
}

function renderDashboard() {
  const finance = calculateFinance();
  const payroll = calculatePayroll();
  text("monthRevenue", currency.format(finance.revenue));
  text("monthProfit", currency.format(finance.profit - payroll.total));
  text("revenueDelta", `${finance.completedCount} dịch vụ hoàn thành`);
  text("todayBookings", state.appointments.filter((item) => item.date === today && item.status !== "Hủy").length);
  text("todayDone", `${state.appointments.filter((item) => item.date === today && item.status === "Hoàn thành").length} hoàn thành`);
  text("pendingPayments", currency.format(calculateReceivable()));
  text("activeCards", state.treatments.filter((card) => remainingSessions(card) > 0).length);
  text("leadCount", state.campaigns.reduce((sum, item) => sum + item.leads, 0));
  text("marketingCost", `${currency.format(state.campaigns.reduce((sum, item) => sum + item.budget, 0))} ngân sách`);
  renderKiotOverview(finance, payroll);
  renderKiotReplicaDashboard(finance, payroll);

  document.getElementById("upcomingList").innerHTML = state.appointments
    .filter((item) => item.status !== "Hủy")
    .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`))
    .slice(0, 5)
    .map((item) => `<div class="list-row"><div><strong>${customerName(item.customerId)}</strong><span>${formatDate(item.date)} ${item.time} - ${escapeHtml(item.service)}</span></div>${statusBadge(item.status)}</div>`)
    .join("") || empty("Chưa có lịch hẹn.");

  document.getElementById("staffPerformance").innerHTML = payroll.rows
    .map((row) => `<div class="list-row"><div><strong>${escapeHtml(row.staff.name)}</strong><span>${currency.format(row.revenue)} doanh thu phục vụ</span></div><span>${currency.format(row.totalSalary)}</span></div>`)
    .join("") || empty("Chưa có nhân viên.");

  document.getElementById("inboxPreview").innerHTML = state.conversations
    .filter((item) => item.unread > 0)
    .map((item) => `<div class="list-row"><div><strong>${escapeHtml(item.customerName)}</strong><span>${escapeHtml(item.channel)} - ${item.unread} tin mới</span></div><span>${escapeHtml(lastMessage(item))}</span></div>`)
    .join("") || empty("Không có hội thoại mới.");

  renderProfitChart(finance, payroll.total);
}

function renderKiotOverview(finance, payroll) {
  const completed = state.appointments.filter((item) => item.status === "Hoàn thành");
  const activeAppointments = state.appointments.filter((item) => item.status !== "Hủy");
  const completedRevenue = completed.reduce((sum, item) => sum + item.price, 0);
  const bookingRate = activeAppointments.length ? Math.round((completed.length / activeAppointments.length) * 100) : 0;
  const averageTicket = completed.length ? Math.round(completedRevenue / completed.length) : 0;
  const staffOnShift = new Set(state.attendance.filter((item) => item.date === today).map((item) => item.staffId)).size;

  text("completedRevenue", currency.format(completedRevenue));
  text("bookingRate", `${bookingRate}%`);
  text("averageTicket", currency.format(averageTicket));
  text("staffOnShift", staffOnShift);

  const statuses = ["Đã đặt", "Đã đến", "Hoàn thành", "Hủy"];
  document.getElementById("bookingStatusBoard").innerHTML = statuses.map((status) => {
    const count = state.appointments.filter((item) => item.status === status).length;
    return `<div class="kv-status-tile">${statusBadge(status)}<strong>${count}</strong><span>lịch</span></div>`;
  }).join("");

  const serviceRevenue = state.appointments
    .filter((item) => item.status === "Hoàn thành")
    .reduce((acc, item) => {
      acc[item.service] = (acc[item.service] || 0) + item.price;
      return acc;
    }, {});
  const topServices = Object.entries(serviceRevenue).sort((a, b) => b[1] - a[1]).slice(0, 5);
  document.getElementById("serviceRanking").innerHTML = topServices.map(([service, revenue], index) => `
    <div class="list-row">
      <div><strong>${index + 1}. ${escapeHtml(service)}</strong><span>${currency.format(revenue)} doanh thu</span></div>
      <span>${state.appointments.filter((item) => item.service === service).length} lịch</span>
    </div>
  `).join("") || empty("Chưa có dịch vụ hoàn thành.");

  const pendingPayment = calculateReceivable();
  const lateRecords = state.attendance.map(calculateAttendanceRecord).filter((record) => record.penalty > 0).length;
  const lowCards = state.treatments.filter((card) => remainingSessions(card) <= 1).length;
  const alerts = [
    ["Thanh toán chờ", `${currency.format(pendingPayment)} cần theo dõi`, pendingPayment > 0 ? "warning" : "done"],
    ["Chấm công bất thường", `${lateRecords} bản ghi có phạt muộn/sớm`, lateRecords ? "danger" : "done"],
    ["Liệu trình sắp hết", `${lowCards} thẻ còn tối đa 1 buổi`, lowCards ? "warning" : "done"],
    ["Lợi nhuận sau lương", `${currency.format(finance.profit - payroll.total)}`, finance.profit - payroll.total >= 0 ? "done" : "danger"],
  ];
  document.getElementById("quickAlerts").innerHTML = alerts.map(([title, detail, type]) => `
    <div class="kv-alert ${type}">
      <strong>${title}</strong>
      <span>${detail}</span>
    </div>
  `).join("");
}

function renderKiotReplicaDashboard(finance, payroll) {
  const todayAppointments = state.appointments.filter((item) => item.date === today && item.status !== "Hủy");
  const doneToday = todayAppointments.filter((item) => item.status === "Hoàn thành");
  const todayCustomerIds = new Set(todayAppointments.map((item) => item.customerId));
  const newToday = state.customers.filter((customer) => customer.source === "Website" || customer.source === "Facebook").slice(0, todayCustomerIds.size).length;
  const incomeToday = state.appointments
    .filter((item) => item.date === today && item.paymentStatus === "Đã thanh toán")
    .reduce((sum, item) => sum + item.price, 0) + state.transactions
    .filter((item) => item.date === today && item.type === "income")
    .reduce((sum, item) => sum + item.amount, 0);
  const expenseToday = state.transactions
    .filter((item) => item.date === today && item.type === "expense")
    .reduce((sum, item) => sum + item.amount, 0);
  const completion = todayAppointments.length ? Math.round(doneToday.length / todayAppointments.length * 100) : 0;
  const invoiceCount = state.appointments.filter((item) => item.status === "Hoàn thành").length;
  const netRevenue = finance.revenue - finance.cost;
  const receivableCustomers = new Set(state.appointments.filter((item) => item.paymentStatus !== "Đã thanh toán" && item.status !== "Hủy").map((item) => item.customerId)).size;
  const stockAlerts = state.services.filter((service) => service.price > 700000).length + state.treatments.filter((card) => remainingSessions(card) <= 1).length;

  text("kvTodayBookings", todayAppointments.length);
  text("kvBookingCompletion", `${completion}%`);
  text("kvDoneBookings", doneToday.length);
  text("kvTodayCustomers", todayCustomerIds.size);
  text("kvNewCustomers", `${newToday} lượt`);
  text("kvReturnCustomers", `${Math.max(0, todayCustomerIds.size - newToday)} lượt`);
  text("kvWalkinCustomers", `${Math.max(0, state.customers.length - todayCustomerIds.size)} lượt`);
  text("kvCashToday", currency.format(incomeToday - expenseToday));
  text("kvTotalIncome", currency.format(incomeToday));
  text("kvTotalExpense", currency.format(-expenseToday));
  text("kvCustomerTotalChip", `${state.customers.length + state.onlineBookings.length} lượt khách`);
  text("kvNetRevenueChip", currency.format(netRevenue));
  text("kvInvoiceChip", `${invoiceCount} hóa đơn`);
  text("kvReturnChip", `0 trả hàng`);
  text("kvDebtCustomers", `${receivableCustomers} khách hàng`);
  text("kvStockAlerts", `${stockAlerts} hàng hóa vượt`);

  document.getElementById("kvCustomerPie").style.background = `conic-gradient(#1d73e8 0 ${Math.max(8, todayCustomerIds.size * 28)}%, #8ec5ff 0 74%, #d8ebff 0 100%)`;
  renderLineChart("customerHourChart", [2, 2, 2, 1, 1, 1, 1, 1, 1, 2, 3, 3, 2], ["08:00", "10:00", "12:00", "14:00", "16:00", "18:00", "20:00", "22:00"]);
  renderColumnChart("revenueHourChart", [5.8, 14.1, 6.8, 5.9, 4.6, 0.3, 4.4, 8.6, 4.3, 1.4, 12.4, 15.5, 10.9, 9.4, 20.5]);

  const staffRows = payroll.rows
    .slice()
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 4);
  document.getElementById("kvTopStaffList").innerHTML = staffRows.map((row, index) => `
    <div class="kv-staff-row">
      <span class="rank">${index + 1}</span>
      <div><strong>${escapeHtml(row.staff.name)}</strong><small>${escapeHtml(row.staff.role)}</small></div>
      <b>${currency.format(row.revenue)}</b>
    </div>
  `).join("") || empty("Chưa có dữ liệu nhân viên.");

  const productRows = buildTopProducts();
  document.getElementById("kvTopProducts").innerHTML = productRows.map((item, index) => `
    <div class="kv-product-row">
      <span>${index + 1}.</span>
      <code>${escapeHtml(item.code)}</code>
      <strong>${escapeHtml(item.name)}</strong>
      <b>${currency.format(item.revenue)}</b>
    </div>
  `).join("");

  const upcoming = state.appointments
    .filter((item) => item.status !== "Hủy")
    .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`))
    .slice(0, 3);
  document.getElementById("kvUpcomingWidget").innerHTML = upcoming.length
    ? upcoming.map((item) => `<div><strong>${customerName(item.customerId)}</strong><span>${formatDate(item.date)} ${item.time}</span><small>${escapeHtml(item.service)}</small></div>`).join("")
    : `<div class="empty-calendar">📅<strong>Chưa có lịch hẹn</strong><button class="text-button" data-switch="appointments">+ Thêm lịch hẹn</button></div>`;

  document.getElementById("kvRecentActivities").innerHTML = buildRecentActivities().map((item) => `
    <div class="kv-activity-row">
      <span>▦</span>
      <div><strong>${escapeHtml(item.text)}</strong><small>${escapeHtml(item.time)}</small></div>
    </div>
  `).join("");
}

function renderInventory() {
  const rows = buildTopProducts();
  document.getElementById("inventoryList").innerHTML = rows.map((item, index) => `
    <div class="kv-product-row">
      <span>${index + 1}.</span>
      <code>${escapeHtml(item.code)}</code>
      <strong>${escapeHtml(item.name)}</strong>
      <b>${currency.format(item.revenue)}</b>
    </div>
  `).join("");
}

function renderOrders() {
  const rows = [
    ...state.invoices.map((item, index) => ({
      code: `HD${String(index + 1).padStart(6, "0")}`,
      customer: customerName(item.customerId),
      service: item.service,
      time: item.time,
      amount: item.amount,
      status: "Hoàn thành",
      payment: "Đã thanh toán",
    })),
    ...state.appointments.map((item, index) => ({
      code: `LH${String(index + 1).padStart(6, "0")}`,
      customer: customerName(item.customerId),
      service: item.service,
      time: `${formatDate(item.date)} ${item.time}`,
      amount: item.price,
      status: item.status,
      payment: item.paymentStatus,
    })),
  ];
  document.getElementById("orderTable").innerHTML = rows.map((item) => `
    <tr><td>${item.code}</td><td>${item.customer}</td><td>${escapeHtml(item.service)}</td><td>${escapeHtml(item.time)}</td><td>${currency.format(item.amount)}</td><td>${statusBadge(item.status)}</td><td>${statusBadge(item.payment)}</td></tr>
  `).join("") || `<tr><td colspan="7">${empty("Chưa có đơn hàng.")}</td></tr>`;
}

function renderCashier() {
  text("cashierSummary", `${state.invoices.length} hóa đơn`);
  document.getElementById("cashierInvoices").innerHTML = state.invoices.slice(0, 8).map((item) => `
    <div class="list-row"><div><strong>${customerName(item.customerId)}</strong><span>${escapeHtml(item.service)} - ${escapeHtml(item.method)}<br>${escapeHtml(item.time)}</span></div><b>${currency.format(item.amount)}</b></div>
  `).join("") || empty("Chưa có hóa đơn.");
}

function buildTopProducts() {
  const serviceRevenue = state.appointments
    .filter((item) => item.status === "Hoàn thành")
    .reduce((acc, item) => {
      acc[item.service] = (acc[item.service] || 0) + item.price;
      return acc;
    }, {});
  const rows = Object.entries(serviceRevenue)
    .map(([name, revenue], index) => ({ code: `SP${String(index + 1).padStart(6, "0")}`, name, revenue }))
    .sort((a, b) => b.revenue - a.revenue);
  const fallback = [
    { code: "SP000014", name: "Chăm sóc da chuyên sâu", revenue: 14949106 },
    { code: "SP000006", name: "Vi kim tảo biển cấp Vit C", revenue: 8795854 },
    { code: "SP000004", name: "Cấp ẩm trị thâm chuyên sâu The Ordinary", revenue: 6997839 },
    { code: "SP000012", name: "Massage body đá nóng", revenue: 5943000 },
    { code: "SP000017", name: "Điều trị mụn chuyên sâu", revenue: 3400000 },
  ];
  return [...rows, ...fallback].slice(0, 5);
}

function buildRecentActivities() {
  const purchaseActivities = state.transactions
    .filter((item) => item.type === "expense")
    .slice(0, 6)
    .map((item) => ({
      text: `MINH vừa nhập hàng với giá trị ${currency.format(item.amount)}`,
      time: `20:58 ${formatDate(item.date)}`,
    }));
  const bookingActivities = state.onlineBookings.slice(0, 4).map((item) => ({
    text: `${item.name} vừa đặt lịch ${item.service}`,
    time: `${item.time} ${formatDate(item.date)}`,
  }));
  return [...purchaseActivities, ...bookingActivities].slice(0, 10);
}

function renderLineChart(id, values, labels) {
  const max = Math.max(...values, 1);
  const width = 700;
  const height = 330;
  const left = 38;
  const right = 20;
  const bottom = 34;
  const top = 24;
  const step = (width - left - right) / (values.length - 1);
  const points = values.map((value, index) => {
    const x = left + index * step;
    const y = top + (height - top - bottom) * (1 - value / max);
    return `${x},${y}`;
  }).join(" ");
  document.getElementById(id).innerHTML = `
    <svg viewBox="0 0 ${width} ${height}" preserveAspectRatio="none">
      ${[0, 1, 2, 3].map((tick) => {
        const y = top + tick * ((height - top - bottom) / 3);
        return `<line x1="${left}" y1="${y}" x2="${width - right}" y2="${y}" class="grid"/><text x="10" y="${y + 4}">${3 - tick}</text>`;
      }).join("")}
      <polyline points="${points}" class="line"/>
      ${values.map((value, index) => {
        const [x, y] = points.split(" ")[index].split(",");
        return `<circle cx="${x}" cy="${y}" r="2.5" class="dot"/>`;
      }).join("")}
      ${labels.map((label, index) => `<text x="${left + index * ((width - left - right) / (labels.length - 1)) - 16}" y="${height - 8}" class="axis">${label}</text>`).join("")}
    </svg>`;
}

function renderColumnChart(id, values) {
  const max = Math.max(...values, 1);
  const labels = ["08:00", "10:00", "12:00", "14:00", "16:00", "18:00", "20:00", "22:00"];
  document.getElementById(id).innerHTML = `
    <div class="kv-y-axis"><span>25tr</span><span>20tr</span><span>15tr</span><span>10tr</span><span>5tr</span><span>0</span></div>
    <div class="kv-bars">${values.map((value) => `<span style="height:${Math.max(4, value / max * 100)}%"></span>`).join("")}</div>
    <div class="kv-x-axis">${labels.map((label) => `<span>${label}</span>`).join("")}</div>`;
}

function renderTasks() {
  const statuses = ["Chưa làm", "Đang làm", "Hoàn thành"];
  text("taskSummary", `${state.tasks.length} việc`);
  document.getElementById("taskBoard").innerHTML = statuses.map((status) => {
    const cards = state.tasks.filter((task) => task.status === status).map((task) => `
      <article class="task-card">
        <strong>${escapeHtml(task.title)}</strong>
        <span>${staffName(task.staffId)} - hạn ${formatDate(task.dueDate)}</span>
        <p>${escapeHtml(task.note || "")}</p>
        <div class="card-actions">
          ${statusBadge(task.priority)}
          <button class="small-button" onclick="cycleTask('${task.id}')">Chuyển bước</button>
          <button class="small-button danger" onclick="removeItem('tasks','${task.id}')">Xóa</button>
        </div>
      </article>`).join("") || empty("Không có việc.");
    return `<section><h3>${status}</h3>${cards}</section>`;
  }).join("");
}

function renderCalendar() {
  const mode = document.querySelector("#calendarMode button.active")?.dataset.mode || "day";
  const days = mode === "day" ? [today] : Array.from({ length: mode === "week" ? 7 : 30 }, (_, index) => addDays(today, index));
  document.getElementById("calendarGrid").innerHTML = days.map((date) => {
    const items = state.appointments.filter((item) => item.date === date);
    return `<div class="calendar-day"><strong>${formatDate(date)}</strong>${items.map((item) => `<span>${item.time} ${customerName(item.customerId)}<br>${escapeHtml(item.service)}</span>`).join("") || "<small>Trống lịch</small>"}</div>`;
  }).join("");

  const reminders = state.appointments
    .filter((item) => item.status === "Đã đặt")
    .slice(0, 6)
    .map((item) => `<div class="list-row"><div><strong>${customerName(item.customerId)}</strong><span>${formatDate(item.date)} ${item.time} - ${escapeHtml(item.service)}</span></div><button class="small-button" onclick="sendReminder('${item.id}')">Nhắc hẹn</button></div>`)
    .join("");
  document.getElementById("reminderList").innerHTML = reminders || empty("Không có lịch cần nhắc.");
}

function renderAppointments() {
  const filter = value("appointmentFilter");
  const query = searchQuery();
  const rows = state.appointments
    .filter((item) => filter === "all" || item.status === filter)
    .filter((item) => matchesQuery([customerName(item.customerId), staffName(item.staffId), item.service, item.status, item.paymentStatus], query))
    .sort((a, b) => `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`));
  document.getElementById("appointmentTable").innerHTML = rows.map((item) => `
    <tr>
      <td>${formatDate(item.date)}<br><span>${item.time}</span></td>
      <td>${customerName(item.customerId)}</td>
      <td>${escapeHtml(item.service)}</td>
      <td>${staffName(item.staffId)}</td>
      <td>${currency.format(item.price)}</td>
      <td>${currency.format(item.price - (item.cost || 0))}</td>
      <td>${statusBadge(item.status)}</td>
      <td>${statusBadge(item.paymentStatus)}</td>
      <td class="row-actions"><button class="small-button" onclick="cycleAppointment('${item.id}')">Đổi TT</button><button class="small-button" onclick="requestPayment('${item.id}')">QR</button><button class="small-button" onclick="markPaid('${item.id}')">Đã thu</button><button class="small-button danger" onclick="removeItem('appointments','${item.id}')">Xóa</button></td>
    </tr>`).join("") || `<tr><td colspan="9">${empty("Không có lịch phù hợp.")}</td></tr>`;
}

function renderCustomers() {
  const rows = state.customers.filter((customer) => matchesQuery([customer.name, customer.phone, customer.source, customer.note], searchQuery()));
  document.getElementById("customerCards").innerHTML = rows.map((customer) => {
    const visits = state.appointments.filter((item) => item.customerId === customer.id && item.status === "Hoàn thành");
    const spent = visits.reduce((sum, item) => sum + item.price, 0) + state.treatments.filter((item) => item.customerId === customer.id).reduce((sum, item) => sum + item.price, 0);
    return `<article class="person-card"><div><strong>${escapeHtml(customer.name)}</strong><span>${escapeHtml(customer.phone)} - ${escapeHtml(customer.source)}</span></div><span>${visits.length} dịch vụ - ${currency.format(spent)}</span><p>${escapeHtml(customer.note || "Chưa có ghi chú.")}</p><button class="small-button danger" onclick="removeItem('customers','${customer.id}')">Xóa</button></article>`;
  }).join("") || empty("Chưa có khách hàng.");
}

function renderTreatments() {
  text("treatmentSummary", `${state.treatments.length} thẻ`);
  document.getElementById("treatmentCards").innerHTML = state.treatments.map((card) => {
    const remain = remainingSessions(card);
    const percent = Math.min(100, Math.round((card.used / card.sessions) * 100));
    return `<article class="campaign-card"><div><strong>${escapeHtml(card.name)}</strong><span>${customerName(card.customerId)} - hết hạn ${formatDate(card.expiry)}</span></div><div class="progress"><span style="width:${percent}%"></span></div><span>Còn ${remain}/${card.sessions} buổi - ${currency.format(card.price)}</span><div class="card-actions"><button class="small-button" onclick="useTreatment('${card.id}')">Trừ 1 buổi</button><button class="small-button danger" onclick="removeItem('treatments','${card.id}')">Xóa</button></div></article>`;
  }).join("") || empty("Chưa có thẻ liệu trình.");
}

function renderStaff() {
  document.getElementById("staffTable").innerHTML = state.staff.map((staff) => `
    <tr><td>${escapeHtml(staff.name)}</td><td>${escapeHtml(staff.role)}</td><td>${roleNames[staff.permissionRole] || staff.permissionRole}</td><td>${currency.format(staff.baseSalary)}</td><td>${staff.commission}%</td><td>${staff.workdays}/26</td><td><button class="small-button danger" onclick="removeItem('staff','${staff.id}')">Xóa</button></td></tr>
  `).join("") || `<tr><td colspan="7">${empty("Chưa có nhân viên.")}</td></tr>`;
}

function renderAttendance() {
  text("attendanceSummary", `${state.attendance.length} bản ghi`);
  document.getElementById("attendanceTable").innerHTML = state.attendance
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((record) => {
      const calc = calculateAttendanceRecord(record);
      return `<tr><td>${formatDate(record.date)}</td><td>${staffName(record.staffId)}</td><td>${record.checkIn}</td><td>${record.checkOut}</td><td>${calc.workLabel}</td><td>${calc.lateEarlyLabel}</td><td>${calc.overtimeLabel}</td><td>${currency.format(calc.penalty)}</td><td>${escapeHtml(record.method)}</td><td><button class="small-button danger" onclick="removeItem('attendance','${record.id}')">Xóa</button></td></tr>`;
    }).join("") || `<tr><td colspan="10">${empty("Chưa có chấm công.")}</td></tr>`;
}

function renderPayroll() {
  const payroll = calculatePayroll();
  text("payrollTotal", `Tổng: ${currency.format(payroll.total)}`);
  document.getElementById("payrollTable").innerHTML = payroll.rows.map((row) => `
    <tr><td>${escapeHtml(row.staff.name)}<br><span>${escapeHtml(row.staff.role)}</span></td><td>${currency.format(row.revenue)}</td><td>${currency.format(row.staff.baseSalary)}</td><td>${currency.format(row.workdaySalary)}</td><td>${currency.format(row.commissionValue)}</td><td>${currency.format(row.adjustment)}</td><td><strong>${currency.format(row.totalSalary)}</strong></td></tr>
  `).join("") || `<tr><td colspan="7">${empty("Chưa có dữ liệu lương.")}</td></tr>`;
}

function renderFinance() {
  const finance = calculateFinance();
  text("profitSummary", `Lợi nhuận: ${currency.format(finance.profit)}`);
  text("financeRevenue", currency.format(finance.revenue));
  text("financeCost", currency.format(finance.cost));
  text("financeExpense", currency.format(finance.expense));
  text("financeProfit", currency.format(finance.profit));
  document.getElementById("transactionTable").innerHTML = state.transactions
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((item) => `<tr><td>${formatDate(item.date)}</td><td>${item.type === "income" ? "Thu" : "Chi"}</td><td>${escapeHtml(item.category)}</td><td>${currency.format(item.amount)}</td><td>${escapeHtml(item.note || "")}</td><td><button class="small-button danger" onclick="removeItem('transactions','${item.id}')">Xóa</button></td></tr>`)
    .join("") || `<tr><td colspan="6">${empty("Chưa có thu/chi.")}</td></tr>`;
}

function renderAccounting() {
  const finance = calculateFinance();
  const receivable = calculateReceivable();
  const payroll = calculatePayroll();
  const cashIn = finance.revenue + state.transactions.filter((item) => item.type === "income").reduce((sum, item) => sum + item.amount, 0);
  const cashOut = finance.cost + finance.expense + payroll.total;
  text("cashIn", currency.format(cashIn));
  text("cashOut", currency.format(cashOut));
  text("receivable", currency.format(receivable));
  text("cashBalance", currency.format(cashIn - cashOut));
  const ledger = [
    ...state.appointments.filter((item) => item.status === "Hoàn thành").map((item) => ({ date: item.date, name: `Dịch vụ ${item.service}`, income: item.price, expense: item.cost || 0, status: item.paymentStatus })),
    ...state.transactions.map((item) => ({ date: item.date, name: item.category, income: item.type === "income" ? item.amount : 0, expense: item.type === "expense" ? item.amount : 0, status: "Đã ghi sổ" })),
    ...payroll.rows.map((row) => ({ date: today, name: `Lương ${row.staff.name}`, income: 0, expense: row.totalSalary, status: "Dự kiến" })),
  ].sort((a, b) => b.date.localeCompare(a.date));
  document.getElementById("ledgerTable").innerHTML = ledger.map((item) => `<tr><td>${formatDate(item.date)}</td><td>${escapeHtml(item.name)}</td><td>${item.income ? currency.format(item.income) : ""}</td><td>${item.expense ? currency.format(item.expense) : ""}</td><td>${statusBadge(item.status)}</td></tr>`).join("");
}

function renderMarketing() {
  const totalBudget = state.campaigns.reduce((sum, campaign) => sum + campaign.budget, 0);
  const totalLeads = state.campaigns.reduce((sum, campaign) => sum + campaign.leads, 0);
  text("marketingSummary", `${state.campaigns.length} chiến dịch - ${totalLeads} lead`);
  document.getElementById("campaignCards").innerHTML = state.campaigns.map((campaign) => {
    const cpl = campaign.leads ? campaign.budget / campaign.leads : 0;
    return `<article class="campaign-card"><div><strong>${escapeHtml(campaign.name)}</strong><span>${escapeHtml(campaign.channel)} - ${statusBadge(campaign.status)}</span></div><span>Ngân sách: ${currency.format(campaign.budget)}</span><span>Lead: ${campaign.leads} - CPL: ${currency.format(cpl)}</span><button class="small-button danger" onclick="removeItem('campaigns','${campaign.id}')">Xóa</button></article>`;
  }).join("") || empty("Chưa có chiến dịch.");
}

function renderWebstore() {
  text("onlineBookingSummary", `${state.onlineBookings.length} yêu cầu`);
  document.getElementById("serviceShowcase").innerHTML = state.services.map((service) => `
    <article class="service-card">
      <img src="${service.image}" alt="${escapeHtml(service.name)}">
      <div><strong>${escapeHtml(service.name)}</strong><span>${currency.format(service.price)} - ${service.duration} phút</span></div>
    </article>`).join("");
  document.getElementById("onlineBookingList").innerHTML = state.onlineBookings.map((booking) => `
    <div class="list-row">
      <div><strong>${escapeHtml(booking.name)}</strong><span>${escapeHtml(booking.phone)} - ${escapeHtml(booking.service)}<br>${formatDate(booking.date)} ${booking.time}</span></div>
      <div class="card-actions">
        ${statusBadge(booking.status)}
        <button class="small-button" onclick="confirmOnlineBooking('${booking.id}')">Xác nhận</button>
        <button class="small-button danger" onclick="removeItem('onlineBookings','${booking.id}')">Xóa</button>
      </div>
    </div>
  `).join("") || empty("Chưa có yêu cầu đặt hẹn online.");
}

function renderIntegrations() {
  document.getElementById("integrationLogTable").innerHTML = state.integrationLogs.map((log) => `<tr><td>${escapeHtml(log.time)}</td><td>${escapeHtml(log.channel)}</td><td>${customerName(log.customerId)}</td><td>${escapeHtml(log.content)}</td><td>${statusBadge(log.status)}</td></tr>`).join("") || `<tr><td colspan="5">${empty("Chưa có nhật ký.")}</td></tr>`;
}

function renderInbox() {
  document.getElementById("conversationList").innerHTML = state.conversations.map((item) => `<button class="conversation ${item.id === activeConversationId ? "active" : ""}" onclick="openConversation('${item.id}')"><strong>${escapeHtml(item.customerName)}</strong><span>${escapeHtml(item.channel)} - ${item.unread} mới</span><small>${escapeHtml(lastMessage(item))}</small></button>`).join("");
  const active = findById(state.conversations, activeConversationId);
  text("chatTitle", active ? active.customerName : "Chọn hội thoại");
  text("chatChannel", active ? active.channel : "Inbox");
  document.getElementById("chatMessages").innerHTML = active ? active.messages.map((message) => `<div class="bubble ${message.from === "staff" ? "mine" : ""}">${escapeHtml(message.text)}</div>`).join("") : empty("Chưa chọn hội thoại.");
}

function renderPermissions() {
  const roles = Object.keys(roleNames);
  const matrix = Object.entries(modules).map(([key, name]) => {
    const cells = roles.map((role) => `<span class="${rolePermissions[role].includes(key) ? "allowed" : "blocked"}">${rolePermissions[role].includes(key) ? "Có" : "Không"}</span>`).join("");
    return `<div class="permission-row"><strong>${name}</strong>${cells}</div>`;
  }).join("");
  document.getElementById("permissionMatrix").innerHTML = `<div class="permission-row header"><strong>Module</strong>${roles.map((role) => `<strong>${roleNames[role]}</strong>`).join("")}</div>${matrix}`;
}

function renderCustomerApp() {
  const customer = state.customers[0];
  const cards = state.treatments.filter((item) => item.customerId === customer?.id);
  const history = state.appointments.filter((item) => item.customerId === customer?.id);
  document.getElementById("customerAppPreview").innerHTML = `
    <div class="app-card"><strong>${escapeHtml(customer?.name || "Khách hàng")}</strong><span>Hạng Silver - 320 điểm</span></div>
    <div class="app-card"><strong>Liệu trình</strong><span>${cards.length ? cards.map((card) => `${card.name}: còn ${remainingSessions(card)} buổi`).join("<br>") : "Chưa có liệu trình"}</span></div>
    <div class="app-card"><strong>Lịch hẹn</strong><span>${history.length ? history.map((item) => `${formatDate(item.date)} ${item.time} - ${item.service}`).join("<br>") : "Chưa có lịch"}</span></div>
    <div class="app-card"><strong>Thông báo</strong><span>Nhắc hẹn, khuyến mãi, xác nhận thanh toán.</span></div>`;
}

function renderApiSecurity() {
  const endpoints = [
    ["GET", "/api/customers", "Thông tin khách hàng"],
    ["GET", "/api/services", "Bảng giá dịch vụ"],
    ["GET", "/api/products", "Sản phẩm, tồn kho"],
    ["POST", "/api/bookings", "Tạo đặt hẹn online"],
    ["POST", "/api/payments/webhook", "Xác nhận thanh toán"],
    ["GET", "/api/payroll/monthly", "Bảng lương hàng tháng"],
  ];
  document.getElementById("apiEndpointList").innerHTML = endpoints.map(([method, path, desc]) => `<div class="list-row"><div><strong>${method} ${path}</strong><span>${desc}</span></div><span>Token</span></div>`).join("");
  document.getElementById("securityList").innerHTML = [
    ["Phân quyền theo vai trò", "Ẩn module và giới hạn thao tác theo nhóm nhân viên."],
    ["Nhật ký thao tác", "Ghi log giao dịch, ZNS, thanh toán, sửa bảng lương."],
    ["API token riêng", "Không lưu secret ở trình duyệt khi triển khai thật."],
    ["Sao lưu dữ liệu", "Tự động backup database theo ngày."],
    ["Webhook ký số", "Xác thực callback thanh toán và nền tảng chat."],
  ].map(([title, desc]) => `<div><strong>${title}</strong><span>${desc}</span></div>`).join("");
}

function renderPrescriptions() {
  document.getElementById("prescriptionCards").innerHTML = state.prescriptions.map((item) => `
    <article class="person-card"><div><strong>${customerName(item.customerId)}</strong><span>${escapeHtml(item.session)}</span></div><span>${escapeHtml(item.items)}</span><p>${escapeHtml(item.advice || "")}</p><button class="small-button danger" onclick="removeItem('prescriptions','${item.id}')">Xóa</button></article>
  `).join("") || empty("Chưa có đơn thuốc.");
}

function renderAnalytics() {
  const finance = calculateFinance();
  const payroll = calculatePayroll();
  const forecast = Math.round(finance.revenue * 1.12);
  const serviceCount = countBy(state.appointments.filter((item) => item.status === "Hoàn thành"), "service");
  const topService = Object.entries(serviceCount).sort((a, b) => b[1] - a[1])[0]?.[0] || "-";
  const topStaffRow = payroll.rows.sort((a, b) => b.revenue - a.revenue)[0];
  text("forecastRevenue", currency.format(forecast));
  text("churnRisk", state.customers.filter((item) => item.note.toLowerCase().includes("nhắc")).length);
  text("topService", topService);
  text("topStaff", topStaffRow?.staff.name || "-");
  document.getElementById("recommendationList").innerHTML = [
    ["Thu hút khách mới", "Đẩy ngân sách cho kênh có CPL thấp, ưu tiên Zalo remarketing khách đã từng mua liệu trình."],
    ["Giữ chân khách cũ", "Tự động gửi nhắc lịch cho khách còn liệu trình và khách ghi chú cần chăm sóc lại."],
    ["Tối ưu doanh thu", `Dịch vụ ${topService} đang có tín hiệu tốt, nên tạo combo kèm sản phẩm chăm sóc tại nhà.`],
    ["Kiểm soát lợi nhuận", "Theo dõi giá vốn từng dịch vụ trước khi tăng ngân sách marketing."],
  ].map(([title, desc]) => `<div><strong>${title}</strong><span>${desc}</span></div>`).join("");
  document.getElementById("inventoryAdvice").innerHTML = [
    "Ưu tiên nhập serum phục hồi vì đơn thuốc và dịch vụ trị mụn đang tăng.",
    "Kiểm tra tồn kho mỹ phẩm trước chiến dịch cuối tháng.",
    "Thiết lập cảnh báo dưới định mức cho vật tư tiêu hao.",
  ].map((item) => `<div class="list-row"><span>${item}</span></div>`).join("");
  document.getElementById("operationAdvice").innerHTML = [
    `Lương dự kiến tháng này: ${currency.format(payroll.total)}.`,
    "Nhân viên đi muộn nhiều cần nhắc nhở hoặc tự động phạt trong bảng lương.",
    `Lợi nhuận sau chi phí hiện tại: ${currency.format(finance.profit - payroll.total)}.`,
  ].map((item) => `<div class="list-row"><span>${item}</span></div>`).join("");
}

function applyPermissions() {
  const role = value("currentRole") || "owner";
  const allowed = rolePermissions[role] || rolePermissions.owner;
  document.querySelectorAll(".nav-item").forEach((button) => button.hidden = !allowed.includes(button.dataset.module));
  const active = document.querySelector(".nav-item.active");
  if (active?.hidden) {
    const first = document.querySelector(".nav-item:not([hidden])");
    if (first) switchView(first.dataset.view);
  }
}

function switchView(viewName) {
  document.querySelectorAll(".nav-item").forEach((button) => button.classList.toggle("active", button.dataset.view === viewName));
  document.querySelectorAll(".view").forEach((view) => view.classList.toggle("active", view.id === viewName));
  text("pageTitle", modules[viewName] === "Tổng quan" ? "Tổng quan Spa MINHIE" : modules[viewName]);
}

function calculatePayroll() {
  const rows = state.staff.map((staff) => {
    const completed = state.appointments.filter((item) => item.staffId === staff.id && item.status === "Hoàn thành");
    const revenue = completed.reduce((sum, item) => sum + item.price, 0);
    const attendanceRows = state.attendance.filter((item) => item.staffId === staff.id);
    const attendance = attendanceRows.map(calculateAttendanceRecord);
    const attendanceWorkdays = attendance.reduce((sum, item) => sum + item.workday, 0);
    const effectiveWorkdays = attendanceRows.length ? attendanceWorkdays : staff.workdays;
    const attendanceAdjustment = attendance.reduce((sum, item) => sum + item.overtimePay - item.penalty, 0);
    const workdaySalary = Math.round((staff.baseSalary / 26) * Math.min(effectiveWorkdays, 26));
    const commissionValue = Math.round(revenue * (staff.commission / 100));
    const adjustment = (staff.adjustment || 0) + attendanceAdjustment;
    return { staff, revenue, workdaySalary, commissionValue, adjustment, totalSalary: workdaySalary + commissionValue + adjustment };
  });
  return { rows, total: rows.reduce((sum, row) => sum + row.totalSalary, 0) };
}

function calculateAttendanceRecord(record) {
  const start = timeToMinutes(record.checkIn);
  const end = timeToMinutes(record.checkOut);
  const standardStart = 8 * 60;
  const standardEnd = 17 * 60 + 30;
  const late = Math.max(0, start - standardStart);
  const early = Math.max(0, standardEnd - end);
  const overtime = Math.max(0, end - standardEnd);
  const hours = Math.max(0, end - start) / 60;
  const workday = record.unit === "hourly" ? round(hours / 8) : record.unit === "shift" ? 1 : Number(record.unit);
  return {
    workday,
    workLabel: record.unit === "hourly" ? `${round(hours)} giờ` : record.unit === "shift" ? "Theo ca" : `${record.unit} công`,
    lateEarlyLabel: `${late}p muộn / ${early}p sớm`,
    overtimeLabel: `${overtime}p`,
    penalty: (late + early) * 2000,
    overtimePay: overtime * 2500,
  };
}

function calculateFinance() {
  const completed = state.appointments.filter((item) => item.status === "Hoàn thành");
  const serviceRevenue = completed.reduce((sum, item) => sum + item.price, 0);
  const serviceCost = completed.reduce((sum, item) => sum + (item.cost || 0), 0);
  const treatmentRevenue = state.treatments.reduce((sum, item) => sum + item.price, 0);
  const transactionIncome = state.transactions.filter((item) => item.type === "income").reduce((sum, item) => sum + item.amount, 0);
  const expense = state.transactions.filter((item) => item.type === "expense").reduce((sum, item) => sum + item.amount, 0) + state.campaigns.reduce((sum, item) => sum + item.budget, 0);
  const revenue = serviceRevenue + treatmentRevenue + transactionIncome;
  const cost = serviceCost;
  return { revenue, cost, expense, profit: revenue - cost - expense, completedCount: completed.length };
}

function calculateReceivable() {
  return state.appointments.filter((item) => item.status !== "Hủy" && item.paymentStatus !== "Đã thanh toán").reduce((sum, item) => sum + item.price, 0);
}

function renderProfitChart(finance, payrollTotal) {
  const values = [
    { label: "T1", revenue: finance.revenue * 0.62, expense: finance.expense * 0.55 },
    { label: "T2", revenue: finance.revenue * 0.72, expense: finance.expense * 0.66 },
    { label: "T3", revenue: finance.revenue * 0.8, expense: finance.expense * 0.74 },
    { label: "T4", revenue: finance.revenue * 0.92, expense: finance.expense * 0.86 },
    { label: "T5", revenue: finance.revenue, expense: finance.expense + payrollTotal },
    { label: "Hiện tại", revenue: finance.revenue, expense: finance.expense + payrollTotal },
  ];
  const max = Math.max(...values.flatMap((item) => [item.revenue, item.expense, item.revenue - item.expense]), 1);
  document.getElementById("profitChart").innerHTML = values.map((item) => {
    const profit = item.revenue - item.expense;
    return `<div class="bar-group"><div class="bars"><span class="bar rev" style="height:${Math.max(8, item.revenue / max * 160)}px"></span><span class="bar exp" style="height:${Math.max(8, item.expense / max * 160)}px"></span><span class="bar net" style="height:${Math.max(8, Math.abs(profit) / max * 160)}px"></span></div><strong>${item.label}</strong></div>`;
  }).join("");
}

function cycleAppointment(id) {
  const order = ["Đã đặt", "Đã đến", "Hoàn thành", "Hủy"];
  const appointment = findById(state.appointments, id);
  appointment.status = order[(order.indexOf(appointment.status) + 1) % order.length];
  saveState();
  renderAll();
}

function cycleTask(id) {
  const order = ["Chưa làm", "Đang làm", "Hoàn thành"];
  const task = findById(state.tasks, id);
  if (!task) return;
  task.status = order[(order.indexOf(task.status) + 1) % order.length];
  saveState();
  renderAll();
}

function sendReminder(id) {
  const appointment = findById(state.appointments, id);
  if (!appointment) return;
  state.integrationLogs.unshift({
    id: uid(),
    time: new Date().toLocaleString("vi-VN"),
    channel: "Zalo ZNS",
    customerId: appointment.customerId,
    content: `Tự động nhắc lịch ${formatDate(appointment.date)} ${appointment.time} - ${appointment.service}`,
    status: "Đã xếp hàng",
  });
  saveState();
  renderAll();
}

function requestPayment(id) {
  const appointment = findById(state.appointments, id);
  if (!appointment) return;
  appointment.paymentStatus = "Đã gửi yêu cầu";
  const customer = findById(state.customers, appointment.customerId);
  state.integrationLogs.unshift({ id: uid(), time: new Date().toLocaleString("vi-VN"), channel: "QR động", customerId: customer?.id, content: `Yêu cầu thanh toán ${appointment.service} - ${currency.format(appointment.price)}`, status: "Đã tạo yêu cầu" });
  saveState();
  switchView("integrations");
  renderAll();
}

function markPaid(id) {
  const appointment = findById(state.appointments, id);
  if (!appointment) return;
  appointment.paymentStatus = "Đã thanh toán";
  if (appointment.status === "Đã đặt" || appointment.status === "Đã đến") {
    appointment.status = "Hoàn thành";
  }
  state.integrationLogs.unshift({
    id: uid(),
    time: new Date().toLocaleString("vi-VN"),
    channel: "Thanh toán",
    customerId: appointment.customerId,
    content: `Đã xác nhận thanh toán ${appointment.service} - ${currency.format(appointment.price)}`,
    status: "Đã thanh toán",
  });
  saveState();
  renderAll();
}

function confirmOnlineBooking(id) {
  const booking = findById(state.onlineBookings, id);
  if (!booking) return;
  let customer = state.customers.find((item) => item.phone === booking.phone);
  if (!customer) {
    customer = { id: uid(), name: booking.name, phone: booking.phone, source: "Website", note: "Khách đặt hẹn online." };
    state.customers.push(customer);
  }
  const service = state.services.find((item) => item.name === booking.service);
  state.appointments.push({
    id: uid(),
    customerId: customer.id,
    staffId: state.staff[0]?.id || "",
    service: booking.service,
    date: booking.date,
    time: booking.time,
    price: service?.price || 0,
    cost: service?.cost || 0,
    status: "Đã đặt",
    paymentStatus: "Chưa thanh toán",
  });
  booking.status = "Đã xác nhận";
  state.integrationLogs.unshift({
    id: uid(),
    time: new Date().toLocaleString("vi-VN"),
    channel: "Website",
    customerId: customer.id,
    content: `Xác nhận đặt hẹn online ${booking.service} - ${formatDate(booking.date)} ${booking.time}`,
    status: "Đã xác nhận",
  });
  saveState();
  renderAll();
}

function useTreatment(id) {
  const card = findById(state.treatments, id);
  if (card && card.used < card.sessions) card.used += 1;
  saveState();
  renderAll();
}

function openConversation(id) {
  activeConversationId = id;
  const conversation = findById(state.conversations, id);
  if (conversation) conversation.unread = 0;
  saveState();
  renderInbox();
  renderDashboard();
}

function removeItem(collection, id) {
  state[collection] = state[collection].filter((item) => item.id !== id);
  saveState();
  renderAll();
}

function migrateState(saved) {
  const defaults = createDemoData();
  const merged = { ...defaults, ...saved };
  Object.keys(defaults).forEach((key) => {
    if (Array.isArray(defaults[key]) && !Array.isArray(merged[key])) {
      merged[key] = defaults[key];
    }
  });
  merged.staff = merged.staff.map((staff) => ({
    adjustment: 0,
    permissionRole: "technician",
    ...staff,
  }));
  merged.appointments = merged.appointments.map((appointment) => ({
    cost: 0,
    paymentStatus: "Chưa thanh toán",
    ...appointment,
  }));
  return merged;
}

function loadState() {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved ? JSON.parse(saved) : demoData;
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function uid() {
  return crypto.randomUUID();
}

function option(valueText, label) {
  return `<option value="${escapeHtml(valueText)}">${escapeHtml(label)}</option>`;
}

function statusBadge(status) {
  const className = { "Hoàn thành": "done", "Đã thanh toán": "done", "Đã đặt": "pending", "Đã gửi yêu cầu": "pending", "Đã đến": "warning", "Lên kế hoạch": "warning", "Tạm dừng": "danger", "Hủy": "danger", "Chưa thanh toán": "danger", "Đã xếp hàng": "pending", "Đã tạo yêu cầu": "pending", "Đang chạy": "pending" }[status] || "";
  return `<span class="status ${className}">${escapeHtml(status)}</span>`;
}

function addDays(dateText, days) {
  const date = new Date(`${dateText}T00:00:00`);
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

function formatDate(dateText) {
  return new Date(`${dateText}T00:00:00`).toLocaleDateString("vi-VN");
}

function value(id) {
  return document.getElementById(id).value.trim();
}

function numberValue(id) {
  return Number(document.getElementById(id).value || 0);
}

function text(id, content) {
  document.getElementById(id).textContent = content;
}

function findById(collection, id) {
  return collection.find((item) => item.id === id);
}

function customerName(id) {
  return escapeHtml(findById(state.customers, id)?.name || "Khách đã xóa");
}

function customerNameText(id) {
  return findById(state.customers, id)?.name || "Khách đã xóa";
}

function staffName(id) {
  return escapeHtml(findById(state.staff, id)?.name || "Chưa có");
}

function remainingSessions(card) {
  return Math.max(0, card.sessions - card.used);
}

function timeToMinutes(timeText) {
  const [hours, minutes] = timeText.split(":").map(Number);
  return hours * 60 + minutes;
}

function round(value) {
  return Math.round(value * 10) / 10;
}

function countBy(items, key) {
  return items.reduce((acc, item) => {
    acc[item[key]] = (acc[item[key]] || 0) + 1;
    return acc;
  }, {});
}

function lastMessage(conversation) {
  return conversation.messages.at(-1)?.text || "";
}

function searchQuery() {
  return value("globalSearch").toLowerCase();
}

function matchesQuery(values, query) {
  if (!query) return true;
  return values.filter(Boolean).some((item) => String(item).toLowerCase().includes(query));
}

function empty(message) {
  return `<div class="empty">${message}</div>`;
}

function escapeHtml(valueText) {
  return String(valueText ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#039;");
}
