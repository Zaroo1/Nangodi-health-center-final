/* ==========================================
   CONSULTATION MODULE
========================================== */

document.addEventListener(
"DOMContentLoaded",
async ()=>{

await dbReady;

requireLogin();

displayUserInfo();

await loadConsultations();

}
);

/* ==========================================
   SAVE CONSULTATION
========================================== */

async function saveConsultation(){

try{

const user =
getCurrentUser();

const record = {

recordID:
Date.now(),

patientID:
document.getElementById(
"patientID"
).value,

patientName:
document.getElementById(
"patientName"
).value,

symptoms:
document.getElementById(
"symptoms"
).value,

vitalSigns:
document.getElementById(
"vitalSigns"
).value,

diagnosis:
document.getElementById(
"diagnosis"
).value,

treatment:
document.getElementById(
"treatment"
).value,

referral:
document.getElementById(
"referral"
).value,

type:
"CONSULTATION",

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

await addRecord(
"consultations",
record
);

await addRecord(
"drafts",
record
);

await recordCreated(
"CONSULTATION",
record.recordID,
user.userID
);

alert(
"Consultation Saved"
);

clearConsultationForm();

await loadConsultations();

}catch(error){

alert(
"Error:\n" +
error
);

console.error(error);

}

}

async function loadConsultations(){

const table =
document.getElementById(
"consultationTable"
);

const records =
await getAllRecords(
"consultations"
);

if(records.length === 0){

table.innerHTML =
`<tr>
<td colspan="4">
No Records
</td>
</tr>`;

return;

}

table.innerHTML = "";

records.forEach(record=>{

table.innerHTML += `

<tr>

<td>
${record.patientName}
</td>

<td>
${record.diagnosis}
</td>

<td>
${record.status}
</td>

<td>

<button
onclick="deleteConsultation(

${record.recordID}

)">

Delete

</button>

</td>

</tr>

`;

});

}

async function deleteConsultation(
recordID
){

const record =
await getRecord(
"consultations",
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

await deleteRecord(
"consultations",
recordID
);

await deleteRecord(
"drafts",
recordID
);

await recordDeleted(
"CONSULTATION",
recordID,
user.userID
);

await loadConsultations();

}

function clearConsultationForm(){

document.getElementById(
"consultationForm"
).reset();

}