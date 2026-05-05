const STORAGE_KEY = "financas_2026_entries";
const MONTHS = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];

const form = document.getElementById("entry-form");
const typeInput = document.getElementById("type");
const monthInput = document.getElementById("month");
const entriesList = document.getElementById("entries-list");
const template = document.getElementById("entry-template");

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
  const entradas = entries
    .filter((entry) => entry.type === "entrada")
    .reduce((sum, entry) => sum + entry.amount, 0);

  const saidas = entries
    .filter((entry) => entry.type !== "entrada")
    .reduce((sum, entry) => sum + entry.amount, 0);

  const pendentes = entries.filter(
    (entry) => entry.type === "prestacao" && !entry.installmentPaid
  ).length;

  totalEntrada.textContent = formatBRL(entradas);
  totalSaida.textContent = formatBRL(saidas);
  totalSaldo.textContent = formatBRL(entradas - saidas);
  totalPendentes.textContent = String(pendentes);
}

function monthName(month) {
  return MONTHS[month - 1] ?? `Mês ${month}`;
}

function entryMeta(entry) {
  if (entry.type === "prestacao") {
    const status = entry.installmentPaid ? "paga" : "pendente para próximo mês";
    return `${monthName(entry.month)} • Parcela ${entry.installmentNumber}/${entry.installmentTotal} • ${status}`;
  }

  return `${monthName(entry.month)} • ${entry.type}`;
}

function renderEntries() {
  entriesList.innerHTML = "";

  if (!entries.length) {
    entriesList.innerHTML = "<p>Sem lançamentos ainda.</p>";
    return;
  }

  const sortedEntries = [...entries].sort((a, b) => a.month - b.month);

  sortedEntries.forEach((entry) => {
    const node = template.content.cloneNode(true);
    node.querySelector(".entry-title").textContent = entry.description;
    node.querySelector(".entry-meta").textContent = entryMeta(entry);
    node.querySelector(".entry-amount").textContent = formatBRL(entry.amount);

    const deleteButton = node.querySelector(".delete-btn");
    deleteButton.addEventListener("click", () => {
      entries = entries.filter((item) => item.id !== entry.id);
      saveEntries();
      renderEntries();
      renderSummary();
    });

    entriesList.appendChild(node);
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
