const CACHE_NAME = "nhc-cache-v1";

const APP_FILES = [

"./",
"./index.html",
"./login.html",
"./dashboard.html",

"./style.css",

"./app.js",
"./auth.js",
"./database.js",

"./manifest.json",

"./logo.png",
"./hero.jpg"

];

/* INSTALL */

self.addEventListener(
"install",
(event)=>{

event.waitUntil(

caches.open(CACHE_NAME)

.then(cache=>{

return cache.addAll(APP_FILES);

})

);

self.skipWaiting();

}
);

/* ACTIVATE */

self.addEventListener(
"activate",
(event)=>{

event.waitUntil(

caches.keys()

.then(keys=>{

return Promise.all(

keys.map(key=>{

if(
key !== CACHE_NAME
){

return caches.delete(key);

}

})

);

})

);

self.clients.claim();

}
);

/* FETCH */

self.addEventListener(
"fetch",
(event)=>{

event.respondWith(

caches.match(
event.request
)

.then(cachedResponse=>{

if(cachedResponse){

return cachedResponse;

}

return fetch(
event.request
)

.then(networkResponse=>{

return caches.open(
CACHE_NAME
)

.then(cache=>{

cache.put(
event.request,
networkResponse.clone()
);

return networkResponse;

});

})

.catch(()=>{

if(
event.request.mode
=== "navigate"
){

return caches.match(
"./index.html"
);

}

});

})

);

});

/* BACKGROUND SYNC */

self.addEventListener(
"sync",
(event)=>{

if(
event.tag ===
"sync-records"
){

event.waitUntil(

syncPendingRecords()

);

}

});

async function syncPendingRecords(){

console.log(
"Background Sync Started"
);

}

/* PUSH NOTIFICATION */

self.addEventListener(
"push",
(event)=>{

const data =
event.data
? event.data.text()
: "New Notification";

self.registration
.showNotification(

"Nangodi Health Centre",

{
body:data,
icon:"logo.png"
}

);

});