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
else{renderAccount()}}
document.querySelectorAll("nav button").forEach(b=>b.addEventListener("click",()=>render(b.dataset.page)));
function renderAccount(){
const profile=load("profile",null),active=load("active",false);
screen.append(node("h2",active&&profile?"Edit your profile":profile?"Welcome back":"Create your demo profile"),node("p","Use fictional details only. This is not secure authentication."));
if(profile&&!active){screen.append(button("Continue as "+profile.name,()=>{save("active",true);render("Profile")},"primary"),button("Reset local profile",()=>{if(confirm("Delete local profile?")){localStorage.removeItem("connect.profile");render("Profile")}}));return}
const form=document.createElement("form");
function field(label,type,value,required=true){const l=node("label",label),i=document.createElement("input");i.type=type;i.value=value||"";i.required=required;l.append(i);form.append(l);return i}
function choice(label,options,value){const l=node("label",label),i=document.createElement("select");for(const v of options){const o=node("option",v);o.value=v;i.append(o)}i.value=options.includes(value)?value:options[0];l.append(i);form.append(l);return i}
const name=field("Display name","text",profile?.name||load("name",""));name.maxLength=60;
const dob=field("Date of birth (18+)","date",profile?.dob);
const city=field("City","text",profile?.city);city.maxLength=80;
const gender=choice("Gender",["Prefer not to say","Woman","Man","Non-binary"],profile?.gender);
const preference=choice("Interested in",["Everyone","Women","Men","Non-binary people"],profile?.preference);
const intent=choice("Dating intention",["Getting to know people","Long-term relationship","Casual dating"],profile?.intent);
const bio=field("About me","text",profile?.bio,false);bio.maxLength=300;
let photo=profile?.photo||"";const preview=document.createElement("img");preview.className="photo-preview";preview.alt="Local profile photo";preview.hidden=!photo;if(photo)preview.src=photo;form.append(preview);
const upload=field("Demo photo (JPEG, PNG, WebP; max 1 MB)","file","",false);upload.accept="image/jpeg,image/png,image/webp";
let reading=false;upload.addEventListener("change",()=>{const f=upload.files[0];if(!f)return;if(!["image/jpeg","image/png","image/webp"].includes(f.type)||f.size>1048576){upload.value="";alert("Choose a supported image under 1 MB.");return}reading=true;const reader=new FileReader();reader.onload=()=>{photo=String(reader.result);preview.src=photo;preview.hidden=false;reading=false};reader.onerror=()=>{reading=false;alert("Photo could not be read.")};reader.readAsDataURL(f)});
form.append(button("Remove photo",()=>{photo="";preview.hidden=true;upload.value=""}));form.lastChild.type="button";
const consent=document.createElement("input");consent.type="checkbox";consent.required=true;consent.checked=!!profile;const cl=node("label","I am 18 or older and understand this is a local demo.");cl.prepend(consent);form.append(cl);
const submit=node("button",profile?"Save changes":"Create demo account","primary");submit.type="submit";form.append(submit);
form.addEventListener("submit",e=>{e.preventDefault();if(reading)return;const now=new Date(),birth=new Date(dob.value+"T00:00:00");let age=now.getFullYear()-birth.getFullYear();if(now.getMonth()<birth.getMonth()||(now.getMonth()===birth.getMonth()&&now.getDate()<birth.getDate()))age--;if(!Number.isFinite(age)||age<18||age>120||!name.value.trim()||!city.value.trim()){alert("Enter valid details and an age of 18 or older.");return}save("profile",{name:name.value.trim(),dob:dob.value,city:city.value.trim(),gender:gender.value,preference:preference.value,intent:intent.value,bio:bio.value.trim(),photo});save("active",true);render("Discover")});screen.append(form);
if(active)screen.append(button("Sign out of demo",()=>{save("active",false);render("Profile")}));
}
render("Profile");