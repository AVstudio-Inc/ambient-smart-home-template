customElements.define(
  tagName,
  class extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: "open" }).innerHTML = `
  <style>
  :host{display:grid;place-items:center;width:100%;height:100%;color:white;container-type:size;--brand:var(--av-project-brandColor,#096687)}
  article{display:grid;justify-items:center;gap:4cqmin}
  section{display:grid;place-items:center;width:74cqmin;aspect-ratio:1;position:relative}
  /* The SVG ring has radius 97 in a 200-unit viewBox. */
  section::before{content:"";position:absolute;inset:1.5%;border-radius:50%;pointer-events:none}
  section[data-running]::before{background:rgba(8,16,28,.14);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px)}
  svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
  .scale{opacity:0;stroke:color-mix(in srgb,var(--brand),white 59%);stroke-linecap:round}
  section[data-scale] .scale{opacity:1}
  section[data-scale] .ring{opacity:0}
  section[data-running] .scale{
    --warm:color-mix(in srgb,#66d9ff,#ffbf54 var(--amber));
    stroke:color-mix(in srgb,var(--warm),#ff695b var(--coral))
  }
  div{position:relative;text-align:center;display:grid;justify-items:center;gap:3cqmin}
  h2{font-size:4.4cqmin;font-weight:600;margin:0}
  output{font-size:14cqmin;letter-spacing:-.05em;font-weight:600;font-variant-numeric:tabular-nums;line-height:1.08}
  nav,footer{display:flex;gap:10px}
  button{font:inherit;font-size:clamp(13px,2.8cqmin,17px);height:clamp(44px,8.7cqmin,54px);border:1px solid #ffffff66;color:white;border-radius:50px;background:#10152557;cursor:pointer;min-width:16cqmin;padding:0 10px}
  nav button:first-child{background:linear-gradient(160deg,color-mix(in srgb,var(--brand),white 10%),var(--brand));border:0;min-width:22cqmin}
  button:active{opacity:.75}
  @keyframes timerButtonIn{from{opacity:0;translate:0 24px}}
  @keyframes timerSweep{from{stroke-dashoffset:100}}
  @media (prefers-reduced-motion:no-preference){
    section::before{transition:backdrop-filter 480ms ease-in-out,-webkit-backdrop-filter 480ms ease-in-out,background-color 480ms ease-in-out}
    button{animation:timerButtonIn 300ms cubic-bezier(.22,1,.36,1) backwards}
    nav button:nth-child(2){animation-delay:60ms}
    footer button:nth-child(1){animation-delay:120ms}
    footer button:nth-child(2){animation-delay:180ms}
    footer button:nth-child(3){animation-delay:240ms}
    footer button:nth-child(4){animation-delay:300ms}
    .ring,.scale{transition:opacity 360ms ease-in-out,stroke 360ms ease-out}
    .scale line{transition:opacity 250ms linear}
    .ring circle:last-child{animation:timerSweep 540ms cubic-bezier(.22,.62,.32,1)}
  }
  @container (max-width:480px){
section{width:min(86cqw,78cqh)}
h2{font-size:17px}
footer,nav{gap:6px}
button{padding:0 9px;min-width:59px}
}
</style>
  <article><section><svg aria-hidden="true" viewBox="0 0 200 200"><g class="ring"><circle cx="100" cy="100" r="97" stroke="#ffffff62" stroke-width="1.4" fill="none"/><circle transform="rotate(-90 100 100)" cx="100" cy="100" r="97" stroke="color-mix(in srgb,var(--brand),white 59%)" stroke-width="3" stroke-linecap="round" fill="none" pathLength="100" stroke-dasharray="100"/></g><g class="scale"></g></svg>
  <div><h2></h2><output></output><nav><button>Start</button><button>Reset</button></nav></div></section><footer></footer></article>`;
      this.q = (s) => this.shadowRoot.querySelector(s);
      this.scale = this.q(".scale");
      this.ticks = Array.from({ length: 60 }, (_, i) => {
        const mark = document.createElementNS("http://www.w3.org/2000/svg", "line");
        mark.setAttribute("x1", 100);
        mark.setAttribute("x2", 100);
        mark.setAttribute("y1", 3);
        mark.setAttribute("y2", 10);
        mark.setAttribute("stroke-width", 1.8);
        mark.setAttribute("transform", `rotate(${i * 6} 100 100)`);
        this.scale.append(mark);
        return mark;
      });
      this.bindPress(this.q("nav button"), () => {
        if (this.deadline) {
          this.tick();
          this.stop();
        } else {
          if (!this.remaining) this.remaining = this.total;
          this.deadline = Date.now() + this.remaining;
          this.startClock();
        }
        this.save();
        this.paint();
      });
      this.bindPress(this.q("nav button:last-child"), () =>
        this.setTime(this.total / 60000),
      );
    }
    bindPress(button, action) {
      button.addEventListener("pointerdown", (event) => {
        if (event.isPrimary && event.button === 0 && !event.defaultPrevented)
          action();
      });
      button.addEventListener("click", (event) => {
        if (event.defaultPrevented) return;
        // Keyboard and assistive clicks have no preceding pointer press.
        if (event.detail === 0) action();
        // The first touch grants audio playback permission on release.
        this.dispatchEvent(new CustomEvent("avstudio-event", {
          detail: { name: "controlPressed", payload: {} },
        }));
      });
    }
    set avstudioProps(props) {
      const {
        heading = "Cooking timer",
        minutes = 18,
        presets = "5,10,15,30",
      } = props || {};
      this.q("h2").textContent = heading;
      const key = "ambientSmartHome.cookingTimer." + minutes;
      if (this.key !== key) {
        this.stop();
        this.key = key;
        this.total = this.remaining =
          Math.max(1, Math.min(99, Math.round(Number(minutes) || 18))) * 60000;
        // Keep a deadline across room changes, without a background interval.
        try {
          const saved = JSON.parse(sessionStorage.getItem(key));
          if (
            saved &&
            Number.isFinite(saved.deadline) &&
            saved.total >= 60000 &&
            saved.total <= 5940000 &&
            saved.remaining >= 0 &&
            saved.remaining <= saved.total
          ) {
            this.total = saved.total;
            this.remaining = saved.remaining;
            this.deadline = saved.deadline;
          }
        } catch {
          /* Storage is optional on embedded panels. */
        }
        this.startClock();
        this.paint();
      }
      if (this.presets === presets) return;
      this.presets = presets;
      const f = this.q("footer");
      f.replaceChildren();
      for (const m of String(presets)
        .split(",")
        .map(Number)
        .filter((n) => Number.isInteger(n) && n >= 1 && n <= 99)
        .slice(0, 4)) {
        const b = document.createElement("button");
        b.textContent = m + " min";
        this.bindPress(b, () => this.setTime(m));
        f.append(b);
      }
    }
    save() {
      const { total, remaining, deadline } = this;
      try {
        sessionStorage.setItem(
          this.key,
          JSON.stringify({ total, remaining, deadline }),
        );
      } catch {
        /* Continue locally. */
      }
    }
    connectedCallback() {
      this.startClock();
    }
    disconnectedCallback() {
      clearInterval(this.job);
    }
    startClock() {
      clearInterval(this.job);
      if (!this.deadline || !this.isConnected) return;
      this.tick();
      if (this.deadline) this.job = setInterval(() => this.tick(), 250);
    }
    setTime(m) {
      this.stop();
      this.total = this.remaining = m * 60000;
      this.save();
      this.paint();
    }
    stop() {
      clearInterval(this.job);
      this.deadline = 0;
    }
    tick() {
      this.remaining = Math.max(0, this.deadline - Date.now());
      if (!this.remaining) {
        this.stop();
        this.save();
      }
      this.paint();
    }
    paint() {
      this.q("section").toggleAttribute("data-running", !!this.deadline);
      const s = Math.ceil(this.remaining / 1000);
      this.q("output").textContent = [Math.floor(s / 60), s % 60]
        .map((v) => String(v).padStart(2, "0"))
        .join(":");
      this.q("section").toggleAttribute("data-scale", !!this.deadline || this.remaining < this.total);
      const elapsed = Math.max(0, Math.min(1, 1 - this.remaining / this.total));
      // Retreat counterclockwise, fading only the mark at the moving edge.
      const left = (1 - elapsed) * this.ticks.length;
      this.ticks.forEach((mark, index) => {
        const fraction = Math.max(0, Math.min(1, left - index));
        const opacity = String(0.2 + 0.8 * fraction);
        if (mark.style.opacity !== opacity) mark.style.opacity = opacity;
      });
      if (this.deadline) {
        // Reach amber at 60% elapsed and hold coral for the last 10%.
        this.scale.style.setProperty("--amber", Math.min(1, elapsed / 0.6) * 100 + "%");
        this.scale.style.setProperty("--coral", Math.min(1, Math.max(0, (elapsed - 0.6) / 0.3)) * 100 + "%");
      }
      this.q("nav button").textContent = this.deadline
        ? "Pause"
        : this.remaining && this.remaining < this.total
          ? "Resume"
          : "Start";
    }
  },
);
