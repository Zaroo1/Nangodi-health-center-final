/* ==========================================
   NANGODI HEALTH CENTRE PWA
   MAIN APPLICATION SCRIPT
========================================== */

/* ------------------------------------------
   MOBILE NAVIGATION
------------------------------------------ */

const menuBtn = document.getElementById("menuBtn");
const mobileNav = document.getElementById("mobileNav");

if(menuBtn){

menuBtn.addEventListener("click", () => {

mobileNav.classList.toggle("show");

});

}

/* ------------------------------------------
   DARK MODE
------------------------------------------ */

function loadTheme(){

const savedTheme =
localStorage.getItem("nhc_theme");

if(savedTheme === "dark"){

document.body.classList.add("dark");

}

}

function toggleTheme(){

document.body.classList.toggle("dark");

if(document.body.classList.contains("dark")){

localStorage.setItem(
"nhc_theme",
"dark"
);

}else{

localStorage.setItem(
"nhc_theme",
"light"
);

}

}

loadTheme();

/* ------------------------------------------
   OFFLINE DETECTION
------------------------------------------ */

const offlineBanner =
document.getElementById("offlineBanner");

function updateOnlineStatus(){

if(!offlineBanner) return;

if(navigator.onLine){

offlineBanner.style.display =
"none";

}else{

offlineBanner.style.display =
"block";

}

}

window.addEventListener(
"online",
updateOnlineStatus
);

window.addEventListener(
"offline",
updateOnlineStatus
);

updateOnlineStatus();

/* ------------------------------------------
   PWA INSTALLATION
------------------------------------------ */

let deferredPrompt;

const installBtn =
document.getElementById("installBtn");

window.addEventListener(
"beforeinstallprompt",
(event)=>{

event.preventDefault();

deferredPrompt = event;

if(installBtn){

installBtn.style.display =
"inline-block";

}

}
);

if(installBtn){

installBtn.addEventListener(
"click",
async()=>{

if(!deferredPrompt){

alert(
"Installation not available yet."
);

return;

}

deferredPrompt.prompt();

const result =
await deferredPrompt.userChoice;

if(result.outcome === "accepted"){

console.log(
"User installed app"
);

}

deferredPrompt = null;

}
);

}

/* ------------------------------------------
   REGISTER SERVICE WORKER
------------------------------------------ */

if("serviceWorker" in navigator){

window.addEventListener(
"load",
()=>{

navigator.serviceWorker
.register("sw.js")

.then(()=>{

console.log(
"Service Worker Registered"
);

})

.catch((error)=>{

console.log(
"SW Error:",
error
);

});

}
);

}

/* ------------------------------------------
   LOCAL ANNOUNCEMENTS
------------------------------------------ */

function loadDefaultAnnouncements(){

const container =
document.getElementById(
"announcementContainer"
);

if(!container) return;

const announcements = [

{
title:
"Welcome To Nangodi Health Centre",
message:
"Providing quality healthcare services to the community."
},

{
title:
"Child Welfare Clinic",
message:
"Every Wednesday at 8:00 AM."
},

{
title:
"Immunization Services",
message:
"Vaccination services available daily."
}

];

container.innerHTML = "";

announcements.forEach(item=>{

const card =
document.createElement("div");

card.className =
"announcement-card";

card.innerHTML = `

<h3>${item.title}</h3>

<p>${item.message}</p>

`;

container.appendChild(card);

});

}

loadDefaultAnnouncements();

/* ------------------------------------------
   FUTURE APPS SCRIPT ANNOUNCEMENTS
------------------------------------------ */

async function loadAnnouncements(){

const API_URL =
localStorage.getItem(
"API_URL"
);

if(!API_URL) return;

try{

const response =
await fetch(API_URL,{

method:"POST",

body:JSON.stringify({

action:
"announcement"

})

});

const data =
await response.json();

displayAnnouncements(
data
);

}catch(error){

console.log(
"Announcement Error",
error
);

}

}

function displayAnnouncements(data){

const container =
document.getElementById(
"announcementContainer"
);

if(!container) return;

container.innerHTML = "";

data.forEach(item=>{

const card =
document.createElement("div");

card.className =
"announcement-card";

card.innerHTML = `

<h3>${item.title}</h3>

<p>${item.message}</p>

`;

container.appendChild(card);

});

}

/* ------------------------------------------
   COMPLAINT FORM
------------------------------------------ */

const complaintForm =
document.getElementById(
"complaintForm"
);

if(complaintForm){

complaintForm.addEventListener(
"submit",
saveComplaint
);

}

function saveComplaint(event){

event.preventDefault();

const name =
document.getElementById(
"complaintName"
).value;

const type =
document.getElementById(
"complaintType"
).value;

const message =
document.getElementById(
"complaintMessage"
).value;

if(
!name ||
!type ||
!message
){

alert(
"Please complete all fields."
);

return;

}

const complaint = {

id:
Date.now(),

name,

type,

message,

date:
new Date()
.toISOString(),

status:
"Pending"

};

let complaints =
JSON.parse(

localStorage.getItem(
"complaints"
)

) || [];

complaints.push(
complaint
);

localStorage.setItem(

"complaints",

JSON.stringify(
complaints
)

);

document.getElementById(
"complaintStatus"
).innerHTML =

"Feedback saved successfully.";

complaintForm.reset();

}

/* ------------------------------------------
   QUICK STATS
------------------------------------------ */

function loadStatistics(){

const patientsCount =
document.getElementById(
"patientsCount"
);

const outreachCount =
document.getElementById(
"outreachCount"
);

const staffCount =
document.getElementById(
"staffCount"
);

const communitiesCount =
document.getElementById(
"communitiesCount"
);

if(patientsCount){

patientsCount.innerText =
localStorage.getItem(
"patientsCount"
) || 0;

}

if(outreachCount){

outreachCount.innerText =
localStorage.getItem(
"outreachCount"
) || 0;

}

if(staffCount){

staffCount.innerText =
localStorage.getItem(
"staffCount"
) || 0;

}

if(communitiesCount){

communitiesCount.innerText =
localStorage.getItem(
"communitiesCount"
) || 0;

}

}

loadStatistics();

/* ------------------------------------------
   AUTO SAVE APP SETTINGS
------------------------------------------ */

function saveSystemSetting(
key,
value
){

localStorage.setItem(
key,
value
);

}

function getSystemSetting(
key
){

return localStorage.getItem(
key
);

}

/* ------------------------------------------
   NETWORK STATUS
------------------------------------------ */

function networkMessage(){

if(navigator.onLine){

console.log(
"Online"
);

}else{

console.log(
"Offline"
);

}

}

networkMessage();

/* ------------------------------------------
   APP VERSION
------------------------------------------ */

const APP_VERSION =
"1.0.0";

console.log(
"Nangodi Health Centre PWA",
APP_VERSION
);

/* ------------------------------------------
   FUTURE MODULE LOADER
------------------------------------------ */

function openModule(page){

window.location =
page;

}

/* ------------------------------------------
   END OF FILE
------------------------------------------ */