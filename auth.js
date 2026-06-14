/* ==========================================
NANGODI HEALTH CENTRE
AUTHENTICATION SYSTEM
========================================== */

const API_URL =
“https://script.google.com/macros/s/AKfycbyVdl44SaZgzk5NZ0hA3Y2MkG_HDKXZQCsmlxbWsKww2HMjI99JSTmMVEoJwJStgL-zXw/exec”;

/* ==========================================
STARTUP
========================================== */

document.addEventListener(
“DOMContentLoaded”,
()=>{

const loginForm =
document.getElementById(
“loginForm”
);

if(loginForm){

loginForm.addEventListener(
“submit”,
loginUser
);

}

console.log(
“Auth System Loaded”
);

}
);

/* ==========================================
LOGIN
========================================== */

async function loginUser(event){

event.preventDefault();

const userID =
document.getElementById(
“userID”
).value.trim();

const password =
document.getElementById(
“password”
).value.trim();

const statusBox =
document.getElementById(
“loginStatus”
);

if(
!userID ||
!password
){

statusBox.innerHTML =
“Please enter User ID and Password.”;

statusBox.style.color =
“red”;

return;

}

try{

statusBox.innerHTML =
“Authenticating…”;

statusBox.style.color =
“green”;

const url =

API_URL +

“?action=login” +

“&userID=” +
encodeURIComponent(userID) +

“&password=” +
encodeURIComponent(password);

const response =
await fetch(url);

const data =
await response.json();

console.log(data);

if(data.success){

const user =
data.user;

/* SAVE SESSION */

localStorage.setItem(

“currentUser”,

JSON.stringify(user)

);

/* CACHE USER */

if(
typeof updateRecord ===
“function”
){

await updateRecord(
“users”,
{
userID:
user.userID,

fullName:
user.fullName,

role:
user.role,

password:
password
}
);

}

/* AUDIT */

if(
typeof loginAudit ===
“function”
){

await loginAudit(
user.userID
);

}

/* SUCCESS */

statusBox.innerHTML =
“Login successful.”;

statusBox.style.color =
“green”;

/* REDIRECT */

redirectByRole(
user.role
);

return;

}

/* FAILED */

statusBox.innerHTML =
“Invalid credentials.”;

statusBox.style.color =
“red”;

}
catch(error){

console.error(
“LOGIN ERROR:”,
error
);

statusBox.innerHTML =
“Server unavailable.”;

statusBox.style.color =
“red”;

alert(
“LOGIN ERROR\n\n” +
error.message
);

}

}

/* ==========================================
OFFLINE LOGIN
========================================== */

async function offlineLogin(
userID,
password
){

const statusBox =
document.getElementById(
“loginStatus”
);

try{

const user =
await getRecord(
“users”,
userID
);

if(!user){

statusBox.innerHTML =
“No cached account found.”;

statusBox.style.color =
“red”;

return;

}

if(
user.password !==
password
){

statusBox.innerHTML =
“Incorrect password.”;

statusBox.style.color =
“red”;

return;

}

localStorage.setItem(
“currentUser”,
JSON.stringify(user)
);

if(
typeof loginAudit ===
“function”
){

await loginAudit(
user.userID
);

}

redirectByRole(
user.role
);

}
catch(error){

console.error(error);

statusBox.innerHTML =
“Offline login failed.”;

statusBox.style.color =
“red”;

}

}

/* ==========================================
LOGOUT
========================================== */

async function logout(){

try{

const user =
getCurrentUser();

if(
user &&
typeof logoutAudit ===
“function”
){

await logoutAudit(
user.userID
);

}

}
catch(error){

console.error(error);

}

localStorage.removeItem(
“currentUser”
);

window.location =
“login.html”;

}

/* ==========================================
CURRENT USER
========================================== */

function getCurrentUser(){

const user =
localStorage.getItem(
“currentUser”
);

if(!user){

return null;

}

return JSON.parse(user);

}

/* ==========================================
REQUIRE LOGIN
========================================== */

function requireLogin(){

const user =
getCurrentUser();

if(!user){

window.location =
“login.html”;

}

}

/* ==========================================
SESSION CHECK
========================================== */

function isLoggedIn(){

return !!localStorage.getItem(
“currentUser”
);

}

/* ==========================================
DISPLAY USER
========================================== */

function displayUserInfo(){

const user =
getCurrentUser();

if(!user){

return;

}

const userName =
document.getElementById(
“userName”
);

const userRole =
document.getElementById(
“userRole”
);

if(userName){

userName.innerHTML =

user.fullName ||
“Unknown User”;

}

if(userRole){

userRole.innerHTML =

user.role ||
“Unknown Role”;

}

}

/* ==========================================
ROLE REDIRECTION
========================================== */

function redirectByRole(role){

window.location =
“dashboard.html”;

}