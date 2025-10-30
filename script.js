// Multi-colored star explosions on click
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// Particle storage
const stars = [];

// Color palette
const colors = [
  '#FFD166', // warm yellow
  '#06D6A0', // mint
  '#118AB2', // blue
  '#EF476F', // pink
  '#8338EC', // purple
  '#FF9F1C'  // orange
];

// Utility: draw a star path centered at x,y
function drawStarPath(ctx, x, y, outerRadius, points = 5, innerRatio = 0.5, rotation = 0) {
  const step = Math.PI / points;
  ctx.beginPath();
  for (let i = 0; i < 2 * points; i++) {
    const r = (i % 2 === 0) ? outerRadius : outerRadius * innerRatio;
    const a = rotation + i * step;
    const sx = x + Math.cos(a) * r;
    const sy = y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(sx, sy);
    else ctx.lineTo(sx, sy);
  }
  ctx.closePath();
}

// Star particle constructor
function StarParticle(x, y, vx, vy, rotationSpeed, outerRadius, color) {
  this.x = x;
  this.y = y;
  this.vx = vx;
  this.vy = vy;
  this.rotation = Math.random() * Math.PI * 2;
  this.rotationSpeed = rotationSpeed;
  this.outerRadius = outerRadius;
  this.innerRatio = 0.45 + Math.random() * 0.25;
  this.points = 5 + Math.floor(Math.random() * 3); // 5-7 points
  this.color = color;
  this.alpha = 1;
  this.fade = 0.01 + Math.random() * 0.02;
}

StarParticle.prototype.update = function (dt) {
  this.x += this.vx * dt;
  this.y += this.vy * dt;
  // apply slight drag and gravity for nicer motion
  this.vx *= 0.995;
  this.vy *= 0.995;
  this.vy += 0.015; // gentle gravity
  this.rotation += this.rotationSpeed * dt;
  this.alpha -= this.fade * dt;
};

StarParticle.prototype.draw = function (ctx) {
  ctx.save();
  ctx.globalAlpha = Math.max(0, this.alpha);
  ctx.fillStyle = this.color;
  drawStarPath(ctx, this.x, this.y, this.outerRadius, this.points, this.innerRatio, this.rotation);
  ctx.fill();
  ctx.restore();
};

// Create a star explosion at x,y
function createStarExplosion(x, y, count = 20) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 1.5 + Math.random() * 6; // px per frame unit
    const vx = Math.cos(angle) * speed;
    const vy = Math.sin(angle) * speed;
    const rotationSpeed = (Math.random() - 0.5) * 0.2;
    const outerRadius = 6 + Math.random() * 18;
    const color = colors[Math.floor(Math.random() * colors.length)];
    stars.push(new StarParticle(x, y, vx, vy, rotationSpeed, outerRadius, color));
  }
  // keep array from growing unbounded
  if (stars.length > 3000) stars.splice(0, stars.length - 3000);
}

// Animation loop
let last = performance.now();
function animate(now) {
  const dt = Math.min(40, now - last) / 16.666; // scale so 1 ~= 60fps frame
  last = now;

  // translucent fill for trails
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // update and draw particles
  for (let i = stars.length - 1; i >= 0; i--) {
    const s = stars[i];
    s.update(dt);
    if (s.alpha <= 0.01 || s.x < -50 || s.x > canvas.width + 50 || s.y > canvas.height + 50) {
      stars.splice(i, 1);
      continue;
    }
    s.draw(ctx);
  }

  requestAnimationFrame(animate);
}

requestAnimationFrame(animate);

// Click / touch handlers
canvas.addEventListener('click', function (e) {
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  createStarExplosion(x, y, 24);
});

canvas.addEventListener('touchstart', function (e) {
  e.preventDefault();
  const rect = canvas.getBoundingClientRect();
  for (let i = 0; i < e.touches.length; i++) {
    const t = e.touches[i];
    const x = t.clientX - rect.left;
    const y = t.clientY - rect.top;
    createStarExplosion(x, y, 18);
  }
}, { passive: false });

// initialize background as black
ctx.fillStyle = 'black';
ctx.fillRect(0, 0, canvas.width, canvas.height);

// Mark todo completed