/* ==========================================
   NANGODI HEALTH CENTRE
   PENDING SUBMISSIONS MODULE
========================================== */

document.addEventListener(
    "DOMContentLoaded",
    async () => {

        requireLogin();

        displayUserInfo();

        await refreshRecords();

    }
);

/* ==========================================
   REFRESH RECORDS
========================================== */

async function refreshRecords() {

    await loadStatistics();

    await loadPendingRecords();

}

/* ==========================================
   LOAD STATISTICS
========================================== */

async function loadStatistics() {

    const drafts =
        await getAllRecords(
            "drafts"
        );

    const user =
        getCurrentUser();

    const myRecords =
        drafts.filter(
            record =>
            record.createdBy ===
            user.userID
        );

    const draftCount =
        myRecords.filter(
            r => r.status === "Draft"
        ).length;

    const readyCount =
        myRecords.filter(
            r =>
            r.status ===
            "Ready For Submission"
        ).length;

    const syncedCount =
        myRecords.filter(
            r =>
            r.status ===
            "Synced"
        ).length;

    const failedCount =
        myRecords.filter(
            r =>
            r.syncStatus ===
            "Failed"
        ).length;

    document.getElementById(
        "draftCount"
    ).innerHTML =
        draftCount;

    document.getElementById(
        "readyCount"
    ).innerHTML =
        readyCount;

    document.getElementById(
        "failedCount"
    ).innerHTML =
        failedCount;

    document.getElementById(
        "syncedCount"
    ).innerHTML =
        syncedCount;

}

/* ==========================================
   LOAD RECORDS
========================================== */

async function loadPendingRecords() {

    const table =
        document.getElementById(
            "pendingRecordsTable"
        );

    const user =
        getCurrentUser();

    const drafts =
        await getAllRecords(
            "drafts"
        );

    const myRecords =
        drafts.filter(
            record =>
            record.createdBy ===
            user.userID
        );

    if (
        myRecords.length === 0
    ) {

        table.innerHTML = `

        <tr>

        <td colspan="8">

        No records available

        </td>

        </tr>

        `;

        return;

    }

    table.innerHTML = "";

    myRecords.forEach(record => {

        const statusClass =
            getStatusClass(
                record.status
            );

        table.innerHTML += `

        <tr>

        <td>

        <input
        type="checkbox"
        class="recordCheckbox"
        value="${record.recordID}"

        data-department="${record.type.toLowerCase()}">

        </td>

        <td>

        ${record.patientID}

        </td>

        <td>

        ${record.fullName}

        </td>

        <td>

        ${record.type}

        </td>

        <td>

        <span class="${statusClass}">

        ${record.status}

        </span>

        </td>

        <td>

        ${record.syncStatus || "Pending"}

        </td>

        <td>

        ${new Date(
            record.createdDate
        ).toLocaleString()}

        </td>

        <td>

        <button
        onclick="submitSingleRecord(

        '${record.recordID}',

        '${record.type.toLowerCase()}'

        )">

        Submit

        </button>

        </td>

        </tr>

        `;

    });

}

/* ==========================================
   STATUS STYLE
========================================== */

function getStatusClass(
    status
) {

    switch(status){

        case "Draft":
            return "status-draft";

        case
        "Ready For Submission":
            return "status-ready";

        case "Synced":
            return "status-synced";

        default:
            return "status-failed";

    }

}

/* ==========================================
   SUBMIT SINGLE RECORD
========================================== */

async function submitSingleRecord(
    recordID,
    department
) {

    if(
        !navigator.onLine
    ){

        alert(
            "Internet connection required."
        );

        return;

    }

    const success =
        await submitRecord(
            Number(recordID),
            department
        );

    if(success){

        alert(
            "Record Synced"
        );

    }else{

        alert(
            "Sync Failed"
        );

    }

    await refreshRecords();

}

/* ==========================================
   SUBMIT SELECTED
========================================== */

async function submitSelected(){

    if(
        !navigator.onLine
    ){

        alert(
            "Internet connection required."
        );

        return;

    }

    const selected =
        document.querySelectorAll(
            ".recordCheckbox:checked"
        );

    if(
        selected.length === 0
    ){

        alert(
            "Select at least one record."
        );

        return;

    }

    let success = 0;

    let failed = 0;

    for(
        const checkbox
        of selected
    ){

        const result =
            await submitRecord(

                Number(
                    checkbox.value
                ),

                checkbox.dataset
                .department

            );

        if(result){

            success++;

        }else{

            failed++;

        }

    }

    alert(

        "Success: " +
        success +

        "\nFailed: " +
        failed

    );

    await refreshRecords();

}

/* ==========================================
   SUBMIT ALL READY
========================================== */

async function submitAllReady(){

    if(
        !navigator.onLine
    ){

        alert(
            "Internet connection required."
        );

        return;

    }

    const drafts =
        await getAllRecords(
            "drafts"
        );

    const user =
        getCurrentUser();

    const readyRecords =
        drafts.filter(

            record =>

            record.createdBy ===
            user.userID &&

            record.status ===
            "Ready For Submission"

        );

    let success = 0;

    let failed = 0;

    for(
        const record
        of readyRecords
    ){

        const result =
            await submitRecord(

                record.recordID,

                record.type
                .toLowerCase()

            );

        if(result){

            success++;

        }else{

            failed++;

        }

    }

    alert(

        "Ready Records Submitted\n\n" +

        "Success: " +
        success +

        "\nFailed: " +
        failed

    );

    await refreshRecords();

}

/* ==========================================
   RETRY FAILED
========================================== */

async function retryFailed(){

    if(
        !navigator.onLine
    ){

        alert(
            "Internet connection required."
        );

        return;

    }

    const drafts =
        await getAllRecords(
            "drafts"
        );

    const user =
        getCurrentUser();

    const failedRecords =
        drafts.filter(

            record =>

            record.createdBy ===
            user.userID &&

            record.syncStatus ===
            "Failed"

        );

    for(
        const record
        of failedRecords
    ){

        await submitRecord(

            record.recordID,

            record.type
            .toLowerCase()

        );

    }

    alert(
        "Retry Complete"
    );

    await refreshRecords();

}