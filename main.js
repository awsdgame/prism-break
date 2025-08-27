const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let keys = {};
document.addEventListener("keydown", e => keys[e.code] = true);
document.addEventListener("keyup", e => keys[e.code] = false);

class Beam {
  constructor(x, y, angle) {
    this.x = x;
    this.y = y;
    this.angle = angle;
    this.speed = 5;
  }

  update() {
    this.x += Math.cos(this.angle) * this.speed;
    this.y += Math.sin(this.angle) * this.speed;
  }

  draw() {
    ctx.strokeStyle = "cyan";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(this.x, this.y);
    ctx.lineTo(this.x - Math.cos(this.angle) * 20, this.y - Math.sin(this.angle) * 20);
    ctx.stroke();
  }
}

class Mirror {
  constructor(x, y, angle) {
    this.x = x;
    this.y = y;
    this.angle = angle;
    this.size = 80;
  }

  draw() {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);
    ctx.strokeStyle = "white";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-this.size/2, 0);
    ctx.lineTo(this.size/2, 0);
    ctx.stroke();
    ctx.restore();
  }

  reflect(beam) {
    let dx = beam.x - this.x;
    let dy = beam.y - this.y;
    let dist = Math.sqrt(dx*dx + dy*dy);
    if (dist < this.size/2) {
      // simple reflection
      beam.angle = Math.PI - beam.angle;
    }
  }
}

class Crystal {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.size = 20;
    this.hit = false;
  }

  draw() {
    if (!this.hit) {
      ctx.fillStyle = "magenta";
      ctx.beginPath();
      ctx.moveTo(this.x, this.y - this.size);
      ctx.lineTo(this.x + this.size, this.y);
      ctx.lineTo(this.x, this.y + this.size);
      ctx.lineTo(this.x - this.size, this.y);
      ctx.closePath();
      ctx.fill();
    }
  }

  checkHit(beam) {
    let dx = beam.x - this.x;
    let dy = beam.y - this.y;
    let dist = Math.sqrt(dx*dx + dy*dy);
    if (dist < this.size && !this.hit) {
      this.hit = true;
      return true;
    }
    return false;
  }
}

const beam = new Beam(100, canvas.height/2, 0);
const mirrors = [new Mirror(canvas.width/2, canvas.height/2, Math.PI/4)];
const crystals = [
  new Crystal(canvas.width/2 + 200, canvas.height/2),
  new Crystal(canvas.width/2 + 300, canvas.height/2 - 100),
];

let score = 0;

function gameLoop() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  beam.update();
  beam.draw();

  mirrors.forEach(m => {
    m.draw();
    m.reflect(beam);
  });

  crystals.forEach(c => {
    c.draw();
    if (c.checkHit(beam)) {
      score += 10;
    }
  });

  ctx.fillStyle = "white";
  ctx.font = "20px Arial";
  ctx.fillText("Score: " + score, 20, 30);

  requestAnimationFrame(gameLoop);
}

gameLoop();
