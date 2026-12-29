const form = document.querySelector('form');
const statusLine = document.querySelector('#status');
const places = document.querySelector('#places');
let weather = null, city, request = 0;
function condition(code) {
  if (code === 0) return 'Céu limpo';
  if (code <= 2) return 'Poucas nuvens';
  if (code === 3) return 'Nublado';
  if (code <= 48) return 'Neblina';
  if (code <= 57) return 'Garoa';
  if (code >= 95) return 'Trovoadas';
  if ((code >= 71 && code <= 77) || code >= 85) return 'Neve';
  return 'Chuva';
}
async function getJSON(url) {
  const response = await fetch(url, {signal: AbortSignal.timeout(12000)});
  if (!response.ok) throw Error();
  return response.json();
}
async function refreshWeather() {
  if (!city) return;
  const id = ++request;
  statusLine.textContent = city.label + ' · Atualizando…';
  try {
    const {current} = await getJSON('https://api.open-meteo.com/v1/forecast?latitude=' +
      city.latitude + '&longitude=' + city.longitude + '&current=temperature_2m,weather_code,is_day');
    if (id !== request) return;
    if (!Number.isFinite(current.temperature_2m) || !Number.isInteger(current.weather_code)) throw Error();
    weather = {temp:Math.round(current.temperature_2m), code:current.weather_code, night:current.is_day===0};
    statusLine.textContent = city.label + ' · ' + condition(weather.code);
  } catch {
    if (id !== request) return;
    weather = null;
    statusLine.textContent = city.label + ' · Clima indisponível. Tente novamente.';
  }
  render();
}
form.onsubmit = async event => {
  event.preventDefault();
  const name = form.elements.city.value.trim();
  if (!name) return;
  places.replaceChildren();
  statusLine.textContent = 'Buscando cidade…';
  try {
    const {results=[]} = await getJSON('https://geocoding-api.open-meteo.com/v1/search?language=pt&count=6&name='+encodeURIComponent(name));
    statusLine.textContent = results.length ? 'Escolha a cidade' : 'Cidade não encontrada.';
    places.replaceChildren(...results.map(({name,admin1,country,latitude,longitude})=>{
      const button=document.createElement('button');
      const label=[name,admin1,country].filter(Boolean).join(', ');
      button.textContent=label;
      button.onclick=()=>{
        city={label,latitude,longitude};
        weather=null;
        places.replaceChildren();
        try {localStorage.setItem('lch-city',JSON.stringify(city))} catch {}
        refreshWeather();
      };
      return button;
    }));
  } catch { statusLine.textContent='Não consegui buscar a cidade. Confira a conexão.'; }
};
try { city=JSON.parse(localStorage.getItem('lch-city')); } catch {}
setInterval(refreshWeather,900000);
window.addEventListener('online',refreshWeather);
function skyState(time){
  const value=document.querySelector('#sky').value;
  const hour=Number(time.slice(0,2));
  if(value==='auto') return {night:weather?.night ?? (hour<6||hour>=18),code:weather?.code};
  return {night:value.startsWith('n'),code:Number(value.slice(1))};
}
function drawPanel(ctx,time) {
  ctx.save();
  ctx.resetTransform();
  ctx.fillStyle='#482e46';
  ctx.fillRect(0,0,240,33);
  ctx.fillStyle='#fff1cc';
  ctx.font='bold 24px monospace';
  ctx.fillText(time,9,25);
  ctx.textAlign='right';
  ctx.font='bold 21px monospace';
  ctx.fillText(weather ? weather.temp+'°C' : '--°C',232,24);
  const {code,night}=skyState(time);
  const pixel=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(115+x,y,w,h)};
  if (code===undefined) {
    ctx.fillStyle="#ffdf99";
    ctx.fillText("?",129,24);
    ctx.restore();
    return;
  }
  if (code<=2) {

    pixel(3,6,12,16,'#ffd368');pixel(0,9,18,10,'#ffd368');
    if(night) pixel(7,5,12,12,'#482e46');
  }
  if (code!==0) {
    pixel(11,10,13,11,'#fff1cc');pixel(5,15,25,7,'#fff1cc');
    if(code>=51) for(const x of [8,16,24]) pixel(x,24,3,4,'#85dafa');
    if(code>=45 && code<=48) pixel(6,25,22,2,'#fff1cc');
  }
  ctx.restore();
}
