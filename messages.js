/* ==========================================
   INTERNAL MESSAGING SYSTEM
========================================== */

document.addEventListener(
"DOMContentLoaded",
async()=>{

requireLogin();

displayUserInfo();

await loadInbox();

await loadSent();

}
);

/* ==========================================
   SEND MESSAGE
========================================== */

async function sendMessage(){

const user =
getCurrentUser();

const recipientID =
document.getElementById(
"recipientID"
).value;

const message = {

messageID:
Date.now(),

senderID:
user.userID,

recipientID:
recipientID,

messageType:
document.getElementById(
"messageType"
).value,

patientID:
document.getElementById(
"patientID"
).value,

subject:
document.getElementById(
"subject"
).value,

body:
document.getElementById(
"messageBody"
).value,

status:
"UNREAD",

createdDate:
new Date()
.toISOString()

};

await addRecord(
"messages",
message
);

await saveAuditLog(
"SEND_MESSAGE",
user.userID
);

alert(
"Message Sent"
);

location.reload();

}

async function loadInbox(){

const user =
getCurrentUser();

const inbox =
document.getElementById(
"inboxContainer"
);

const messages =
await getAllRecords(
"messages"
);

const myMessages =
messages.filter(

message =>
message.recipientID ===
user.userID

);

if(
myMessages.length === 0
){

inbox.innerHTML =
"<p>No Messages</p>";

return;

}

inbox.innerHTML = "";

myMessages
.sort(
(a,b)=>

new Date(
b.createdDate
)

-

new Date(
a.createdDate
)

)

.forEach(message=>{

inbox.innerHTML += `

<div class="message-card ${

message.status ===
"UNREAD"

?

"unread"

:

"read"

}">

<div class="message-header">

<strong>

${message.subject}

</strong>

<span class="message-type">

${message.messageType}

</span>

</div>

<p>

From:
${message.senderID}

</p>

<p>

Patient:
${message.patientID || "-"}

</p>

<p>

${message.body}

</p>

<button
onclick="markRead(

${message.messageID}

)">

Mark Read

</button>

</div>

`;

});

}

async function loadSent(){

const user =
getCurrentUser();

const sent =
document.getElementById(
"sentContainer"
);

const messages =
await getAllRecords(
"messages"
);

const myMessages =
messages.filter(

message =>
message.senderID ===
user.userID

);

if(
myMessages.length === 0
){

sent.innerHTML =
"<p>No Sent Messages</p>";

return;

}

sent.innerHTML = "";

myMessages.forEach(message=>{

sent.innerHTML += `

<div class="message-card">

<strong>

${message.subject}

</strong>

<br>

To:
${message.recipientID}

<br>

${message.body}

</div>

`;

});

}

async function markRead(
messageID
){

const message =
await getRecord(
"messages",
messageID
);

if(!message)
return;

message.status =
"READ";

await updateRecord(
"messages",
message
);

await saveAuditLog(
"READ_MESSAGE",
getCurrentUser()
.userID
);

await loadInbox();

}

async function searchMessages(){

const keyword =
document
.getElementById(
"searchText"
)
.value
.toLowerCase();

const messages =
await getAllRecords(
"messages"
);

const results =
messages.filter(

message =>

(message.subject || "")
.toLowerCase()
.includes(keyword)

||

(message.patientID || "")
.toLowerCase()
.includes(keyword)

||

(message.senderID || "")
.toLowerCase()
.includes(keyword)

);

const inbox =
document.getElementById(
"inboxContainer"
);

inbox.innerHTML = "";

results.forEach(message=>{

inbox.innerHTML += `

<div class="message-card">

<strong>

${message.subject}

</strong>

<br>

${message.body}

</div>

`;

});

}
// .....
if(
!database.objectStoreNames.contains(
"messages"
)
){

database.createObjectStore(
"messages",
{
keyPath:"messageID"
}
);

}