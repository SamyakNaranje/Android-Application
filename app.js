"use strict";
const profiles=[{id:1,name:"Aarohi",age:25,city:"Pune",bio:"Coffee, books and weekend hikes."},{id:2,name:"Riya",age:27,city:"Mumbai",bio:"Music, travel and good conversations."},{id:3,name:"Meera",age:26,city:"Pune",bio:"Art, nature and discovering new places."}];
const screen=document.querySelector("#screen");
function load(key,fallback){try{return JSON.parse(localStorage.getItem("connect."+key))??fallback}catch{return fallback}}
function save(key,value){try{localStorage.setItem("connect."+key,JSON.stringify(value))}catch{alert("Local storage unavailable.")}}
let likes=load("likes",[]),passes=load("passes",[]);
function node(tag,text,cls){const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e}
function button(text,fn,cls){const b=node("button",text,cls);b.addEventListener("click",fn);return b}
function render(page){screen.replaceChildren();document.querySelectorAll("nav button").forEach(b=>{b.classList.toggle("active",b.dataset.page===page);b.setAttribute("aria-pressed",String(b.dataset.page===page))});
if(page==="Discover"){const p=profiles.find(p=>!likes.includes(p.id)&&!passes.includes(p.id));if(!p){screen.append(node("h2","You're all caught up"),button("Reset demo",()=>{likes=[];passes=[];save("likes",likes);save("passes",passes);render(page)}));return}const card=node("article","","profile");card.append(node("div","♡","avatar"),node("h2",p.name+", "+p.age),node("p",p.city),node("p",p.bio));const actions=node("div","","actions");actions.append(button("✕ Pass",()=>{passes.push(p.id);save("passes",passes);render(page)}),button("♡ Like",()=>{likes.push(p.id);save("likes",likes);render(page)},"primary"));screen.append(card,actions)}
else if(page==="Likes"){screen.append(node("h2","Your likes"));const list=profiles.filter(p=>likes.includes(p.id));if(!list.length)screen.append(node("p","No likes yet."));list.forEach(p=>screen.append(node("div",p.name+", "+p.age,"item")))}
else if(page==="Matches"||page==="Chat"){screen.append(node("h2",page),node("p","Real mutual matches and messaging require a backend. Coming in a later phase."))}
else{screen.append(node("h2","Your demo profile"));const label=node("label","Display name");const input=document.createElement("input");input.maxLength=60;input.value=load("name","");label.append(input);screen.append(label,button("Save profile",()=>{save("name",input.value.trim());screen.append(node("p","Saved on this device."))},"primary"))}}
document.querySelectorAll("nav button").forEach(b=>b.addEventListener("click",()=>render(b.dataset.page)));render("Discover");