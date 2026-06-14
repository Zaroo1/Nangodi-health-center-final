/* ==========================================
   PHARMACY MODULE
========================================== */

let editingDrugID = null;

/* ==========================================
   PAGE LOAD
========================================== */

document.addEventListener(
"DOMContentLoaded",
async ()=>{

await dbReady;

requireLogin();

displayUserInfo();

await loadInventory();

await loadLowStockAlerts();

}
);

/* ==========================================
   SAVE DRUG
========================================== */

async function saveDrug(){

try{

await dbReady;

const user =
getCurrentUser();

if(!user){

alert(
"Please login again."
);

return;

}

const drug = {

recordID:
editingDrugID ||
Date.now(),

drugName:
document.getElementById(
"drugName"
).value,

quantity:
Number(
document.getElementById(
"quantity"
).value
),

expiryDate:
document.getElementById(
"expiryDate"
).value,

batchNumber:
document.getElementById(
"batchNumber"
).value,

type:
"PHARMACY",

status:
"Draft",

syncStatus:
"Pending",

createdBy:
user.userID,

createdDate:
new Date()
.toISOString()

};

if(editingDrugID){

await updateRecord(
"pharmacy",
drug
);

await updateRecord(
"drafts",
drug
);

await recordUpdated(
"PHARMACY",
drug.recordID,
user.userID
);

editingDrugID = null;

alert(
"Drug Updated Successfully"
);

}else{

await addRecord(
"pharmacy",
drug
);

await addRecord(
"drafts",
drug
);

await recordCreated(
"PHARMACY",
drug.recordID,
user.userID
);

alert(
"Drug Saved Successfully"
);

}

clearDrugForm();

await loadInventory();

await loadLowStockAlerts();

}catch(error){

console.error(error);

alert(
"Error:\n" +
error
);

}

}

/* ==========================================
   LOAD INVENTORY
========================================== */

async function loadInventory(){

await dbReady;

const table =
document.getElementById(
"drugTable"
);

const drugs =
await getAllRecords(
"pharmacy"
);

if(
drugs.length === 0
){

table.innerHTML =

`<tr>
<td colspan="5">
No records
</td>
</tr>`;

return;

}

table.innerHTML = "";

drugs.forEach(drug=>{

const status =

drug.quantity <= 5

?

"LOW STOCK"

:

"AVAILABLE";

table.innerHTML += `

<tr>

<td>
${drug.drugName}
</td>

<td>
${drug.quantity}
</td>

<td>
${drug.expiryDate}
</td>

<td>
${status}
</td>

<td>

<button
onclick="editDrug(
${drug.recordID}
)">

Edit

</button>

<button
onclick="deleteDrug(
${drug.recordID}
)">

Delete

</button>

</td>

</tr>

`;

});

}

/* ==========================================
   LOW STOCK ALERTS
========================================== */

async function loadLowStockAlerts(){

await dbReady;

const container =
document.getElementById(
"lowStockContainer"
);

const drugs =
await getAllRecords(
"pharmacy"
);

const lowStock =
drugs.filter(

drug =>

Number(
drug.quantity
)

<= 5

);

if(
lowStock.length === 0
){

container.innerHTML =
"<p>No low stock alerts.</p>";

return;

}

container.innerHTML = "";

lowStock.forEach(drug=>{

container.innerHTML += `

<div class="patient-card">

<strong>

${drug.drugName}

</strong>

<br>

Remaining:
${drug.quantity}

</div>

`;

});

}

/* ==========================================
   EDIT DRUG
========================================== */

async function editDrug(
recordID
){

const drug =
await getRecord(
"pharmacy",
recordID
);

if(!drug)
return;

const user =
getCurrentUser();

if(
drug.createdBy !==
user.userID
){

alert(
"You can only edit your own records."
);

return;

}

editingDrugID =
recordID;

document.getElementById(
"drugName"
).value =
drug.drugName;

document.getElementById(
"quantity"
).value =
drug.quantity;

document.getElementById(
"expiryDate"
).value =
drug.expiryDate;

document.getElementById(
"batchNumber"
).value =
drug.batchNumber;

window.scrollTo(
0,
0
);

}

/* ==========================================
   DELETE DRUG
========================================== */

async function deleteDrug(
recordID
){

const drug =
await getRecord(
"pharmacy",
recordID
);

if(!drug)
return;

const user =
getCurrentUser();

if(
drug.createdBy !==
user.userID
){

alert(
"You can only delete your own records."
);

return;

}

if(
!confirm(
"Delete this drug?"
)
){

return;

}

await deleteRecord(
"pharmacy",
recordID
);

await deleteRecord(
"drafts",
recordID
);

await recordDeleted(
"PHARMACY",
recordID,
user.userID
);

await loadInventory();

await loadLowStockAlerts();

alert(
"Drug Deleted Successfully"
);

}

/* ==========================================
   CLEAR FORM
========================================== */

function clearDrugForm(){

document.getElementById(
"drugForm"
).reset();

editingDrugID = null;

}