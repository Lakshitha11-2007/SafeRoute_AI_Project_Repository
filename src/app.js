const form = document.getElementById("hazardForm");
const photo = document.getElementById("photo");
const preview = document.getElementById("preview");

const searchInput = document.getElementById("searchInput");
const hazardFilter = document.getElementById("hazardFilter");
const severityFilter = document.getElementById("severityFilter");

let editingId = null;
let allReports = [];

// Photo Preview
photo.addEventListener("change", function (e) {
    preview.innerHTML = "";
    const file = e.target.files[0];

    if (file) {
        const img = document.createElement("img");
        img.src = URL.createObjectURL(file);
        img.style.maxWidth = "180px";
        img.style.borderRadius = "8px";
        img.style.marginTop = "8px";
        preview.appendChild(img);
    }
});

// Display Reports
function displayReport(report) {
    const tr = document.createElement("tr");

    const values = [
        report.location,
        report.type,
        report.severity,
        report.status
    ];

    values.forEach((value, index) => {
        const td = document.createElement("td");

        if (index === 2) {
            const span = document.createElement("span");
            span.className = "risk " + String(report.severity).toLowerCase();
            span.textContent = report.severity;
            td.appendChild(span);
        } else {
            td.textContent = value || "";
        }

        tr.appendChild(td);
    });

    const actionCell = document.createElement("td");

    // Edit Button
    const editButton = document.createElement("button");
    editButton.textContent = "Edit";
    editButton.type = "button";
    editButton.style.background = "#0284c7";

    editButton.addEventListener("click", function () {
        editReport(report);
    });

    // Status Button
    const statusButton = document.createElement("button");
    statusButton.type = "button";
    statusButton.textContent =
        report.status === "Open" ? "Resolve" : "Reopen";
    statusButton.style.background =
        report.status === "Open" ? "#16a34a" : "#d97706";

    statusButton.addEventListener("click", function () {
        updateStatus(
            report.id,
            report.status === "Open" ? "Resolved" : "Open"
        );
    });

    // Delete Button
    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Delete";
    deleteButton.type = "button";

    deleteButton.addEventListener("click", function () {
        deleteReport(report.id);
    });

    actionCell.appendChild(editButton);
    actionCell.appendChild(statusButton);
    actionCell.appendChild(deleteButton);

    tr.appendChild(actionCell);

    document.getElementById("reports").appendChild(tr);
}

// Search and Filter
function filterReports() {
    const searchValue = searchInput.value.trim().toLowerCase();
    const selectedHazard = hazardFilter.value;
    const selectedSeverity = severityFilter.value;

    const filteredReports = allReports.filter(function (report) {
        const location = String(report.location || "").toLowerCase();

        return location.includes(searchValue) &&
            (selectedHazard === "" || report.type === selectedHazard) &&
            (selectedSeverity === "" || report.severity === selectedSeverity);
    });

    const tableBody = document.getElementById("reports");
    tableBody.innerHTML = "";

    if (filteredReports.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 5;
        cell.textContent = "No matching reports found.";
        cell.style.textAlign = "center";

        row.appendChild(cell);
        tableBody.appendChild(row);
        return;
    }

    filteredReports.forEach(displayReport);
}

// Load Reports
async function loadReports() {
    try {
        const response = await fetch("/api/reports");

        if (!response.ok) {
            throw new Error("Unable to load reports");
        }

        allReports = await response.json();

        document.getElementById("total").textContent =
            allReports.length;

        document.getElementById("openCount").textContent =
            allReports.filter(r => r.status === "Open").length;

        document.getElementById("highCount").textContent =
            allReports.filter(r => r.severity === "High").length;

        document.getElementById("highCountHero").textContent =
            allReports.filter(r => r.severity === "High").length;

        document.getElementById("resolvedCount").textContent =
            allReports.filter(r => r.status === "Resolved").length;

        filterReports();

    } catch (error) {
        console.error(error);
        alert("Unable to connect to backend.");
    }
}

// Search Events
searchInput.addEventListener("input", filterReports);
hazardFilter.addEventListener("change", filterReports);
severityFilter.addEventListener("change", filterReports);

// Add or Update Report
form.addEventListener("submit", async function (e) {
    e.preventDefault();

    const location = document.getElementById("location").value.trim();
    const hazard = document.getElementById("hazard").value;
    const severity = document.getElementById("severity").value;
    const description = document.getElementById("description").value.trim();

    if (!location || !hazard || !severity) {
        alert("Please fill all required fields.");
        return;
    }

    const reportData = {
        location: location,
        type: hazard,
        severity: severity,
        description: description
    };

    try {
        const url = editingId
            ? `/api/reports/${editingId}`
            : "/api/reports";

        const method = editingId ? "PUT" : "POST";

        const response = await fetch(url, {
            method: method,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(reportData)
        });

        if (!response.ok) {
            throw new Error("Operation failed");
        }

        editingId = null;
        form.reset();
        preview.innerHTML = "";

        form.querySelector('button[type="submit"]').textContent =
            "Add Hazard Report";

        await loadReports();
        alert("Report saved successfully!");

    } catch (error) {
        console.error(error);
        alert("Unable to save report.");
    }
});

// Edit Report
function editReport(report) {
    editingId = report.id;

    document.getElementById("location").value = report.location;
    document.getElementById("hazard").value = report.type;
    document.getElementById("severity").value = report.severity;
    document.getElementById("description").value =
        report.description || "";

    form.querySelector('button[type="submit"]').textContent =
        "Update Report";

    document.getElementById("report").scrollIntoView({
        behavior: "smooth"
    });
}

// Update Status
async function updateStatus(id, newStatus) {
    try {
        const response = await fetch(`/api/reports/${id}/status`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                status: newStatus
            })
        });

        if (!response.ok) {
            throw new Error("Status update failed");
        }

        await loadReports();
        alert("Status updated to " + newStatus + "!");

    } catch (error) {
        console.error(error);
        alert("Unable to update status.");
    }
}

// Delete Report
async function deleteReport(id) {
    const confirmDelete = confirm(
        "Are you sure you want to delete this report?"
    );

    if (!confirmDelete) return;

    try {
        const response = await fetch(`/api/reports/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) {
            throw new Error("Delete failed");
        }

        await loadReports();
        alert("Report deleted successfully!");

    } catch (error) {
        console.error(error);
        alert("Unable to delete report.");
    }
}

// Start Dashboard
loadReports();