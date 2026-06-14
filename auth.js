/* ==========================================
   NANGODI HEALTH CENTRE
   AUTHENTICATION SYSTEM
========================================== */

/*
=================================================
IMPORTANT
=================================================

Replace this with your Apps Script URL

Example:

https://script.google.com/macros/s/XXXX/exec

=================================================
*/

const API_URL =
"https://script.google.com/macros/s/AKfycbxA2cmgUZAlbcQahTgOQcfilup2SQxlnkFOI8VT-mMVrrXnCUOpU-DKgB5meRBuRoTWsQ/exec";

/* ------------------------------------------
   LOGIN FORM
------------------------------------------ */

const loginForm =
document.getElementById(
"loginForm"
);

if(loginForm){

loginForm.addEventListener(
"submit",
loginUser
);

}

/* ------------------------------------------
   LOGIN
------------------------------------------ */

async function loginUser(event){

event.preventDefault();

const userID =
document.getElementById(
"userID"
).value.trim();

const password =
document.getElementById(
"password"
).value.trim();

const statusBox =
document.getElementById(
"loginStatus"
);

if(
!userID ||
!password
){

statusBox.innerHTML =
"Please enter User ID and Password.";

statusBox.style.color =
"red";

return;

}

/* ===========================
ONLINE LOGIN
=========================== */

if(navigator.onLine){

try{

statusBox.innerHTML =
"Authenticating...";

statusBox.style.color =
"green";

const response =
await fetch(API_URL,{

method:"POST",

body:JSON.stringify({

action:"login",

userID:userID,

password:password

})

});

const data =
await response.json();

/* SUCCESS */

if(data.success){

const user =
data.user;

/* SAVE SESSION */

localStorage.setItem(

"currentUser",

JSON.stringify(user)

);

/* CACHE USER */

await updateRecord(
"users",
{
userID:user.id,
fullName:user.name,
role:user.role,
password:password
}
);

/* AUDIT */

await loginAudit(
user.id
);

/* REDIRECT */

redirectByRole(
user.role
);

return;

}

/* FAILED */

statusBox.innerHTML =
"Invalid credentials.";

statusBox.style.color =
"red";

}catch(error){

console.log(error);

statusBox.innerHTML =
"Server unavailable.";

statusBox.style.color =
"red";

}

}

/* ===========================
OFFLINE LOGIN
=========================== */

else{

offlineLogin(
userID,
password
);

}

}

/* ------------------------------------------
   OFFLINE LOGIN
------------------------------------------ */

async function offlineLogin(
userID,
password
){

const statusBox =
document.getElementById(
"loginStatus"
);

const user =
await getRecord(
"users",
userID
);

if(!user){

statusBox.innerHTML =
"No cached account found.";

statusBox.style.color =
"red";

return;

}

if(
user.password !== password
){

statusBox.innerHTML =
"Incorrect password.";

statusBox.style.color =
"red";

return;

}

/* SAVE SESSION */

localStorage.setItem(

"currentUser",

JSON.stringify(user)

);

/* AUDIT */

await loginAudit(
user.userID
);

/* REDIRECT */

redirectByRole(
user.role
);

}

/* ------------------------------------------
   LOGOUT
------------------------------------------ */

async function logout(){

const user =
getCurrentUser();

if(user){

await logoutAudit(
user.userID
);

}

localStorage.removeItem(
"currentUser"
);

window.location =
"login.html";

}

/* ------------------------------------------
   GET CURRENT USER
------------------------------------------ */

function getCurrentUser(){

const user =
localStorage.getItem(
"currentUser"
);

if(!user){

return null;

}

return JSON.parse(user);

}

/* ------------------------------------------
   CHECK LOGIN
------------------------------------------ */

function requireLogin(){

const user =
getCurrentUser();

if(!user){

window.location =
"login.html";

}

}

/* ------------------------------------------
   ROLE REDIRECTION
------------------------------------------ */

function redirectByRole(role){

switch(role){

case "ADMIN":

window.location =
"dashboard.html";
break;

case "NURSE":

window.location =
"dashboard.html";
break;

case "MIDWIFE":

window.location =
"dashboard.html";
break;

case "CHO":

window.location =
"dashboard.html";
break;

case "CHN":

window.location =
"dashboard.html";
break;

case "PA":

window.location =
"dashboard.html";
break;

case "LAB":

window.location =
"dashboard.html";
break;

case "PHARMACY":

window.location =
"dashboard.html";
break;

case "PUBLIC_HEALTH":

window.location =
"dashboard.html";
break;

default:

window.location =
"dashboard.html";

}

}


/* ------------------------------------------
   USER INFO
------------------------------------------ */

function displayUserInfo(){

const user =
getCurrentUser();

if(!user){

return;

}

const userName =
document.getElementById(
"userName"
);

const userRole =
document.getElementById(
"userRole"
);

if(userName){

userName.innerHTML =
user.fullName ||
user.name;

}

if(userRole){

userRole.innerHTML =
user.role;

}

}

/* ------------------------------------------
   SESSION CHECK
------------------------------------------ */

function isLoggedIn(){

const user =
localStorage.getItem(
"currentUser"
);

return !!user;

}

/* ------------------------------------------
   AUTO START
------------------------------------------ */

document.addEventListener(
"DOMContentLoaded",
()=>{

console.log(
"Auth System Loaded"
);

}
);