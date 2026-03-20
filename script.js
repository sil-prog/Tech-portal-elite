const apiKey="SUA_API_KEY";

async function buscarTempo(){
let cidade=document.getElementById("cidade").value;
let url=`https://api.openweathermap.org/data/2.5/weather?q=${cidade}&appid=${apiKey}&units=metric&lang=pt`;
let res=await fetch(url);
let dados=await res.json();
mostrarClima(dados);
buscarPrevisao(cidade);
}

function mostrarClima(dados){
let icone=dados.weather[0].icon;
document.getElementById("climaAtual").innerHTML=
`
<h2>${dados.name}</h2>
<img src="https://openweathermap.org/img/wn/${icone}@2x.png">
<h3>${dados.main.temp}°C</h3>
<p>${dados.weather[0].description}</p>
<div class="info">
<div class="card">💧<br>${dados.main.humidity}%</div>
<div class="card">🌡️<br>${dados.main.feels_like}°C</div>
<div class="card">💨<br>${dados.wind.speed} km/h</div>
</div>
`;
mudarFundo(dados.weather[0].main);
}

async function buscarPrevisao(cidade){
let url=`https://api.openweathermap.org/data/2.5/forecast?q=${cidade}&appid=${apiKey}&units=metric&lang=pt`;
let res=await fetch(url);
let dados=await res.json();
mostrarHoras(dados);
mostrarDias(dados);
criarGrafico(dados);
}

function mostrarHoras(dados){
let html="";
for(let i=0;i<8;i++){
let h=dados.list[i];
html+=`
<div class="hora">
<p>${h.dt_txt.slice(11,16)}</p>
<img src="https://openweathermap.org/img/wn/${h.weather[0].icon}.png">
<p>${h.main.temp}°</p>
</div>
`;
}
document.getElementById("horas").innerHTML=html;
}

function mostrarDias(dados){
let html="";
for(let i=0;i<5;i++){
let d=dados.list[i*8];
html+=`
<div class="dia">
<p>${new Date(d.dt_txt).toLocaleDateString()}</p>
<img src="https://openweathermap.org/img/wn/${d.weather[0].icon}.png">
<p>${d.main.temp}°</p>
</div>
`;
}
document.getElementById("previsao").innerHTML=html;
}

function criarGrafico(dados){
let labels=[]; let temps=[];
for(let i=0;i<8;i++){labels.push(dados.list[i].dt_txt.slice(11,16)); temps.push(dados.list[i].main.temp);}
new Chart(document.getElementById("grafico"),{
type:"line",
data:{labels:labels,datasets:[{label:"Temperatura °C",data:temps,borderColor:"#0077ff",backgroundColor:"rgba(0,119,255,0.2)",fill:true,tension:0.4}]},
options:{responsive:true,plugins:{legend:{display:false}}}
});
}

function localizacao(){
navigator.geolocation.getCurrentPosition(async function(pos){
let lat=pos.coords.latitude; let lon=pos.coords.longitude;
let url=`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric&lang=pt`;
let res=await fetch(url); let dados=await res.json();
mostrarClima(dados);
buscarPrevisao(dados.name);
});
}

function mudarFundo(clima){
const anim=document.querySelector('.clima-animado');
anim.style.display="block";
anim.querySelector('.sol').style.display="none";
anim.querySelector('.raios').style.display="none";
anim.querySelector('.nuvem1').style.display="none";
anim.querySelector('.nuvem2').style.display="none";
anim.querySelector('.chuva').style.display="none";
anim.querySelector('.neve').style.display="none";

if(clima=="Clear"){document.body.style.background="linear-gradient(135deg,#fceabb,#f8b500)"; anim.querySelector('.sol').style.display="block"; anim.querySelector('.raios').style.display="block";}
else if(clima=="Clouds"){document.body.style.background="linear-gradient(135deg,#bdc3c7,#2c3e50)"; anim.querySelector('.nuvem1').style.display="block"; anim.querySelector('.nuvem2').style.display="block";}
else if(clima=="Rain"){document.body.style.background="linear-gradient(135deg,#4b79a1,#283e51)"; anim.querySelector('.chuva').style.display="block";}
else if(clima=="Snow"){document.body.style.background="linear-gradient(135deg,#a1c4fd,#c2e9fb)"; anim.querySelector('.neve').style.display="block";}
else{document.body.style.background="linear-gradient(135deg,#4facfe,#00f2fe)";}
}

if(window.matchMedia("(prefers-color-scheme: dark)").matches){document.body.classList.add("dark");}