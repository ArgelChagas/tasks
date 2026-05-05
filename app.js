const STORAGE_KEY = "financas_2026_entries";
const MONTHS = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];

const form = document.getElementById("entry-form");
const typeInput = document.getElementById("type");
const monthInput = document.getElementById("month");
const entriesList = document.getElementById("entries-list");

const installmentNumberWrap = document.getElementById("installment-number-wrap");
const installmentTotalWrap = document.getElementById("installment-total-wrap");
const installmentPaidWrap = document.getElementById("installment-paid-wrap");

const totalEntrada = document.getElementById("total-entrada");
const totalSaida = document.getElementById("total-saida");
const totalSaldo = document.getElementById("total-saldo");
const totalPendentes = document.getElementById("total-pendentes");

const formatBRL = (value) =>
  value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

let entries = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");

function fillMonths() {
  MONTHS.forEach((month, index) => {
    const option = document.createElement("option");
    option.value = String(index + 1);
    option.textContent = month;
    monthInput.appendChild(option);
  });
}

function toggleInstallmentsFields() {
  const isInstallment = typeInput.value === "prestacao";
  [installmentNumberWrap, installmentTotalWrap, installmentPaidWrap].forEach((el) => {
    el.classList.toggle("hidden", !isInstallment);
  });
}

function saveEntries() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

function renderSummary() {
  const entradas = entries.filter((entry) => entry.type === "entrada").reduce((sum, entry) => sum + entry.amount, 0);
  const saidas = entries.filter((entry) => entry.type !== "entrada").reduce((sum, entry) => sum + entry.amount, 0);
  const pendentes = entries.filter((entry) => entry.type === "prestacao" && !entry.installmentPaid).length;

  totalEntrada.textContent = formatBRL(entradas);
  totalSaida.textContent = formatBRL(saidas);
  totalSaldo.textContent = formatBRL(entradas - saidas);
  totalPendentes.textContent = String(pendentes);
}

function createEntryItem(entry) {
  const row = document.createElement("article");
  row.className = "entry";

  const left = document.createElement("div");
  const title = document.createElement("h3");
  title.textContent = entry.description;
  left.appendChild(title);

  const meta = document.createElement("p");
  if (entry.type === "prestacao") {
    const status = entry.installmentPaid ? "Paga" : "Pendente para próximo mês";
    meta.textContent = `Parcela ${entry.installmentNumber}/${entry.installmentTotal} • ${status}`;
  } else {
    meta.textContent = entry.type === "entrada" ? "Entrada" : "Saída";
  }
  left.appendChild(meta);

  const right = document.createElement("div");
  right.className = "entry-actions";

  const amount = document.createElement("span");
  amount.className = "entry-amount";
  amount.textContent = formatBRL(entry.amount);

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.className = "delete-btn";
  deleteButton.textContent = "Excluir";
  deleteButton.addEventListener("click", () => {
    entries = entries.filter((item) => item.id !== entry.id);
    saveEntries();
    renderEntries();
    renderSummary();
  });

  right.append(amount, deleteButton);
  row.append(left, right);
  return row;
}

function createSection(titleText, items, emptyMessage) {
  const section = document.createElement("section");
  section.className = "month-section";

  const title = document.createElement("h4");
  title.textContent = `${titleText} (${items.length})`;
  section.appendChild(title);

  const container = document.createElement("div");
  container.className = "entries";

  if (!items.length) {
    container.innerHTML = `<p>${emptyMessage}</p>`;
  } else {
    items.forEach((entry) => container.appendChild(createEntryItem(entry)));
  }

  section.appendChild(container);
  return section;
}

function renderEntries() {
  entriesList.innerHTML = "";

  if (!entries.length) {
    entriesList.innerHTML = "<p>Sem lançamentos ainda.</p>";
    return;
  }

  MONTHS.forEach((monthName, index) => {
    const month = index + 1;
    const monthEntries = entries.filter((entry) => entry.month === month);

    if (!monthEntries.length) return;

    const monthCard = document.createElement("article");
    monthCard.className = "month-card";

    const monthTitle = document.createElement("h3");
    monthTitle.className = "month-title";
    monthTitle.textContent = monthName;

    const entradas = monthEntries.filter((entry) => entry.type === "entrada");
    const saidas = monthEntries.filter((entry) => entry.type === "saida" || entry.type === "prestacao");

    monthCard.appendChild(monthTitle);
    monthCard.appendChild(createSection("Entradas", entradas, "Sem entradas neste mês."));
    monthCard.appendChild(createSection("Saídas", saidas, "Sem saídas neste mês."));

    const totalEntradasMes = entradas.reduce((sum, entry) => sum + entry.amount, 0);
    const totalSaidasMes = saidas.reduce((sum, entry) => sum + entry.amount, 0);

    const monthBalance = document.createElement("p");
    monthBalance.className = "month-balance";
    monthBalance.textContent = `Saldo do mês: ${formatBRL(totalEntradasMes - totalSaidasMes)}`;
    monthCard.appendChild(monthBalance);

    entriesList.appendChild(monthCard);
  });
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const type = typeInput.value;
  const description = document.getElementById("description").value.trim();
  const amount = Number(document.getElementById("amount").value);
  const month = Number(monthInput.value);

  if (!description || amount <= 0) return;

  const entry = {
    id: crypto.randomUUID(),
    type,
    description,
    amount,
    month,
    installmentNumber: type === "prestacao" ? Number(document.getElementById("installment-number").value) : null,
    installmentTotal: type === "prestacao" ? Number(document.getElementById("installment-total").value) : null,
    installmentPaid: type === "prestacao" ? document.getElementById("installment-paid").checked : null,
  };

  entries.push(entry);
  saveEntries();
  renderEntries();
  renderSummary();
  form.reset();
  monthInput.value = "1";
  toggleInstallmentsFields();
});

fillMonths();
monthInput.value = "1";
typeInput.addEventListener("change", toggleInstallmentsFields);
toggleInstallmentsFields();
renderEntries();
renderSummary();
