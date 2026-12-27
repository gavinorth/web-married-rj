const wedding = new Date('2026-12-10T08:00:00+08:00')
const deadline = new Date('2026-12-01T23:59:59+08:00')
const get = selector => document.querySelector(selector)
const format = (date, options = {}) => date.toLocaleDateString('id-ID', {
  timeZone:'Asia/Makassar', day:'numeric', month:'long', year:'numeric', ...options
})
document.querySelectorAll('[data-date]').forEach(el => el.textContent = format(wedding))
get('#day').textContent = format(wedding, {weekday:'long'})
get('#deadline').textContent = Date.now() <= deadline
  ? 'Mohon konfirmasi paling lambat ' + format(deadline) + '.'
  : 'Batas konfirmasi telah lewat. Silakan hubungi mempelai secara langsung.'
const guest = new URLSearchParams(location.search).get('to')?.trim()
if (guest) get('#guest').textContent = guest.slice(0,80)

let timeout
function tick(){
  clearTimeout(timeout)
  const seconds = Math.ceil((wedding - Date.now()) / 1000)
  const timer = get('#timer')
  timer.hidden = seconds <= 0
  if (timer.hidden || document.hidden) return
  timer.textContent = Math.floor(seconds/86400)+' hari · '+Math.floor(seconds/3600)%24+
    ' jam · '+Math.floor(seconds/60)%60+' menit · '+seconds%60+' detik'
  timeout = setTimeout(tick,1000)
}
tick()
document.addEventListener('visibilitychange',tick)

const form = get('form')
const fields = form.elements
const message = get('#message')
const copy = get('#copy')
form.oninput = () => {
  fields.qty.disabled = fields.attendance.selectedIndex === 1
  fields.qty.parentElement.hidden = fields.qty.disabled
  message.hidden = copy.hidden = true
}
form.onsubmit = async event => {
  event.preventDefault()
  const status = fields.qty.disabled ? 'Tidak hadir' : 'Hadir ('+fields.qty.value+' orang)'
  message.value = ['RSVP Romeo & Juliet · '+format(wedding),fields.guest.value.trim(),status,fields.wish.value.trim()].join('\n').trim()
  message.hidden = copy.hidden = false
  if (navigator.share) {
    try { await navigator.share({text:message.value}); return }
    catch(error){ if(error.name === 'AbortError') return }
  }
  message.select()
}
function enableCopy(button, value){
  const caption = button.querySelector("span") || button
  const label = caption.textContent
  let reset
  button.onclick = async () => {
    try {
      await navigator.clipboard.writeText(value())
      caption.textContent = 'Tersalin!'
    } catch {
      if(button === copy) message.select()
      else window.prompt('Salin nomor berikut',value())
      caption.textContent = 'Salin secara manual'
    }
    clearTimeout(reset)
    reset = setTimeout(()=>caption.textContent = label,2200)
  }
}
enableCopy(copy,()=>message.value)
document.querySelectorAll('[data-copy]').forEach(btn=>enableCopy(btn,()=>btn.dataset.copy))

const modal = get('dialog')
const pictures = [...document.querySelectorAll('.photos img')]
const preview = get('dialog img')
const [closePhoto,prevPhoto,nextPhoto] = modal.querySelectorAll('button')
let current = 0
function showPhoto(index){
  current = (index + pictures.length) % pictures.length
  preview.src = pictures[current].src
  preview.alt = pictures[current].alt
  get('dialog output').textContent = preview.alt+'  ·  '+(current+1)+' / '+pictures.length
  if(!modal.open) modal.showModal()
}
pictures.forEach((img,i)=>img.parentElement.onclick = ()=>showPhoto(i))
closePhoto.onclick = ()=>modal.close()
prevPhoto.onclick = ()=>showPhoto(current-1)
nextPhoto.onclick = ()=>showPhoto(current+1)
modal.onclick = e=>{ if(e.target === modal) modal.close() }
modal.onkeydown = e=>{
  if(e.key === 'ArrowLeft') prevPhoto.click()
  if(e.key === 'ArrowRight') nextPhoto.click()
}
let start
preview.ontouchstart = e=>start = e.touches[0]
preview.ontouchend = e=>{
  if(!start || e.touches.length) return
  const end = e.changedTouches[0]
  const dx = end.clientX-start.clientX
  if(Math.abs(dx)>Math.max(45,Math.abs(end.clientY-start.clientY))) showPhoto(current+(dx<0?1:-1))
  start = null
}

if ('IntersectionObserver' in window){
  const nav = get('nav')
  const navVisibility = new IntersectionObserver(([entry])=>{
    nav.classList.toggle('docked', !entry.isIntersecting || entry.intersectionRatio < .45)
  }, {threshold:[0,.45]})
  navVisibility.observe(get('#hero'))
  const reveal = new IntersectionObserver(entries=>{
    for(const entry of entries) if(entry.isIntersecting){
      entry.target.classList.add('seen')
      reveal.unobserve(entry.target)
    }
  },{rootMargin:'0px 0px -16px'})
  document.querySelectorAll('section>.label,h2,article,.photos button,form,footer,.story-art,video').forEach(el=>reveal.observe(el))
  let sections
  function observeSections(){
    sections?.disconnect()
    sections = new IntersectionObserver(entries=>{
    for(const entry of entries) {
      const link = get('nav a[href="#'+entry.target.id+'"]')
      if(entry.isIntersecting) link.setAttribute('aria-current','location')
      else link.removeAttribute('aria-current')
    }
  },{rootMargin:'-70px 0px -'+Math.max(0,innerHeight-100)+'px 0px',threshold:0})
  document.querySelectorAll('section').forEach(el=>sections.observe(el))
  }
  observeSections()
  let width = innerWidth
  window.addEventListener('resize',()=>{
    if(width !== innerWidth){
      width = innerWidth
      observeSections()
    }
  })
  new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting) entry.target.pause()
  }).observe(get('video'))
}
