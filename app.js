"use strict";
const profiles=[
{id:1,name:"Aarohi",age:25,city:"Pune",gender:"Women",distance:4,interests:["Books","Travel"],intent:"Long-term relationship",bio:"Coffee, books and weekend hikes."},
{id:2,name:"Riya",age:27,city:"Mumbai",gender:"Women",distance:150,interests:["Music","Travel"],intent:"Getting to know people",bio:"Music, travel and good conversations."},
{id:3,name:"Meera",age:26,city:"Pune",gender:"Women",distance:8,interests:["Art","Fitness"],intent:"Casual dating",bio:"Art, nature and discovering new places."},
{id:4,name:"Arjun",age:29,city:"Pune",gender:"Men",distance:12,interests:["Fitness","Music"],intent:"Long-term relationship",bio:"Weekend runs and live music."},
{id:5,name:"Kabir",age:24,city:"Pune",gender:"Men",distance:6,interests:["Books","Art"],intent:"Getting to know people",bio:"Sketching and reading."},
{id:6,name:"Dev",age:28,city:"Pune",gender:"Non-binary people",distance:15,interests:["Travel","Art"],intent:"Long-term relationship",bio:"Exploring new places and ideas."}];
const screen=document.querySelector("#screen");
function load(key,fallback){try{return JSON.parse(localStorage.getItem("connect."+key))??fallback}catch{return fallback}}
function save(key,value){try{localStorage.setItem("connect."+key,JSON.stringify(value))}catch{alert("Local storage unavailable.")}}
let likes=load("likes",[]),passes=load("passes",[]);
function node(tag,text,cls){const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e}
function button(text,fn,cls){const b=node("button",text,cls);b.addEventListener("click",fn);return b}
function render(page){applyTheme();screen.replaceChildren();document.querySelectorAll("nav button").forEach(b=>{b.classList.toggle("active",b.dataset.page===page);b.setAttribute("aria-pressed",String(b.dataset.page===page))});
if(page==="Discover"){renderDiscovery()}
else if(page==="Likes"){screen.append(node("h2","Your likes"));const list=profiles.filter(p=>likes.includes(p.id));if(!list.length)screen.append(node("p","No likes yet."));list.forEach(p=>screen.append(node("div",p.name+", "+p.age,"item")))}
else if(page==="Matches"){renderMatches()}
else if(page==="Chat"){screen.append(node("h2",page),node("p","Real mutual matches and messaging require a backend. Coming in a later phase."))}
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
const gender=choice("Gender",["Prefer not to say","Woman","Man","Non-binary"],profile?.gender);gender.addEventListener("change",()=>applyTheme(gender.value));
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
function renderDiscovery(){
const account=load("profile",{} )||{};
const defaults={min:18,max:80,distance:200,gender:account.preference||"Everyone",interest:"Any",intent:"Any",city:""};
const f={...defaults,...load("filters",{})};
screen.append(node("h2","Discover"),node("p","Fictional profiles • sample distances, not GPS."));
const details=document.createElement("details");details.append(node("summary","Discovery filters"));const form=document.createElement("form");
function control(label,key,options){const l=node("label",label);const i=document.createElement(options?"select":"input");if(options){for(const v of options){const o=node("option",v);o.value=v;i.append(o)}}else{i.type=key==="city"?"text":"number";if(key!=="city"){i.min=key==="distance"?1:18;i.max=key==="distance"?500:120;i.required=true}}i.value=f[key];l.append(i);form.append(l);return i}
const min=control("Minimum age","min"),max=control("Maximum age","max"),dist=control("Maximum sample distance (km)","distance"),gender=control("Interested in","gender",["Everyone","Women","Men","Non-binary people"]),interest=control("Interest","interest",["Any","Books","Travel","Music","Art","Fitness"]),intent=control("Dating intention","intent",["Any","Long-term relationship","Getting to know people","Casual dating"]),city=control("City (optional)","city");
const apply=node("button","Apply filters","primary");apply.type="submit";form.append(apply);form.addEventListener("submit",e=>{e.preventDefault();if(+min.value>+max.value){alert("Minimum age must not exceed maximum age.");return}save("filters",{min:+min.value,max:+max.value,distance:+dist.value,gender:gender.value,interest:interest.value,intent:intent.value,city:city.value.trim()});render("Discover")});const reset=button("Reset filters",()=>{localStorage.removeItem("connect.filters");render("Discover")});reset.type="button";form.append(reset);details.append(form);screen.append(details);
const available=profiles.filter(p=>!likes.includes(p.id)&&!passes.includes(p.id)&&p.age>=f.min&&p.age<=f.max&&p.distance<=f.distance&&(f.gender==="Everyone"||p.gender===f.gender)&&(f.interest==="Any"||p.interests.includes(f.interest))&&(f.intent==="Any"||p.intent===f.intent)&&(!f.city||p.city.toLowerCase().includes(f.city.toLowerCase()))).sort((a,b)=>a.distance-b.distance);
screen.append(node("p",available.length+" matching demo profiles"));
const p=available[0];if(!p){screen.append(node("h2","No more matching profiles"),node("p","Try changing filters or resetting demo activity."),button("Undo last swipe",undoSwipe),button("Reset demo activity",()=>{likes=[];passes=[];save("likes",likes);save("passes",passes);save("matches",[]);save("history",[]);render("Discover")}));return}
const card=node("article","","profile");card.append(node("div","✧","avatar"),node("h2",p.name+", "+p.age),node("p",p.city+" · "+p.distance+" km (demo)"),node("p",p.bio),node("p",p.intent));const tags=node("div","","tags");p.interests.forEach(v=>tags.append(node("span",v)));card.append(tags);
const actions=node("div","","actions");actions.append(button("↙ Pass",()=>swipe(p,"pass",card)),button("✦ Spark",()=>swipe(p,"super",card)),button("❋ Like",()=>swipe(p,"like",card),"primary"));screen.append(card,actions,button("Undo last swipe",undoSwipe));let start=null;card.addEventListener("touchstart",e=>{start={x:e.changedTouches[0].clientX,y:e.changedTouches[0].clientY}},{passive:true});card.addEventListener("touchend",e=>{if(!start)return;const dx=e.changedTouches[0].clientX-start.x,dy=e.changedTouches[0].clientY-start.y;start=null;if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.5)swipe(p,dx>0?"like":"pass",card)},{passive:true});
}
const DAY=86400000;
let busy=false;
function swipe(p,kind,card){if(busy)return;const history=load("history",[]),today=new Date().toDateString();if(kind!=="pass"&&history.filter(h=>h.kind!=="pass"&&new Date(h.at).toDateString()===today).length>=10){alert("Demo daily limit: 10 likes.");return}if(kind==="super"&&history.some(h=>h.kind==="super"&&new Date(h.at).toDateString()===today)){alert("One demo Super Like per day.");return}busy=true;card.classList.add(kind==="pass"?"swipe-left":"swipe-right");setTimeout(()=>{const at=Date.now();history.push({id:p.id,kind,at});save("history",history);if(kind==="pass"){passes.push(p.id);save("passes",passes)}else{likes.push(p.id);save("likes",likes)}const matched=kind!=="pass"&&[1,3,4,6].includes(p.id);if(matched){const m=load("matches",[]);m.push({id:p.id,at,expires:at+DAY,extended:false});save("matches",m)}busy=false;render("Discover");if(matched){const d=document.createElement("dialog");d.append(node("h2","It's a Match!"),node("p","You and "+p.name+" matched in this simulation."),button("Keep discovering",()=>d.close()),button("View matches",()=>{d.close();render("Matches")},"primary"));d.addEventListener("close",()=>d.remove());document.body.append(d);d.showModal()}},220)}
function undoSwipe(){if(busy)return;const h=load("history",[]),last=h.pop();if(!last){alert("No swipe to undo.");return}likes=likes.filter(id=>id!==last.id);passes=passes.filter(id=>id!==last.id);save("likes",likes);save("passes",passes);save("history",h);save("matches",load("matches",[]).filter(m=>m.id!==last.id));render("Discover")}
let matchTimer;
function renderMatches(){clearInterval(matchTimer);screen.append(node("h2","Your demo matches"));const matches=load("matches",[]);if(!matches.length)screen.append(node("p","No matches yet."));const clocks=[];for(const m of matches){const p=profiles.find(p=>p.id===m.id);if(!p)continue;const item=node("article","","item"),clock=node("p","");item.append(node("h3",p.name+", "+p.age),clock);const extend=button("Extend 24 hours",()=>{if(m.extended||m.expires<=Date.now())return;m.extended=true;m.expires+=DAY;save("matches",matches);render("Matches")});item.append(extend,button("Unmatch",()=>{if(confirm("Remove this demo match?")){save("matches",matches.filter(v=>v.id!==m.id));render("Matches")}}));clocks.push(()=>{const left=Math.max(0,m.expires-Date.now()),mins=Math.ceil(left/60000);clock.textContent=left?"Expires in "+Math.floor(mins/60)+"h "+mins%60+"m":"Expired";extend.disabled=m.extended||!left});screen.append(item)}function tick(){if(!screen.querySelector(".item")||!document.querySelector('nav button[data-page="Matches"].active')){clearInterval(matchTimer);return}clocks.forEach(fn=>fn())}tick();if(clocks.length)matchTimer=setInterval(tick,1000);screen.append(node("h3","Swipe history"));for(const h of load("history",[]).slice().reverse()){const p=profiles.find(p=>p.id===h.id);if(p)screen.append(node("div",p.name+" · "+h.kind,"item"))}}
function applyTheme(gender){const p=load("profile",null);const g=gender??(load("active",false)?p?.gender:null);document.documentElement.dataset.theme=g==="Woman"?"pink":g==="Man"?"blue":"white"}
render("Profile");