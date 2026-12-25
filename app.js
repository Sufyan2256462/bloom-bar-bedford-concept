const PRODUCTS=[
{id:1,name:"Journey-Home Bouquet",cat:"bouquets",price:28,img:"assets/bouquet-coral.jpg",desc:"Coral roses and magenta dahlias, hand-tied for the evening train home.",alt:"AI-generated concept photo of a coral and magenta bouquet"},
{id:2,name:"Pink Rose Hand-Tie",cat:"bouquets",price:32,img:"assets/bouquet-pink.jpg",desc:"Soft pink and burgundy roses with seasonal foliage and plum ribbon.",alt:"AI-generated concept photo of a pink rose bouquet in a vase"},
{id:3,name:"Sunshine Seasonal Bunch",cat:"occasions",price:26,img:"assets/bouquet-sunflower.jpg",desc:"Sunflowers and orange seasonal blooms for birthdays and thank-yous.",alt:"AI-generated concept photo of a sunflower bouquet in a vase"},
{id:4,name:"Lilac & White Occasion Bouquet",cat:"occasions",price:34,img:"assets/bouquet-lilac.jpg",desc:"White hydrangea and lilac tones for anniversaries and celebrations.",alt:"AI-generated concept photo of a white and lilac bouquet in a vase"},
{id:5,name:"Local Makers Gift Box",cat:"gifts",price:24,img:"assets/gift-posy.jpg",desc:"A small posy with locally made gift ideas, boxed with plum ribbon.",alt:"AI-generated concept photo of a gift box and small posy"},
{id:6,name:"Candle & Self-Care Set",cat:"gifts",price:22,img:"assets/gift-candle.jpg",desc:"Candle, perfume and skincare-style treats from local makers.",alt:"AI-generated concept photo of a candle, perfume and skincare jar"}];
const $=s=>document.querySelector(s);
let filter="all",query="",cart=JSON.parse(localStorage.getItem("bb-cart")||"{}"),wish=new Set(JSON.parse(localStorage.getItem("bb-wish")||"[]"));
const money=n=>"£"+n.toFixed(2);
function toast(m){const t=$("#toast");t.textContent=m;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2200)}
function save(){localStorage.setItem("bb-cart",JSON.stringify(cart));localStorage.setItem("bb-wish",JSON.stringify([...wish]));
$("#cartCount").textContent=Object.values(cart).reduce((a,b)=>a+b,0);$("#wishCount").textContent=wish.size}
function render(){const items=PRODUCTS.filter(p=>(filter==="all"||p.cat===filter)&&(p.name+" "+p.desc+" "+p.cat).toLowerCase().includes(query));
$("#grid").innerHTML=items.map(p=>`<article class="card"><img src="${p.img}" alt="${p.alt}" data-view="${p.id}" tabindex="0" role="button" aria-label="View ${p.name}">
<div class="card-body"><span class="tag">${p.cat}</span><h3>${p.name}</h3><p>${p.desc}</p>
<div class="price-row"><span class="price">${money(p.price)}<small>demo price</small></span>
<span class="card-actions"><button class="heart ${wish.has(p.id)?"on":""}" data-wish="${p.id}" aria-label="Toggle wishlist for ${p.name}">${wish.has(p.id)?"♥":"♡"}</button>
<button class="add" data-add="${p.id}">Add</button></span></div></div></article>`).join("");
$("#empty").hidden=items.length>0;save()}
document.addEventListener("click",e=>{
const add=e.target.closest("[data-add]"),w=e.target.closest("[data-wish]"),v=e.target.closest("[data-view]");
if(add){cart[add.dataset.add]=(cart[add.dataset.add]||0)+1;render();toast("Added to demo basket ✿")}
if(w){const id=+w.dataset.wish;wish.has(id)?wish.delete(id):wish.add(id);render();toast(wish.has(id)?"Saved to wishlist":"Removed from wishlist")}
if(v)openModal(+v.dataset.view);
const q=e.target.closest("[data-qty]");if(q){const[id,d]=q.dataset.qty.split(":");cart[id]=(cart[id]||0)+ +d;if(cart[id]<=0)delete cart[id];render();openDrawer("cart")}
const r=e.target.closest("[data-remove-wish]");if(r){wish.delete(+r.dataset.removeWish);render();openDrawer("wish")}
if(e.target.id==="demoCheckout"){$("#drawerBody").innerHTML="<p><strong>Demo checkout complete.</strong></p><p>No payment was taken and no order was sent — this concept shows how pre-ordering could work.</p>";$("#drawerFoot").innerHTML="";cart={};save()}
});
document.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.dataset?.view)openModal(+e.target.dataset.view);if(e.key==="Escape")closeDrawer()});
$("#search").addEventListener("input",e=>{query=e.target.value.trim().toLowerCase();render()});
document.querySelectorAll("[data-filter]").forEach(b=>b.onclick=()=>{filter=b.dataset.filter;document.querySelectorAll("[data-filter]").forEach(x=>x.classList.toggle("active",x===b));render()});
function openModal(id){const p=PRODUCTS.find(x=>x.id===id);$("#modalBody").innerHTML=`<img src="${p.img}" alt="${p.alt}"><div class="modal-text"><span class="tag">${p.cat}</span><h2>${p.name}</h2><p>${p.desc}</p><p class="price">${money(p.price)} <small>demo price · AI-generated concept imagery</small></p><button class="add" data-add="${p.id}">Add to demo basket</button></div>`;$("#modal").showModal()}
$("#closeModal").onclick=()=>$("#modal").close();
function openDrawer(kind){const d=$("#drawer");d.classList.add("open");d.setAttribute("aria-hidden","false");$("#overlay").hidden=false;
if(kind==="wish"){$("#drawerTitle").textContent="Wishlist";const items=PRODUCTS.filter(p=>wish.has(p.id));
$("#drawerBody").innerHTML=items.length?items.map(p=>`<div class="line"><img src="${p.img}" alt=""><div><strong>${p.name}</strong><br>${money(p.price)} demo</div><button data-remove-wish="${p.id}" aria-label="Remove ${p.name}">✕</button></div>`).join(""):"<p>Your wishlist is empty. Tap ♡ on a bouquet.</p>";$("#drawerFoot").innerHTML="";return}
$("#drawerTitle").textContent="Demo basket";const lines=Object.entries(cart).map(([id,q])=>({p:PRODUCTS.find(x=>x.id==id),q}));
$("#drawerBody").innerHTML=lines.length?lines.map(({p,q})=>`<div class="line"><img src="${p.img}" alt=""><div><strong>${p.name}</strong><br>${money(p.price*q)} demo</div><span class="qty"><button data-qty="${p.id}:-1" aria-label="Decrease">−</button> ${q} <button data-qty="${p.id}:1" aria-label="Increase">+</button></span></div>`).join(""):"<p>Your demo basket is empty.</p>";
const total=lines.reduce((a,{p,q})=>a+p.price*q,0);
$("#drawerFoot").innerHTML=lines.length?`<p><strong>Demo total: ${money(total)}</strong><br><small>No real payment — concept checkout only.</small></p><button class="btn primary" id="demoCheckout">Demo checkout</button>`:""}
function closeDrawer(){$("#drawer").classList.remove("open");$("#drawer").setAttribute("aria-hidden","true");$("#overlay").hidden=true}
$("#cartBtn").onclick=()=>openDrawer("cart");$("#wishBtn").onclick=()=>openDrawer("wish");$("#closeDrawer").onclick=closeDrawer;$("#overlay").onclick=closeDrawer;
const toggle=document.querySelector(".nav-toggle");toggle.onclick=()=>{const n=$("#nav");const open=n.classList.toggle("open");toggle.setAttribute("aria-expanded",open)};
$("#contactForm").addEventListener("submit",e=>{e.preventDefault();const f=new FormData(e.target),msg=$("#formMsg");
const name=(f.get("name")||"").trim(),email=(f.get("email")||"").trim(),message=(f.get("message")||"").trim();
if(!name||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)||message.length<5){msg.textContent="Please add your name, a valid email and a short message.";msg.style.color="#b3261e";return}
msg.textContent=`Thanks ${name} — demo enquiry validated. Nothing was sent; email bloombarbedford@gmail.com to reach the real business.`;msg.style.color="#3f6b35";e.target.reset()});
render();
