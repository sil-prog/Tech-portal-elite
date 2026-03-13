const API_KEY="2b2b0c8d76e0451fad8a2e0b213bf531";

let page=1,currentCategory="technology",currentQuery="",loading=false;
const newsContainer=document.getElementById("news-container");
const loadMoreBtn=document.getElementById("load-more-btn");
const searchInput=document.getElementById("search-input");
const searchBtn=document.getElementById("search-btn");
const categories=document.querySelectorAll(".categories li");
const carouselTrack=document.querySelector(".carousel-track");
const prevBtn=document.querySelector(".carousel-btn.prev");
const nextBtn=document.querySelector(".carousel-btn.next");
const darkToggle=document.getElementById("dark-toggle");
const hamburger=document.getElementById("hamburger");
const navLinks=document.querySelector(".nav-links");
const overlay=document.getElementById("overlay");

let slides=[],currentSlide=0;

// Fetch notícias
async function fetchNews(category=currentCategory, query=currentQuery, pageNum=page){
  if(loading) return;
  loading=true;
  const url=query?`https://api.newapi.io/v1/news?q=${encodeURIComponent(query)}&category=${category}&page=${pageNum}&apiKey=${API_KEY}`
               :`https://api.newapi.io/v1/news?category=${category}&page=${pageNum}&apiKey=${API_KEY}`;
  try{
    const res=await fetch(url);
    const data=await res.json();
    if(!data.articles||data.articles.length===0){ loadMoreBtn.style.display="none"; loading=false; return; }
    if(pageNum===1){ newsContainer.innerHTML=""; carouselTrack.innerHTML=""; }
    displayNews(data.articles);
    displayCarousel(data.articles.slice(0,5));
    notifyNewArticles(data.articles.length);
  }catch(err){ console.error(err);}
  loading=false;
}

// Exibir notícias com placeholder animado
function displayNews(articles){
  articles.forEach(a=>{
    const card=document.createElement("div");
    card.className="news-card";
    card.innerHTML=`<img class="loading" loading="lazy" src="${a.urlToImage||'https://via.placeholder.com/300x180'}"><h2>${a.title}</h2><p>${a.description||''}</p><a href="${a.url}" target="_blank">Ler mais</a>`;
    newsContainer.appendChild(card);
    const img=card.querySelector("img");
    img.onload=()=>{ img.classList.remove("loading"); };
  });
}

// Carrossel
function displayCarousel(articles){
  slides=[]; carouselTrack.innerHTML="";
  articles.forEach(a=>{
    const slide=document.createElement("div");
    slide.className="carousel-slide";
    slide.innerHTML=`<img loading="lazy" src="${a.urlToImage||'https://via.placeholder.com/800x350'}"><h2>${a.title}</h2>`;
    carouselTrack.appendChild(slide); slides.push(slide);
  });
  updateCarousel();
}
function updateCarousel(){ 
  carouselTrack.style.transform=`translateX(-${currentSlide*100}%)`; 
  slides.forEach((s,i)=>s.classList.toggle("active",i===currentSlide));
}
prevBtn.addEventListener("click",()=>{currentSlide=(currentSlide-1+slides.length)%slides.length;updateCarousel();});
nextBtn.addEventListener("click",()=>{currentSlide=(currentSlide+1)%slides.length;updateCarousel();});
setInterval(()=>{nextBtn.click();},5000);

// Categorias
categories.forEach(c=>{c.addEventListener("click",()=>{categories.forEach(e=>e.classList.remove("active"));c.classList.add("active");currentCategory=c.dataset.category; page=1; fetchNews(); closeMenu();});});

// Buscar
searchBtn.addEventListener("click",()=>{currentQuery=searchInput.value.trim(); page=1; fetchNews(); closeMenu();});
searchInput.addEventListener("keypress",(e)=>{if(e.key==="Enter") searchBtn.click();});

// Carregar mais
loadMoreBtn.addEventListener("click",()=>{ page++; fetchNews(); });

// Dark mode
darkToggle.addEventListener("click",()=>{ document.body.classList.toggle("dark-mode"); });

// Menu hambúrguer com overlay
hamburger.addEventListener("click",()=>{ navLinks.classList.toggle("active"); overlay.style.display=navLinks.classList.contains("active")?"block":"none"; });
overlay.addEventListener("click",closeMenu);
function closeMenu(){ navLinks.classList.remove("active"); overlay.style.display="none"; }

// Notificações
function notifyNewArticles(count){ if(count>0 && "Notification" in window && Notification.permission==="granted"){ new Notification("TechPortal Elite",{body:`${count} novas notícias carregadas!`}); } }
if("Notification" in window && Notification.permission!=="granted"){ Notification.requestPermission(); }

// Parallax suave
window.addEventListener("scroll",()=>{ document.querySelectorAll(".news-card").forEach(c=>{const rect=c.getBoundingClientRect(); const offset=window.innerHeight-rect.top; if(offset>0) c.style.transform=`translateY(${offset*0.07}px)`; });});

// Pré-carregamento automático
window.addEventListener("scroll",()=>{if(window.innerHeight+window.scrollY>=document.body.offsetHeight-500){ page++; fetchNews(); }});

// Carregar inicial
fetchNews();