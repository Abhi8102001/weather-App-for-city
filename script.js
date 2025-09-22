const cityinput = document.querySelector('.city-input');
const searchbtn = document.querySelector('.search-btn');
const notfoundsection = document.querySelector('.not-found');
const searchcitysection = document.querySelector('.search-city');
const weatherinfosection = document.querySelector('.weather-info');
const countrytxt = document.querySelector('.country-txt');
const temptxt = document.querySelector('.temp-text'); // FIXED: .temp-text (not .temp-txt)
const conditiontxt = document.querySelector('.condition-txt'); // FIXED: missing "."
const humidityvaluetxt = document.querySelector('.humidity-value-txt');
const windvaluetxt = document.querySelector('.wind-value-txt');
const weathersummaryimg = document.querySelector('.weather-summary-img'); // FIXED: added "."
const currentdatetxt = document.querySelector('.current-date-txt'); // FIXED: added "."
const forecastitemscontainer = document.querySelector('.forecast-items-container');

const apikey = '841579db351c1bc326d70f0c6639220b';

// Search Button Click
searchbtn.addEventListener('click', () => {
    if (cityinput.value.trim() !== '') {
        updateweatherinfo(cityinput.value);
        cityinput.value = '';
        cityinput.blur();
    }
});

// Enter Key Event
cityinput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && cityinput.value.trim() !== '') { // FIXED: "Enter" case-sensitive
        updateweatherinfo(cityinput.value);
        cityinput.value = '';
        cityinput.blur();
    }
});

// Fetch Data Function (FIXED: template string + typo)
async function getfetchdata(endpoint, city) {
    const apiurl = `https://api.openweathermap.org/data/2.5/${endpoint}?q=${city}&appid=${apikey}&units=metric`;
    const response = await fetch(apiurl);
    return response.json();
}

// Weather Icons
function getweathericon(id) {
    if (id <= 232) return 'thunderstorm.svg';
    if (id <= 321) return 'drizzle.svg';
    if (id <= 531) return 'rain.svg';
    if (id <= 622) return 'snow.svg';
    if (id <= 781) return 'atmosphere.svg';
    if (id === 800) return 'clear.svg';
    return 'clouds.svg';
}

// Current Date
function getcurrentdate() {
    const currentdate = new Date();
    const options = {
        weekday: 'short',
        day: '2-digit',
        month: 'short',
    };
    return currentdate.toLocaleDateString('en-GB', options);
}

// Update Weather Info
async function updateweatherinfo(city) {
    const weatherdata = await getfetchdata('weather', city);

    if (weatherdata.cod !== 200) {
        showdisplaysection(notfoundsection);
        return;
    }

    console.log(weatherdata);

    const {
        name: country,
        main: { temp, humidity },
        weather: [{ id, main }],
        wind: { speed },
    } = weatherdata;

    countrytxt.textContent = country;
    temptxt.textContent = Math.round(temp) + '°C';
    conditiontxt.textContent = main;
    humidityvaluetxt.textContent = humidity + '%';
    windvaluetxt.textContent = speed + ' m/s';
    currentdatetxt.textContent = getcurrentdate();
    weathersummaryimg.src = `weather/${getweathericon(id)}`;
    await updateforecastsinfo(city);
    showdisplaysection(weatherinfosection);
}

// Update Forecast Info
async function updateforecastsinfo(city) {
    const forecastsdata = await getfetchdata('forecast', city);
    const timetaken = '12:00:00';
    const todaydate = new Date().toISOString().split('T')[0];

    forecastitemscontainer.innerHTML = '';

    forecastsdata.list.forEach(forecastweather => {
        if (forecastweather.dt_txt.includes(timetaken) && !forecastweather.dt_txt.includes(todaydate)) {
            updateforecastitems(forecastweather);
        }
    });
}

// Update Forecast Items
function updateforecastitems(weatherdata) {
    console.log(weatherdata);

    const {
        dt_txt: date,
        weather: [{ id }],
        main: { temp }
    } = weatherdata;

    const datetaken = new Date(date); // FIXED: "new Date" not "new date"
    const dateoption = {
        day: '2-digit',
        month: 'short',
    };
    const dateresult = datetaken.toLocaleDateString('en-US', dateoption);

    const forecastitem = `
        <div class="forecast-items">
            <h5 class="forecast-item-date regular-txt">${dateresult}</h5>
             <img src="weather/${getweathericon(id)}" class="forecast-items-img">
            <h5 class="forecast-items-temp">${Math.round(temp)}°C</h5>
        </div>`;
    forecastitemscontainer.insertAdjacentHTML('beforeend', forecastitem);
}
// Show Display Section
function showdisplaysection(section) {
    [weatherinfosection, searchcitysection, notfoundsection].forEach(s => s.style.display = 'none');
    section.style.display = 'flex';
}
