/* ==========================================
   NANGODI HEALTH CENTRE
   DASHBOARD CONTROLLER
========================================== */

/* ------------------------------------------
   INITIALIZE DASHBOARD
------------------------------------------ */

document.addEventListener(
    "DOMContentLoaded",
    async () => {

        requireLogin();

        displayUserInfo();

        updateConnectionStatus();

        await loadDashboardStatistics();

        await loadAnnouncements();

        await loadPendingRecords();

        await loadRecentActivities();

        applyRolePermissions();

    }
);

/* ------------------------------------------
   CONNECTION STATUS
------------------------------------------ */

function updateConnectionStatus() {

    const status =
        document.getElementById(
            "connectionStatus"
        );

    if (!status) return;

    if (navigator.onLine) {

        status.className =
            "connection-online";

        status.innerHTML =
            "🟢 Online - Ready To Synchronize";

    } else {

        status.className =
            "connection-offline";

        status.innerHTML =
            "🔴 Offline Mode Active";

    }

}

window.addEventListener(
    "online",
    updateConnectionStatus
);

window.addEventListener(
    "offline",
    updateConnectionStatus
);

/* ------------------------------------------
   DASHBOARD STATISTICS
------------------------------------------ */

async function loadDashboardStatistics() {

    try {

        const patients =
            await getAllRecords(
                "patients"
            );

        const drafts =
            await getAllRecords(
                "drafts"
            );

        const complaints =
            await getAllRecords(
                "complaints"
            );

        document.getElementById(
            "todayPatients"
        ).innerHTML =
            patients.length;

        document.getElementById(
            "pendingSync"
        ).innerHTML =
            drafts.length;

        document.getElementById(
            "complaintCount"
        ).innerHTML =
            complaints.length;

        document.getElementById(
            "todayANC"
        ).innerHTML = 0;

        document.getElementById(
            "todayLab"
        ).innerHTML = 0;

        document.getElementById(
            "todayDrugs"
        ).innerHTML = 0;

    } catch (error) {

        console.log(
            "Statistics Error",
            error
        );

    }

}

/* ------------------------------------------
   ANNOUNCEMENTS
------------------------------------------ */

async function loadAnnouncements() {

    const container =
        document.getElementById(
            "dashboardAnnouncements"
        );

    if (!container) return;

    try {

        const announcements =
            await getAllRecords(
                "announcements"
            );

        if (
            announcements.length === 0
        ) {

            container.innerHTML = `

            <div class="announcement-card">

            <h3>No Announcements</h3>

            <p>
            No announcements available.
            </p>

            </div>

            `;

            return;

        }

        container.innerHTML = "";

        announcements.forEach(
            item => {

                container.innerHTML += `

                <div class="announcement-card">

                <h3>
                ${item.title}
                </h3>

                <p>
                ${item.message}
                </p>

                </div>

                `;

            }
        );

    } catch (error) {

        console.log(error);

    }

}

/* ------------------------------------------
   PENDING RECORDS
------------------------------------------ */

async function loadPendingRecords() {

    const table =
        document.getElementById(
            "pendingTable"
        );

    if (!table) return;

    const records =
        await getAllRecords(
            "drafts"
        );

    if (records.length === 0) {

        table.innerHTML = `

        <tr>

        <td colspan="3">

        No pending records

        </td>

        </tr>

        `;

        return;

    }

    table.innerHTML = "";

    records.forEach(record => {

        table.innerHTML += `

        <tr>

        <td>
        ${record.type}
        </td>

        <td>
        ${record.status}
        </td>

        <td>
        ${record.dateCreated}
        </td>

        </tr>

        `;

    });

}

/* ------------------------------------------
   RECENT ACTIVITIES
------------------------------------------ */

async function loadRecentActivities() {

    const activityBox =
        document.getElementById(
            "recentActivities"
        );

    if (!activityBox) return;

    try {

        const logs =
            await getAllRecords(
                "auditLogs"
            );

        if (logs.length === 0) {

            activityBox.innerHTML =

                "<p>No activity records.</p>";

            return;

        }

        logs.sort((a, b) =>

            b.logID - a.logID

        );

        let html = "";

        logs
            .slice(0, 20)
            .forEach(log => {

                html += `

                <div class="announcement-card">

                <strong>
                ${log.action}
                </strong>

                <br>

                User:
                ${log.userID}

                <br>

                ${new Date(
                    log.date
                ).toLocaleString()}

                </div>

                `;

            });

        activityBox.innerHTML =
            html;

    } catch (error) {

        console.log(error);

    }

}

/* ------------------------------------------
   MANUAL SYNC
------------------------------------------ */

async function manualSync() {

    if (!navigator.onLine) {

        alert(
            "No internet connection."
        );

        return;

    }

    alert(
        "Synchronization module will be connected in sync.js"
    );

}

/* ------------------------------------------
   OPEN MODULE
------------------------------------------ */

function openModule(page) {

    window.location = page;

}

/* ------------------------------------------
   ROLE PERMISSIONS
------------------------------------------ */

function applyRolePermissions() {

    const user =
        getCurrentUser();

    if (!user) return;

    const buttons =
        document.querySelectorAll(
            ".sidebar button"
        );

    if (
        user.role !== "ADMIN"
    ) {

        buttons.forEach(btn => {

            if (
                btn.innerText
                    .includes(
                        "Administration"
                    )
            ) {

                btn.style.display =
                    "none";

            }

        });

    }

}

/* ------------------------------------------
   DASHBOARD AUTO REFRESH
------------------------------------------ */

setInterval(

    async () => {

        await loadDashboardStatistics();

    },

    30000

);

/* ------------------------------------------
   LOW STOCK ALERT CHECK
------------------------------------------ */

async function checkLowStockAlerts() {

    try {

        const pharmacy =
            await getAllRecords(
                "pharmacy"
            );

        const lowStock =
            pharmacy.filter(
                item =>
                Number(
                    item.quantity
                ) <= 5
            );

        if (
            lowStock.length > 0
        ) {

            console.log(
                "Low stock items:",
                lowStock
            );

        }

    } catch (error) {

        console.log(error);

    }

}

checkLowStockAlerts();

/* ------------------------------------------
   VERSION
------------------------------------------ */

console.log(
    "Dashboard Loaded"
);