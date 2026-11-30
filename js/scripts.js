/* ===== Clase Simulador ===== */
/* ===== Clase Simulador ===== */
class Simulador {
  constructor({ contenedor, frames, etiquetas, intervalo = 700, alCambiarFrame = null }) {
    this.frames = frames;
    this.etiquetas = etiquetas;
    this.intervalo = intervalo;
    this.alCambiarFrame = alCambiarFrame; // <-- Recibe la orden de actualizar zooms
    this.idx = 0;
    this.activa = 'A';
    this.timer = null;
    this.cargadas = 0;
    this.contenedor = contenedor;
    this._construir();
    this._precargar();
  }

  _construir() {
    this.contenedor.innerHTML = `
      <div class="lienzo position-relative" title="Haz clic para ampliar/reducir">
        <img class="capa activa" alt="frame">
        <img class="capa" alt="frame">
        <div class="cargando d-flex align-items-center justify-content-center">
          <div class="spinner-border text-light" role="status"></div>
        </div>
      </div>
      <div class="controles mt-3 d-flex align-items-center gap-2 flex-wrap">
        <button class="btn btn-primary btn-play">
          <i class="bi bi-play-fill"></i> Reproducir
        </button>
        <input type="range" class="form-range flex-grow-1 timeline"
               min="0" max="${this.frames.length - 1}" value="0">
        <span class="badge bg-dark badge-etiqueta etiqueta">${this.etiquetas[0]}</span>
      </div>
    `;
    
    this.lienzo = this.contenedor.querySelector('.lienzo');
    this.capas = this.contenedor.querySelectorAll('.capa');
    this.capaA = this.capas[0];
    this.capaB = this.capas[1];
    this.btnPlay = this.contenedor.querySelector('.btn-play');
    this.timeline = this.contenedor.querySelector('.timeline');
    this.etiqueta = this.contenedor.querySelector('.etiqueta');
    this.cargando = this.contenedor.querySelector('.cargando');

    this.lienzo.addEventListener('click', () => {
      this.lienzo.classList.toggle('ampliado');
    });

    this.btnPlay.addEventListener('click', () =>
      this.timer ? this.pausar() : this.reproducir()
    );
    this.timeline.addEventListener('input', e => {
      this.pausar();
      this.mostrar(+e.target.value, true);
    });
  }

  _precargar() {
    this.frames.forEach(src => {
      const img = new Image();
      img.onload = img.onerror = () => {
        this.cargadas++;
        if (this.cargadas === this.frames.length) {
          if(this.cargando) this.cargando.style.display = 'none';
          this.mostrar(0, true);
        }
      };
      img.src = src;
    });
  }

  mostrar(i, forzar = false) {
    if (!forzar && i === this.idx && this.capaA.src) return;
    this.idx = i;
    const nueva = this.activa === 'A' ? this.capaB : this.capaA;
    const vieja = this.activa === 'A' ? this.capaA : this.capaB;
    nueva.src = this.frames[i];
    nueva.onload = () => {
      nueva.classList.add('activa');
      vieja.classList.remove('activa');
      this.activa = this.activa === 'A' ? 'B' : 'A';
    };
    if(this.etiqueta) this.etiqueta.textContent = this.etiquetas[i];
    if(this.timeline) this.timeline.value = i;

    // AQUÍ SE ACTUALIZAN LOS ZOOMS
    if(this.alCambiarFrame) this.alCambiarFrame(this.frames[i]);
  }

  reproducir() {
    if (this.idx === this.frames.length - 1) {
      this.mostrar(0, true);
    }
    this.btnPlay.innerHTML = '<i class="bi bi-pause-fill"></i> Pausar';
    this.timer = setInterval(() => {
      let nextIdx = this.idx + 1;
      if (nextIdx >= this.frames.length) {
        this.pausar();
        this.lienzo.classList.remove('ampliado');
      } else {
        this.mostrar(nextIdx);
      }
    }, this.intervalo);
  }

  pausar() {
    this.btnPlay.innerHTML = '<i class="bi bi-play-fill"></i> Reproducir';
    clearInterval(this.timer);
    this.timer = null;
  }
}