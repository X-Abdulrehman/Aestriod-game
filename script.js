const canvas = document.getElementById('myCanvas')
const ctx = canvas.getContext('2d')

canvas.width = window.innerWidth
canvas.height = window.innerHeight

let lastShot = 0
let wave = 1
let lives = 3
let lastHit = 0
let score = 0


class Ship {
    constructor(x, y, alive = true) {
        this.x = x
        this.y = y
        this.vx = 0
        this.vy = 0
        this.angle = 0
        this.alive = alive
    }
    update() {
        if (keys['a']) {
            this.angle -= 0.05
        }
        if (keys['d']) {
            this.angle += 0.05
        }
        if (keys['w']) {
            this.vx += Math.cos(this.angle) * 0.1
            this.vy += Math.sin(this.angle) * 0.1
        }
        this.vx *= 0.99
        this.vy *= 0.99
        this.x += this.vx
        this.y += this.vy
        if (this.x > canvas.width) {
            this.x = 0
        }
        if (this.x < 0) {
            this.x = canvas.width
        }
        if (this.y > canvas.height) {
            this.y = 0
        }
        if (this.y < 0) {
            this.y = canvas.height
        }
    }

    draw() {
        ctx.save()
        ctx.translate(this.x, this.y)
        ctx.rotate(this.angle)

        ctx.beginPath()
        ctx.moveTo(20, 0)     // nose
        ctx.lineTo(-10, -10)  // back left
        ctx.lineTo(-10, 10)   // back right
        ctx.closePath()
        ctx.strokeStyle = 'white'
        ctx.stroke()          // just outline, no fill

        ctx.restore()
    }
}

class Bullet {
    constructor(x, y, angle, alive = true) {
        this.x = x
        this.y = y
        this.angle = angle
        this.vy = Math.sin(angle) * 7
        this.vx = Math.cos(angle) * 7
        this.alive = alive
    }
    update() {

        if (this.x > canvas.width || this.x < 0 || this.y > canvas.height || this.y < 0) {
            this.alive = false
        }
        this.x += this.vx
        this.y += this.vy
    }
    draw() {
        ctx.beginPath()
        ctx.arc(this.x, this.y, 3, 0, Math.PI * 2)
        ctx.fillStyle = 'white'
        ctx.fill()
    }
}

class Asteroid {
    constructor() {
        const edge = Math.floor(Math.random() * 4)
        if (edge === 0) { this.x = Math.random() * canvas.width; this.y = 0 }
        if (edge === 1) { this.x = Math.random() * canvas.width; this.y = canvas.height }
        if (edge === 2) { this.x = 0; this.y = Math.random() * canvas.height }
        if (edge === 3) { this.x = canvas.width; this.y = Math.random() * canvas.height }
        this.vx = (Math.random() - 0.5) * 2
        this.vy = (Math.random() - 0.5) * 2
        this.radius = 60
        this.alive = true
    }
    update() {
        if (this.x > canvas.width) {
            this.x = 0
        }
        if (this.x < 0) {
            this.x = canvas.width
        }
        if (this.y > canvas.height) {
            this.y = 0
        }
        if (this.y < 0) {
            this.y = canvas.height
        }
        this.x += this.vx
        this.y += this.vy
    }
    draw() {
        ctx.save()
        ctx.translate(this.x, this.y)

        ctx.beginPath()
        ctx.arc(0, 0, this.radius, 0, Math.PI * 2)
        ctx.strokeStyle = 'white'
        ctx.stroke()

        ctx.restore()
    }
}

class Particle {
    constructor(x, y) {
        this.x = x
        this.y = y
        this.vx = Math.random() * 4 - 2
        this.vy = Math.random() * 4 - 2
        this.lifespan = 50
        this.alive = true
    }
    update() {
        this.x += this.vx
        this.y += this.vy
        this.lifespan -= 1
        if (this.lifespan <= 0) this.alive = false
    }
    draw() {
        let opacity = this.lifespan / 100
        ctx.beginPath()
        ctx.arc(this.x, this.y, 3, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(255, 150, 0, ${opacity})`
        ctx.fill()
    }
}

const keys = {}
document.addEventListener('keydown', e => keys[e.key] = true)
document.addEventListener('keyup', e => keys[e.key] = false)
document.addEventListener('keydown', e => {
    if (e.key === 'r') location.reload()  // simplest restart ever
})


let bullets = []
let asteroids = []
let particles = []

const ship = new Ship(canvas.width / 2, canvas.height / 2, true)

for (let i = 0; i < 3; i++) {
    asteroids.push(new Asteroid())
}

function animate() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.1)'
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    ship.draw()
    ship.update()

    if (asteroids.length === 0) {
        wave++
        // spawn more asteroids
        for (let i = 0; i < wave + 2; i++) {
            asteroids.push(new Asteroid())
        }
    }
    asteroids = asteroids.filter(a => a.alive)
    asteroids.forEach(asteroid => {
        asteroid.draw()
        asteroid.update()
    });

    if (keys[' '] && Date.now() - lastShot > 200) {
        bullets.push(new Bullet(ship.x, ship.y, ship.angle))
        lastShot = Date.now()
    }
    bullets = bullets.filter(b => b.alive)
    bullets.forEach(bullet => {
        bullet.draw()
        bullet.update()
    });

    bullets.forEach(b => {
        asteroids.forEach(a => {
            const dx = a.x - b.x
            const dy = a.y - b.y
            const d = Math.sqrt(dx ** 2 + dy ** 2)
            if (d < a.radius) {
                b.alive = false
                a.alive = false
                score += 1
                for (let i = 0; i < 15; i++) {
                    particles.push(new Particle(a.x, a.y))
                }
                if (a.radius > 15) {
                    let a1 = new Asteroid()
                    let a2 = new Asteroid()
                    a1.x = a.x
                    a1.y = a.y
                    a2.x = a.x
                    a2.y = a.y
                    a1.radius = a.radius / 2
                    a2.radius = a.radius / 2
                    asteroids.push(a1)
                    asteroids.push(a2)
                }
            }
        });
    });

    asteroids.forEach(a => {
        const dx = a.x - ship.x
        const dy = a.y - ship.y
        const d = Math.sqrt(dx ** 2 + dy ** 2)
        if (d < a.radius && Date.now() - lastHit > 2000) {  // 2 second invincibility
            lives -= 1
            lastHit = Date.now()
        }
        if (lives <= 0) {
            ship.alive = false
        }
    });
    particles = particles.filter(p => p.alive)
    particles.forEach(p => {
        p.update()
        p.draw()
    });
    ctx.fillStyle = 'white'
    ctx.font = '20px Arial'
    ctx.textAlign = 'left'
    ctx.fillText(`Score: ${score}`, 20, 90)
    ctx.fillText(`Lives: ${lives}`, 20, 30)
    ctx.fillText(`Wave: ${wave}`, 20, 60)

    if (!ship.alive) {
        ctx.fillStyle = 'white'
        ctx.font = '48px Arial'
        ctx.textAlign = 'center'
        ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2)
        ctx.font = '24px Arial'
        ctx.fillText('Press R to restart', canvas.width / 2, canvas.height / 2 + 50)
        return  // ← stops updating everything
    }
    requestAnimationFrame(animate)

}

animate()