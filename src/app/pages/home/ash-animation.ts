interface AshParticle {
  alpha: number;
  drift: number;
  radius: number;
  speed: number;
  x: number;
  y: number;
}

const MAX_DEVICE_PIXEL_RATIO = 2;
const MAX_PARTICLES = 210;
const MIN_PARTICLES = 90;
const PIXELS_PER_PARTICLE = 7;
const PARTICLE_RESET_OFFSET = 4;

/** Owns the lifecycle and drawing state of the decorative hero canvas. */
export class AshAnimation {
  private frame: number | null = null;
  private lastTime = 0;
  private particles: AshParticle[] = [];
  private width = 0;
  private height = 0;
  private ratio = 0;
  private observer?: IntersectionObserver;
  private readonly context: CanvasRenderingContext2D | null;
  private readonly motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  private visible = false;

  constructor(private readonly canvas: HTMLCanvasElement) {
    this.context = canvas.getContext('2d');
  }

  start(): void {
    if (!this.context) return;
    this.motion.addEventListener('change', this.sync);
    document.addEventListener('visibilitychange', this.sync);
    if ('IntersectionObserver' in window) {
      this.observer = new IntersectionObserver(([entry]) => {
        this.visible = entry.isIntersecting;
        this.sync();
      });
      this.observer.observe(this.canvas);
    } else {
      this.visible = true;
      this.sync();
    }
  }

  private readonly sync = () => {
    if (!this.visible || document.hidden || this.motion.matches) {
      this.stop();
      if (this.motion.matches) this.context?.clearRect(0, 0, this.width, this.height);
    } else if (this.frame === null) {
      this.resize();
      this.frame = requestAnimationFrame(this.draw);
    }
  };

  resize(): void {
    if (!this.visible || this.motion.matches || document.hidden) return;
    const ratio = Math.min(window.devicePixelRatio || 1, MAX_DEVICE_PIXEL_RATIO);
    const { innerWidth: width, innerHeight: height } = window;
    if (!width || !height || (this.width === width && this.height === height && this.ratio === ratio)) return;

    for (const particle of this.particles) {
      particle.x *= width / this.width;
      particle.y *= height / this.height;
    }
    this.width = width;
    this.height = height;
    this.ratio = ratio;
    this.canvas.width = Math.floor(width * ratio);
    this.canvas.height = Math.floor(height * ratio);
    this.context?.setTransform(ratio, 0, 0, ratio, 0, 0);
    this.updateParticles(width, height);
  }

  private stop(): void {
    if (this.frame !== null) cancelAnimationFrame(this.frame);
    this.frame = null;
    this.lastTime = 0;
  }

  destroy(): void {
    this.stop();
    this.observer?.disconnect();
    this.motion.removeEventListener('change', this.sync);
    document.removeEventListener('visibilitychange', this.sync);
  }

  private updateParticles(width: number, height: number): void {
    const particleCount = Math.min(
      MAX_PARTICLES,
      Math.max(MIN_PARTICLES, Math.floor(width / PIXELS_PER_PARTICLE)),
    );

    if (this.particles.length > particleCount) this.particles.length = particleCount;
    while (this.particles.length < particleCount) {
      this.particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 1.8 + 0.25,
        speed: Math.random() * 0.16 + 0.035,
        drift: (Math.random() - 0.5) * 0.08,
        alpha: Math.random() * 0.4 + 0.08,
      });
    }
  }

  private readonly draw = (time: number) => {
    const context = this.context;

    if (!context) {
      return;
    }

    // Particle velocities were designed for 60 Hz. Cap long frames after stalls.
    const step = this.lastTime ? Math.min(time - this.lastTime, 50) * 0.06 : 0;
    this.lastTime = time;
    const { height: innerHeight, width: innerWidth } = this;
    context.clearRect(0, 0, innerWidth, innerHeight);

    for (const particle of this.particles) {
      particle.y -= particle.speed * step;
      particle.x += particle.drift * step;

      if (particle.y < -PARTICLE_RESET_OFFSET) {
        particle.y = innerHeight + PARTICLE_RESET_OFFSET;
        particle.x = Math.random() * innerWidth;
      }

      context.beginPath();
      context.fillStyle = `rgba(235, 229, 217, ${particle.alpha})`;
      context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      context.fill();
    }

    this.frame = requestAnimationFrame(this.draw);
  };
}
