import React, { useRef, useState, useEffect } from "react";

export default function CanvasPredictor() {
  const canvasRef = useRef(null);
  const [drawing, setDrawing] = useState(false);
  const [predictions, setPredictions] = useState([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "black";
    ctx.lineWidth = 15;
    ctx.lineCap = "round";
  }, []);

  const startDrawing = () => setDrawing(true);
  const stopDrawing = () => {
    setDrawing(false);
    const ctx = canvasRef.current.getContext("2d");
    ctx.beginPath();
  };

  const draw = (e) => {
    if (!drawing) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const rect = canvas.getBoundingClientRect();
    let x, y;
    if (e.touches) {
      x = e.touches[0].clientX - rect.left;
      y = e.touches[0].clientY - rect.top;
    } else {
      x = e.nativeEvent.offsetX;
      y = e.nativeEvent.offsetY;
    }
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.beginPath();
    setPredictions([]);
  };

  const predict = async () => {
    const canvas = canvasRef.current;
    const dataURL = canvas.toDataURL("image/png");

    const res = await fetch("http://127.0.0.1:5000/predict", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ image: dataURL }),
    });

    const data = await res.json();
    setPredictions(data.predictions);
  };

  return (
    <div>
      <h2>Draw a character (0-9, A-Z, a-z)</h2>
      <canvas
        ref={canvasRef}
        width={280}
        height={280}
        style={{ border: "1px solid black", touchAction: "none" }}
        onMouseDown={startDrawing}
        onMouseUp={stopDrawing}
        onMouseLeave={stopDrawing}
        onMouseMove={draw}
        onTouchStart={startDrawing}
        onTouchEnd={stopDrawing}
        onTouchMove={draw}
      />
      <div style={{ marginTop: "10px" }}>
        <button onClick={predict}>Predict</button>
        <button onClick={clearCanvas} style={{ marginLeft: "10px" }}>Clear</button>
      </div>
      {predictions.length > 0 && (
        <div style={{ marginTop: "10px" }}>
          <h3>Top 3 Predictions:</h3>
          <ul>
            {predictions.map((p, idx) => (
              <li key={idx}>
                {p.label}: {(p.prob * 100).toFixed(2)}%
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}