const fileInput = document.getElementById("csvFile");
const dropZone = document.getElementById("dropZone");
const tableBody = document.querySelector("#expenseTable tbody");
const totalAmountEl = document.getElementById("totalAmount");
const transactionCountEl = document.getElementById("transactionCount");
const categoryList = document.getElementById("categoryList");

// File Selection
fileInput.addEventListener("change", (e) => handleFile(e.target.files[0]));

// Drag & Drop
dropZone.addEventListener("dragover", (e) => {
    e.preventDefault();
    dropZone.classList.add("dragover");
});

dropZone.addEventListener("dragleave", () => {
    dropZone.classList.remove("dragover");
});

dropZone.addEventListener("drop", (e) => {
    e.preventDefault();
    dropZone.classList.remove("dragover");
    const file = e.dataTransfer.files[0];
    if (file && file.name.endsWith(".csv")) {
        handleFile(file);
    }
});

function handleFile(file) {
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function (e) {
        const text = e.target.result;
        processCSV(text);
    };
    reader.readAsText(file);
}

function processCSV(data) {
    tableBody.innerHTML = "";
    categoryList.innerHTML = "";

    const rows = data.split("\n").filter(row => row.trim() !== "");
    const header = rows.shift(); // Remove header row

    let total = 0;
    let count = 0;
    const categoryTotals = {};

    rows.forEach(row => {
        const columns = row.split(",");
        if (columns.length < 4) return;

        const date = columns[0].trim();
        const description = columns[1].trim();
        const category = columns[2].trim();
        const amount = parseFloat(columns[3].trim());

        if (isNaN(amount)) return;

        total += amount;
        count++;

        // Category grouping
        categoryTotals[category] = (categoryTotals[category] || 0) + amount;

        // Add row to table
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${date}</td>
            <td>${description}</td>
            <td><span>${category}</span></td>
            <td class="amount-cell">₹ ${amount.toFixed(2)}</td>
        `;
        tableBody.appendChild(tr);
    });

    // Update Stats
    totalAmountEl.textContent = total.toLocaleString('en-IN', { minimumFractionDigits: 2 });
    transactionCountEl.textContent = count;

    // Display category totals
    for (let cat in categoryTotals) {
        const li = document.createElement("li");
        li.innerHTML = `<strong>${cat}:</strong> ₹ ${categoryTotals[cat].toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
        categoryList.appendChild(li);
    }

    if (count === 0) {
        categoryList.innerHTML = '<p style="color: var(--text-secondary); opacity: 0.5;">No valid data found in CSV</p>';
    }
}
