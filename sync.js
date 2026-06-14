/* ==========================================
   NANGODI HEALTH CENTRE
   SYNCHRONIZATION ENGINE
========================================== */

const API_URL =
"https://script.google.com/macros/s/AKfycbwfbiS-sIa8xhyowgl4LdWfWPPkAh9eJU4CdvuPxIVIPDHp3121yajWq9jFmuMp4-caag/exec";

/* ==========================================
   SUBMIT ONE RECORD
========================================== */

async function submitRecord(
recordID,
department
){

try{

const record =
await getRecord(
department,
recordID
);

if(!record){

alert(
"Record not found."
);

return false;

}

const response =
await fetch(
API_URL,
{

method:"POST",

headers:{
"Content-Type":
"application/json"
},

body:JSON.stringify({

action:
"syncRecord",

department:
department,

record:
record

})

}

);

const result =
await response.json();

if(result.success){

record.status =
"Synced";

record.syncStatus =
"Synced";

record.syncedDate =
new Date()
.toISOString();

await updateRecord(
department,
record
);

await updateDraftStatus(
recordID,
"Synced"
);

await saveSyncLog(
recordID,
department,
"SUCCESS"
);

return true;

}

record.syncStatus =
"Failed";

await updateRecord(
department,
record
);

await saveSyncLog(
recordID,
department,
"FAILED"
);

return false;

}catch(error){

console.log(error);

return false;

}

}

/* ==========================================
   UPDATE DRAFT STATUS
========================================== */

async function updateDraftStatus(
recordID,
status
){

try{

const draft =
await getRecord(
"drafts",
recordID
);

if(!draft)
return;

draft.status =
status;

draft.syncStatus =
status;

draft.modifiedDate =
new Date()
.toISOString();

await updateRecord(
"drafts",
draft
);

}catch(error){

console.log(error);

}

}

//submit selectedIndex
/* ==========================================
   SUBMIT SELECTED RECORDS
========================================== */

async function submitSelectedRecords(
recordIDs,
department
){

let success = 0;
let failed = 0;

for(
const recordID
of recordIDs
){

const result =
await submitRecord(
recordID,
department
);

if(result){

success++;

}else{

failed++;

}

}

alert(

success +
" Synced\n" +

failed +
" Failed"

);

}

/* ==========================================
   SUBMIT ALL RECORDS
========================================== */

async function submitAllRecords(){

if(
!navigator.onLine
){

alert(
"No internet connection."
);

return;

}

const queue =
await getAllRecords(
"syncQueue"
);

if(
queue.length === 0
){

alert(
"No pending records."
);

return;

}

let success = 0;
let failed = 0;

for(
const item
of queue
){

const result =
await submitRecord(

item.recordID,

item.department
.toLowerCase()

);

if(result){

success++;

}else{

failed++;

}

}

alert(

"Synchronization Complete\n\n" +

"Success: " +
success +

"\nFailed: " +
failed

);

}

/* ==========================================
   RETRY FAILED
========================================== */

async function retryFailedRecords(){

const drafts =
await getAllRecords(
"drafts"
);

const failed =
drafts.filter(

item =>
item.syncStatus ===
"Failed"

);

for(
const item
of failed
){

await submitRecord(

item.recordID,

item.type
.toLowerCase()

);

}

}

/* ==========================================
   SAVE SYNC LOG
========================================== */

async function saveSyncLog(

recordID,
department,
status

){

try{

await addRecord(

"syncLogs",

{

logID:
Date.now(),

recordID:
recordID,

department:
department,

status:
status,

date:
new Date()
.toISOString()

}

);

}catch(error){

console.log(error);

}

}

/* ==========================================
   MANUAL SYNC
========================================== */

async function manualSync(){

if(
!navigator.onLine
){

alert(
"Internet connection required."
);

return;

}

await submitAllRecords();

}

/* ==========================================
   AUTO RETRY EVERY 5 MINUTES
========================================== */

setInterval(

async ()=>{

if(
navigator.onLine
){

await retryFailedRecords();

}

},

300000

);

