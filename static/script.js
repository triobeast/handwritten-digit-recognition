const canvas = document.getElementById("drawingCanvas");
const ctx = canvas.getContext("2d");
const clearBtn = document.getElementById("clearBtn");
const predictBtn = document.getElementById("predictBtn");
const message = document.getElementById("message");

let drawing = false;
let hasDrawn = false;

function resetCanvas() {
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 18;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
}
resetCanvas();

function position(event) {
    const rect = canvas.getBoundingClientRect();
    return {
        x: (event.clientX - rect.left) * canvas.width / rect.width,
        y: (event.clientY - rect.top) * canvas.height / rect.height
    };
}

canvas.addEventListener("pointerdown", (event) => {
    drawing = true;
    hasDrawn = true;
    canvas.setPointerCapture(event.pointerId);
    const p = position(event);
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x + 0.1, p.y + 0.1);
    ctx.stroke();
});
canvas.addEventListener("pointermove", (event) => {
    if (!drawing) return;
    const p = position(event);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
});
function stopDrawing() {
    drawing = false;
    ctx.beginPath();
}
canvas.addEventListener("pointerup", stopDrawing);
canvas.addEventListener("pointercancel", stopDrawing);
canvas.addEventListener("pointerleave", stopDrawing);

clearBtn.addEventListener("click", () => {
    resetCanvas();
    hasDrawn = false;
    message.textContent = "Canvas cleared. Draw another digit!";
    document.getElementById("digitResult").textContent = "?";
    document.getElementById("resultTitle").textContent = "Waiting for a drawing";
    document.getElementById("resultText").textContent = "Your predicted digit will appear here.";
    document.getElementById("confidenceValue").textContent = "—";
    document.getElementById("confidenceBar").style.width = "0";
});

predictBtn.addEventListener("click", async () => {
    if (!hasDrawn) {
        message.textContent = "Please draw a digit first.";
        return;
    }

    predictBtn.disabled = true;
    message.textContent = "AI is analysing your drawing...";
    try {
        const response = await fetch("/predict", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ image: canvas.toDataURL("image/png") })
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Something went wrong.");

        document.getElementById("digitResult").textContent = result.digit;
        document.getElementById("resultTitle").textContent = `The digit is ${result.digit}!`;
        document.getElementById("resultText").textContent = "The AI model has recognised your handwriting.";
        document.getElementById("confidenceValue").textContent = `${result.confidence}%`;
        document.getElementById("confidenceBar").style.width = `${result.confidence}%`;
        message.textContent = "Prediction complete. Try another digit!";
    } catch (error) {
        message.textContent = error.message;
    } finally {
        predictBtn.disabled = false;
    }
});
