const STORAGE_KEY = "finsmart-transactions";

const transactionForm = document.getElementById("transactionForm");
const transactionList = document.getElementById("transactionList");
const emptyState = document.getElementById("emptyState");

const balanceEl = document.getElementById("balance");
const incomeTotalEl = document.getElementById("incomeTotal");
const expenseTotalEl = document.getElementById("expenseTotal");
const incomeCardEl = document.getElementById("incomeCard");
const expenseCardEl = document.getElementById("expenseCard");
const balanceCardEl = document.getElementById("balanceCard");

let transactions = loadTransactions();

function createTransactionId() {
  if (window.crypto && typeof window.crypto.randomUUID === "function") {
    return window.crypto.randomUUID();
  }

  return `txn-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
}

function loadTransactions() {
  const savedTransactions = localStorage.getItem(STORAGE_KEY);

  if (!savedTransactions) {
    return [];
  }

  try {
    return JSON.parse(savedTransactions);
  } catch (error) {
    console.error("Could not parse saved transactions.", error);
    return [];
  }
}

function saveTransactions() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
  }).format(value);
}

function calculateTotals() {
  const income = transactions
    .filter((transaction) => transaction.type === "income")
    .reduce((sum, transaction) => sum + transaction.amount, 0);

  const expenses = transactions
    .filter((transaction) => transaction.type === "expense")
    .reduce((sum, transaction) => sum + transaction.amount, 0);

  const balance = income - expenses;

  balanceEl.textContent = formatCurrency(balance);
  incomeTotalEl.textContent = formatCurrency(income);
  expenseTotalEl.textContent = formatCurrency(expenses);
  incomeCardEl.textContent = formatCurrency(income);
  expenseCardEl.textContent = formatCurrency(expenses);
  balanceCardEl.textContent = formatCurrency(balance);
}

function createTransactionElement(transaction) {
  const item = document.createElement("article");
  item.className = "transaction-item";

  const info = document.createElement("div");
  info.className = "transaction-info";

  const title = document.createElement("h4");
  title.textContent = transaction.title;

  const meta = document.createElement("span");
  meta.className = "transaction-meta";
  meta.textContent = `${transaction.category} - ${transaction.type === "income" ? "Income" : "Expense"} - ${transaction.date}`;

  info.append(title, meta);

  const amount = document.createElement("div");
  amount.className = `transaction-amount transaction-amount--${transaction.type}`;
  amount.textContent = `${transaction.type === "income" ? "+" : "-"}${formatCurrency(transaction.amount)}`;

  item.append(info, amount);
  return item;
}

function renderTransactions() {
  transactionList.innerHTML = "";

  if (transactions.length === 0) {
    transactionList.appendChild(emptyState);
    return;
  }

  const sortedTransactions = [...transactions].sort(
    (first, second) => new Date(second.createdAt) - new Date(first.createdAt)
  );

  sortedTransactions.forEach((transaction) => {
    transactionList.appendChild(createTransactionElement(transaction));
  });
}

function addTransaction(event) {
  event.preventDefault();

  const formData = new FormData(transactionForm);
  const title = formData.get("title").trim();
  const category = formData.get("category").trim();
  const type = formData.get("type");
  const amount = Number.parseFloat(formData.get("amount"));

  if (!title || !category || Number.isNaN(amount) || amount <= 0) {
    return;
  }

  const transaction = {
    id: createTransactionId(),
    title,
    category,
    type,
    amount,
    date: new Date().toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }),
    createdAt: new Date().toISOString(),
  };

  transactions.push(transaction);
  saveTransactions();
  calculateTotals();
  renderTransactions();
  transactionForm.reset();
}

transactionForm.addEventListener("submit", addTransaction);

calculateTotals();
renderTransactions();
