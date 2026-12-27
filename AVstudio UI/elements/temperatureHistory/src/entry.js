customElements.define(tagName,class TemperatureHistory extends HTMLElement {
  constructor(){
    super()
    this.attachShadow({mode:'open'}).innerHTML = `
    <style>
      :host{display:block;container-type:inline-size;width:100%;height:100%;color:white}
      article{height:100%;display:grid;grid-template-rows:auto 1fr auto;gap:5px;box-sizing:border-box;padding:clamp(10px,1.4%,24px) 2.6% 12px}
      header,footer{display:flex;align-items:baseline;justify-content:space-between;gap:12px}
      strong{font-weight:500;font-size:clamp(17px,2.1cqw,32px);letter-spacing:-.03em}
      small,footer{color:#d9cdc5;font-size:clamp(11px,1.15cqw,16px)}
      output{color:var(--accent);font-weight:500;font-size:1.18em}
      svg{width:100%;height:100%;min-height:0;overflow:visible}
      @keyframes historySweep{
        from{clip-path:inset(-8px 100% -8px -8px)}
        to{clip-path:inset(-8px)}
      }
      @media (prefers-reduced-motion:no-preference){
        svg:not(:empty){animation:historySweep 620ms cubic-bezier(.25,.55,.35,1)}
      }
      @container (max-width:600px){small{display:none}article{padding:12px 16px}output{font-size:14px}}
    </style>
    <article><header><strong></strong><small></small><output></output></header>
    <svg viewBox="0 0 1000 100" preserveAspectRatio="none" role="img"></svg>
    <footer></footer></article>`
  }
  set avstudioProps(props){
    const {readings=[],heading='Temperature history',accent,showRange=true}=props||{}
    const root=this.shadowRoot, find=s=>root.querySelector(s)
    find('strong').textContent=heading
    find('article').style.setProperty('--accent',CSS.supports('color',accent)?accent:'var(--av-element-button-pressedBackgroundColor,#ffb46d)')
    const points=Array.isArray(readings)?readings.slice(-169):[]
    const svg=find('svg')
    svg.replaceChildren()
    find('footer').replaceChildren()
    find('small').textContent=''
    if(points.length<2||!points.every(Number.isFinite)){
      find('output').textContent='No data'
      svg.setAttribute('aria-label','No data')
      return
    }
    const min=Math.min(...points),max=Math.max(...points),hours=points.length-1
    const temperature=n=>Number(n.toFixed(1))+'°C'
    const range='Low '+temperature(min)+'　 High '+temperature(max)
    const latest='Now '+temperature(points[hours])
    find('small').textContent=showRange?range:''
    find('output').textContent=latest
    svg.setAttribute('aria-label',hours+' hours. '+range+'. '+latest)
    const line=(path,color,width,opacity=1)=>{
      const item=document.createElementNS(svg.namespaceURI,'path')
      for(const [key,value] of Object.entries({d:path,stroke:color,'stroke-width':width,opacity,fill:'none','stroke-linecap':'round','vector-effect':'non-scaling-stroke'}))item.setAttribute(key,value)
      svg.append(item)
    }
    let grid='',stems='',dots='',recent='',trace=''
    const count=Math.min(144,hours*6)
    for(let i=0;i<=count;i++){
      const index=i*hours/count,j=Math.min(hours-1,Math.floor(index)),t=index-j
      const value=points[j]+(points[j+1]-points[j])*t
      const x=4+992*i/count,y=48-66*(value-(max+min)/2)/Math.max(1,max-min)
      grid+='M'+x+' 0V100'
      stems+='M'+x+' '+y+'V98'
      trace+=(i?'L':'M')+x+' '+y
      const dot='M'+x+' '+y+'h.01'
      if(i>count*.75)recent+=dot
      else dots+=dot
      if(i===count)line(dot,'var(--accent)',10)
    }
    line(grid,'white',1,.06)
    line(stems,'var(--accent)',1,.34)
    line(trace,'#fff4e5',1,.53)
    line(dots,'#fff4e5',3.5)
    line(recent,'var(--accent)',4)
    const ticks=Math.min(4,hours)
    for(let i=0;i<=ticks;i++){
      const label=document.createElement('span')
      label.textContent=i===ticks?'Now':'−'+Math.round(hours*(1-i/ticks))+' h'
      find('footer').append(label)
    }
  }
})
