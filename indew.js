window.addEventListener('load', () => {
    setupEventListeners();
});

const canvas = document.querySelector('#canvas');
const ctx = canvas.getContext('2d');
const erase = document.querySelector("#eraser");
const clear = document.querySelector("#clear");

let coord = { x: 0, y: 0 };
let paint = false;
let isErasing = false;
let history = [];
let historyStep = -1;
let currentColor = '#000000';
let currentSize = 5;

function getPosition(event) {
    coord.x = event.clientX - canvas.offsetLeft;
    coord.y = event.clientY - canvas.offsetTop;
}

function startPainting(event) {
    paint = true;
    ctx.beginPath();
    getPosition(event);
    ctx.moveTo(coord.x, coord.y);
}

function stopPainting() {
    paint = false;
    saveHistory();
}

function saveHistory() {
    historyStep++;
    if (historyStep < history.length) {
        history.length = historyStep;
    }
    history.push(canvas.toDataURL());
}

function undo() {
    if (historyStep > 0) {
        historyStep--;
        restoreHistory();
    }
}

function redo() {
    if (historyStep < history.length - 1) {
        historyStep++;
        restoreHistory();
    }
}

function restoreHistory() {
    const img = new Image();
    img.src = history[historyStep];
    img.onload = function () {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
    }
}

saveHistory();
function sketch(event) {
    if (!paint) return;

    getPosition(event);

    if (isErasing) {
        ctx.clearRect(coord.x - currentSize/2, coord.y - currentSize/2, currentSize, currentSize);
    } else {
        ctx.lineWidth = currentSize;
        ctx.lineCap = 'round';
        ctx.strokeStyle = currentColor;
        ctx.lineTo(coord.x, coord.y);
        ctx.stroke();
    }
}

function toggleEraser() {
    isErasing = !isErasing;
    if (isErasing) {
        erase.textContent = "Switch to Drawing";
    } else {
        erase.textContent = "Switch to Eraser";
    }
}

function clearCanvas() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    saveHistory();
}

function setupEventListeners() {
    canvas.addEventListener('mousedown', startPainting);
    canvas.addEventListener('mouseup', stopPainting);
    canvas.addEventListener('mousemove', sketch);

    if (erase) {
        erase.addEventListener('click', toggleEraser);
    }

    if (clear) {
        clear.addEventListener('click', clearCanvas);

        document.addEventListener('keydown', (event) => {
            if (event.ctrlKey && event.shiftKey && event.key === 'Z') {
                console.log("Redo triggered");
                event.preventDefault();
                redo();
            } 
            else if (event.ctrlKey && event.key === 'z') {
                console.log("Undo triggered");
                event.preventDefault();
                undo();
            }
        });

        document.addEventListener('keydown', (event) => {
            if (event.ctrlKey && event.shiftKey && event.key === '(') {
                console.log("Redo triggered");
                event.preventDefault();
                redo();
            } 
            else if (event.ctrlKey && event.key === 'ผ') {
                console.log("Undo triggered");
                event.preventDefault();
                undo();
            }
        });


        saveHistory();
    }

    const colorPicker = document.querySelector('#color-picker');
    const brushSize = document.querySelector('#brush-size');
    
    colorPicker.addEventListener('input', (event) => {
        currentColor = event.target.value;
    });
    
    brushSize.addEventListener('input', (event) => {
        currentSize = parseInt(event.target.value);
    });

    currentSize = parseInt(brushSize.value);
    currentColor = colorPicker.value;

}
