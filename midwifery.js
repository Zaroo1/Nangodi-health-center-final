/* ==========================================
   MIDWIFERY MODULE
========================================== */

let editingANCID = null;

document.addEventListener(
"DOMContentLoaded",
async ()=>{

requireLogin();

displayUserInfo();

generateANCID();

await loadANCDrafts();

}
);

/* ==========================================
   ANC ID
========================================== */

function generateANCID(){

document.getElementById(
"recordID"
).value =

"ANC-" +
Date.now();

}

/* ==========================================
   SAVE ANC DRAFT
========================================== */

async function saveANCDraft(){

try{

const user =
getCurrentUser();

const record = {

recordID:
editingANCID ||
Date.now(),

patientID:
document.getElementById(
"patientID"
).value,

patientName:
document.getElementById(
"patientName"
).value,

ancVisitNumber:
document.getElementById(
"ancVisitNumber"
).value,

edd:
document.getElementById(
"edd"
).value,

riskStatus:
document.getElementById(
"riskStatus"
).value,

bloodPressure:
document.getElementById(
"bloodPressure"
).value,

weight:
document.getElementById(
"weight"
).value,

fundalHeight:
document.getElementById(
"fundalHeight"
).value,

fetalHeartRate:
document.getElementById(
"fetalHeartRate"
).value,

clinicalNotes:
document.getElementById(
"clinicalNotes"
).value,

type:
"MIDWIFERY",

status:
"Draft",

syncStatus:
"Pending",

createdBy:
user.userID,

createdDate:
new Date()
.toISOString(),

modifiedBy:
user.userID,

modifiedDate:
new Date()
.toISOString()

};

if(editingANCID){

await updateRecord(
"midwifery",
record
);

await updateRecord(
"drafts",
record
);

await recordUpdated(
"MIDWIFERY",
record.recordID,
user.userID
);

alert(
"ANC Record Updated"
);

}else{

await addRecord(
"midwifery",
record
);

await addRecord(
"drafts",
record
);

await recordCreated(
"MIDWIFERY",
record.recordID,
user.userID
);

alert(
"ANC Draft Saved"
);

}

editingANCID = null;

clearANCForm();

await loadANCDrafts();

}catch(error){

console.log(error);

alert(
"Save Failed"
);

}

}

/* ==========================================
   LOAD ANC DRAFTS
========================================== */

async function loadANCDrafts(){

const table =
document.getElementById(
"ancDraftTable"
);

const drafts =
await getAllRecords(
"midwifery"
);

const user =
getCurrentUser();

const myDrafts =
drafts.filter(

record =>

record.createdBy ===
user.userID

);

if(
myDrafts.length === 0
){

table.innerHTML =

`<tr>
<td colspan="4">
No Records
</td>
</tr>`;

return;

}

table.innerHTML = "";

myDrafts.forEach(record=>{

table.innerHTML += `

<tr>

<td>
${record.patientName}
</td>

<td>
${record.ancVisitNumber}
</td>

<td>
${record.status}
</td>

<td>

<button
onclick="editANC(

${record.recordID}

)">

Edit

</button>

<button
onclick="deleteANC(

${record.recordID}

)">

Delete

</button>

</td>

</tr>

`;

});

}

/* ==========================================
   EDIT ANC
========================================== */

async function editANC(
recordID
){

const record =
await getRecord(
"midwifery",
recordID
);

if(!record)
return;

const user =
getCurrentUser();

if(
record.createdBy !==
user.userID
){

alert(
"You can only edit your own records."
);

return;

}

editingANCID =
record.recordID;

document.getElementById(
"patientID"
).value =
record.patientID;

document.getElementById(
"patientName"
).value =
record.patientName;

document.getElementById(
"ancVisitNumber"
).value =
record.ancVisitNumber;

document.getElementById(
"edd"
).value =
record.edd;

document.getElementById(
"riskStatus"
).value =
record.riskStatus;

document.getElementById(
"bloodPressure"
).value =
record.bloodPressure;

document.getElementById(
"weight"
).value =
record.weight;

document.getElementById(
"fundalHeight"
).value =
record.fundalHeight;

document.getElementById(
"fetalHeartRate"
).value =
record.fetalHeartRate;

document.getElementById(
"clinicalNotes"
).value =
record.clinicalNotes;

window.scrollTo(
0,
0
);

}

/* ==========================================
   DELETE ANC
========================================== */

async function deleteANC(
recordID
){

const record =
await getRecord(
"midwifery",
recordID
);

if(!record)
return;

const user =
getCurrentUser();

if(
record.createdBy !==
user.userID
){

alert(
"You can only delete your own records."
);

return;

}

if(
!confirm(
"Delete this ANC record?"
)
){

return;

}

await deleteRecord(
"midwifery",
recordID
);

await deleteRecord(
"drafts",
recordID
);

await recordDeleted(
"MIDWIFERY",
recordID,
user.userID
);

await loadANCDrafts();

}

/* ==========================================
   READY FOR SUBMISSION
========================================== */

async function markANCReady(recordID = null){

const targetID =
recordID || editingANCID;

if(!targetID){

alert(
"Please open a draft record first."
);

return;

}

const record =
await getRecord(
"midwifery",
targetID
);

record.status =
"Ready For Submission";

record.modifiedDate =
new Date()
.toISOString();

await updateRecord(
"midwifery",
record
);

await updateRecord(
"drafts",
record
);

await addRecord(
"syncQueue",
{

queueID:
Date.now(),

recordID:
record.recordID,

department:
"MIDWIFERY",

status:
"Pending"

}

);

alert(
"Moved to Submission Queue"
);

await loadANCDrafts();

}

/* ==========================================
   SEARCH ANC
========================================== */

async function searchANC(){

const keyword =
document
.getElementById(
"searchANC"
)
.value
.toLowerCase();

const records =
await getAllRecords(
"midwifery"
);

const results =
records.filter(

record =>

record.patientName
.toLowerCase()
.includes(
keyword
)

);

const box =
document.getElementById(
"ancSearchResults"
);

box.innerHTML = "";

if(
results.length === 0
){

box.innerHTML =
"<p>No record found.</p>";

return;

}

results.forEach(record=>{

box.innerHTML += `

<div class="patient-card">

<h4>

${record.patientName}

</h4>

<p>

Visit:
${record.ancVisitNumber}

</p>

<p>

EDD:
${record.edd}

</p>

<p>

Risk:
${record.riskStatus}

</p>

</div>

`;

});

}

/* ==========================================
   CLEAR FORM
========================================== */

function clearANCForm(){

document.getElementById(
"ancForm"
).reset();

editingANCID =
null;

generateANCID();

}