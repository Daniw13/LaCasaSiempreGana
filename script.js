const canvas = document.getElementById('ruleta');
const ctx = canvas.getContext('2d');
const fichasActualesTxt = document.getElementById('fichas-actuales');
const probTxt = document.getElementById('prob-val');
const betTxt = document.getElementById('current-bet');
const statusMsg = document.getElementById('status-msg');
const spinBtn = document.getElementById('spin-btn');

let dinero = 100;
let apuesta = 10;
let giro = 0;
let estaGirando = false;

const colors = [
    "green", "red", "black", "red", "black", "red", "black", "red", "black", "red", "black", "red", "black", "red", "black", "red", "black", "red", "black",
    "green", "black", "red", "black", "red", "black", "red", "black", "red", "black", "red", "black", "red", "black", "red", "black", "red", "black", "red"
];

const totalSectors = colors.length;
const arc = (Math.PI * 2) / totalSectors;

// ajusta la apuesta
document.getElementById('btn-plus').onclick = () => adjustBet(10);
document.getElementById('btn-minus').onclick = () => adjustBet(-10);
document.querySelectorAll('input[name="color"]').forEach(input => {
    input.onchange = updateProb;
});
spinBtn.onclick = spin;
document.getElementById('quit-btn').onclick = finish;

function updateProb() {
    const color = document.querySelector('input[name="color"]:checked').value;
    let p = color === 'green' ? (2/38) : (18/38);
    probTxt.innerText = (p * 100).toFixed(2) + "%";
}

function adjustBet(val) {
    if (estaGirando) return;
    apuesta = Math.max(10, apuesta + val);
    betTxt.innerText = apuesta;
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.translate(190, 190);
    ctx.rotate(giro);

    for (let i = 0; i < totalSectors; i++) {
        ctx.beginPath();
        ctx.fillStyle = colors[i] === "red" ? "#e74c3c" : colors[i] === "black" ? "#111" : "#27ae60";
        let startAngle = i * arc - Math.PI/2;
        let endAngle = (i + 1) * arc - Math.PI/2;
        
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, 180, startAngle, endAngle);
        ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,0.1)";
        ctx.stroke();
    }
    ctx.restore();
}

function spin() {
    if (estaGirando || dinero <= -1000) return;
    if (apuesta > (dinero + 1000)) {
        statusMsg.innerText = "Crédito insuficiente";
        return;
    }
    
    const betColor = document.querySelector('input[name="color"]:checked').value;
    dinero -= apuesta;
    updateUI();

    estaGirando = true;
    statusMsg.innerText = "Girando...";
    statusMsg.style.color = "#fff";
    
    let velocity = Math.random() * 0.2 + 0.45;
    const friction = 0.991;

    function animate() {
        giro += velocity;
        velocity *= friction;
        draw();

        if (velocity < 0.001) {
            estaGirando = false;
            
            // calcula el color en que cayó
            const degrees = (giro * 180 / Math.PI) % 360;
            const index = Math.floor((360 - degrees) / (360 / totalSectors)) % totalSectors;
            
            const winner = colors[index];
            const colorNombre = winner === "red" ? "ROJO" : winner === "black" ? "NEGRO" : "VERDE";
            
            statusMsg.innerText = `Cayó: ${colorNombre}`;
            statusMsg.style.color = (winner === "red") ? "#ff4d4d" : (winner === "green") ? "#2ecc71" : "#fff";

            if (winner === betColor) {
                dinero += (apuesta * 2);
            }
            updateUI();
        } else {
            requestAnimationFrame(animate);
        }
    }
    animate();
}

function updateUI() {
    fichasActualesTxt.innerText = dinero;
    fichasActualesTxt.style.color = dinero < 0 ? "#e74c3c" : "#00ff41";
    if (dinero <= -1000) {
        statusMsg.innerText = "BANCARROTA - La casa ganó";
        spinBtn.disabled = true;
    }
}

function finish() {
    alert(`Te retiras con ${dinero} fichas.`);
    location.reload();
}

draw();
updateProb();