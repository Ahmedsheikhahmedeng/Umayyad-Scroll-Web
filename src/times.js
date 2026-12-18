import {ui} from './locale.js';
import { Coordinates, CalculationMethod, PrayerTimes } from 'adhan';

export function startClock() {
  const location = new Coordinates(33.5114,36.3067);
  const method = CalculationMethod.MuslimWorldLeague();
  const damascus = {timeZone:'Asia/Damascus'};
  const clock = new Intl.DateTimeFormat(ui.locale,{...damascus, hour:'2-digit', minute:'2-digit',hourCycle:'h23'});
  const calendar = new Intl.DateTimeFormat('en-CA',{...damascus, year:'numeric',month:'numeric',day:'numeric'});
  const longDate = new Intl.DateTimeFormat(ui.locale,{day:'numeric',month:'long',year:'numeric',weekday:'long'});
  const values = ['fajr','sunrise','dhuhr','asr','maghrib','isha'];
  const prayerKeys=values.filter(key=>key!=='sunrise');
  const dates = document.querySelectorAll('.schedule div');
  const localTime = document.querySelector('.time-now .now');
  const link = document.querySelector('.clock');
  const timetable = link.getAttribute('href');
  const prayerName = link.querySelector('.prayer-name');
  const prayerTime = link.querySelector('time');
  const todayButton = document.querySelector('.today');
  const countdown = document.querySelector('.countdown');
  const dateLabel = document.querySelector('#date-label');
  const requested=Number(new URLSearchParams(window.location.search).get('day'));
  let offset=Number.isInteger(requested) && Math.abs(requested)<36525 ? requested : 0;
  let lastMinute, followNext=false;

  function update(force=false) {
    const now = new Date();
    const minute = Math.floor(+now / 60000);
    if (!force && lastMinute === minute) return;
    lastMinute = minute;
    // The library takes local calendar fields. Supply the calendar day in Damascus,
    // then format its UTC instants in Damascus regardless of the visitor's timezone.
    const {year,month,day}=Object.fromEntries(calendar.formatToParts(now).map(x=>[x.type,+x.value]));
    const localDate = delta => new Date(year, month-1, day+delta,12);
    const schedule = delta => new PrayerTimes(location,localDate(delta),method);
    const today = schedule(0);
    const tomorrow = now >= today.isha;
    const next = prayerKeys.find(key=>now < today[key]) || 'fajr';
    const upcoming = tomorrow ? schedule(1).fajr : today[next];
    const name = ui.prayers[values.indexOf(next)];
    const time = clock.format(upcoming);
    link.classList.toggle('night',now < today.sunrise || now >= today.maghrib);
    prayerName.textContent = name;
    prayerTime.textContent = time;
    prayerTime.dateTime = upcoming.toISOString();
    if(!dates.length){
      link.href = tomorrow ? timetable.replace('#','?day=1#') : timetable;
      return;
    }
    if(followNext) offset = Number(tomorrow);
    localTime.textContent = clock.format(now);
    const minutes = Math.ceil((upcoming-now)/60000);
    const hours = Math.floor(minutes/60);
    countdown.textContent = ui.remaining(name,hours,minutes%60);
    dateLabel.textContent=longDate.format(localDate(offset));
    todayButton.hidden = !offset;
    todayButton.dataset.offset=String(offset);
    const selected=offset ? schedule(offset) : today;
    dates.forEach((el,i)=>{
      el.querySelector('dd').textContent = clock.format(selected[values[i]]);
      const active = next===values[i] && offset===Number(tomorrow);
      el.classList.toggle('current',active);
      if (active) el.setAttribute('aria-current','time');
      else el.removeAttribute('aria-current');
    });
  }
  // Open the day containing the next prayer even if a different date was selected.
  if(dates.length) link.addEventListener('click',event=>{
    if(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    followNext=true;
    update(true);
  },{capture:true});
  for(const el of document.querySelectorAll('[data-day],.today')){
    el.addEventListener('click',()=>{
      followNext=false;
      offset = el.dataset.day ? offset+Number(el.dataset.day) : 0;
      if(el===todayButton) document.querySelector('[data-day="1"]').focus();
      update(true);
    });
  }
  update();
  const interval=setInterval(update, 1000);
  document.addEventListener('visibilitychange',()=>update());
  return ()=>clearInterval(interval);
}
