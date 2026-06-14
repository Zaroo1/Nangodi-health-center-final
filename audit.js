/* ==========================================
   NANGODI HEALTH CENTRE
   AUDIT ENGINE
========================================== */

/* ==========================================
   SAVE AUDIT LOG
========================================== */

async function saveAuditLog(
action,
userID,
details = ""
){

try{

const log = {

logID:
Date.now() +
Math.floor(
Math.random() * 1000
),

action:
action,

userID:
userID,

details:
details,

date:
new Date()
.toISOString()

};

await addRecord(
"auditLogs",
log
);

}catch(error){

console.log(
"Audit Error",
error
);

}

}

/* ==========================================
   GET AUDIT LOGS
========================================== */

async function getAuditLogs(){

try{

return await getAllRecords(
"auditLogs"
);

}catch(error){

console.log(error);

return [];

}

}

/* ==========================================
   USER ACTIVITY
========================================== */

async function getUserActivity(
userID
){

const logs =
await getAllRecords(
"auditLogs"
);

return logs.filter(

log =>

log.userID ===
userID

);

}

/* ==========================================
   SYSTEM ACTIVITY
========================================== */

async function getRecentActivity(
limit = 50
){

const logs =
await getAllRecords(
"auditLogs"
);

return logs

.sort(
(a,b)=>

new Date(
b.date
)

-

new Date(
a.date
)

)

.slice(
0,
limit
);

}

/* ==========================================
   RECORD ACTION
========================================== */

async function recordCreated(
recordType,
recordID,
userID
){

await saveAuditLog(

"CREATE_" +
recordType,

userID,

recordID

);

}

async function recordUpdated(
recordType,
recordID,
userID
){

await saveAuditLog(

"UPDATE_" +
recordType,

userID,

recordID

);

}

async function recordDeleted(
recordType,
recordID,
userID
){

await saveAuditLog(

"DELETE_" +
recordType,

userID,

recordID

);

}

async function recordSynced(
recordType,
recordID,
userID
){

await saveAuditLog(

"SYNC_" +
recordType,

userID,

recordID

);

}

/* ==========================================
   LOGIN ACTIVITY
========================================== */

async function loginAudit(
userID
){

await saveAuditLog(
"LOGIN",
userID
);

}

async function logoutAudit(
userID
){

await saveAuditLog(
"LOGOUT",
userID
);

}

/* ==========================================
   MESSAGE ACTIVITY
========================================== */

async function messageAudit(
messageID,
userID
){

await saveAuditLog(

"SEND_MESSAGE",

userID,

messageID

);

}