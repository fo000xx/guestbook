import { useRef, useState, useEffect } from "react";
import type { Route } from "./+types/home";

export function loader() {
  return { name: "React Router" };
}

export default function Home() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#000000";
  }, []);

  const getCoordinates = (
    e:
      | React.MouseEvent<HTMLCanvasElement>
      | React.TouchEvent<HTMLCanvasElement>,
  ) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    const rect = canvas.getBoundingClientRect();

    if ("touches" in e) {
      return {
        x: e.touches[0].clientX - rect.left,
        y: e.touches[0].clientY - rect.top,
      };
    } else {
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      };
    }
  };

  const startDrawing = (
    e:
      | React.MouseEvent<HTMLCanvasElement>
      | React.TouchEvent<HTMLCanvasElement>,
  ) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { x, y } = getCoordinates(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
  };

  const draw = (
    e:
      | React.MouseEvent<HTMLCanvasElement>
      | React.TouchEvent<HTMLCanvasElement>,
  ) => {
    e.preventDefault();
    if (!isDrawing) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { x, y } = getCoordinates(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const submitDrawing = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Convert canvas to base64 image
    const imageData = canvas.toDataURL("image/png");

    setIsSubmitting(true);

    try {
      const response = await fetch("http://localhost:3000/api/submit-drawing", {
        method: "POST", // Add this
        headers: {
          "Content-Type": "application/json", // Add this
        },
        body: JSON.stringify({
          // Add this
          image: imageData,
          timestamp: new Date().toISOString(),
        }),
      });
      if (response.ok) {
        alert("Drawing submitted successfully!");
        clearCanvas();
      } else {
        alert("Failed to submit drawing. Please try again.");
      }
    } catch (error) {
      console.error("Error submitting drawing:", error);
      alert("Error submitting drawing. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="text-center p-4 bg-emerald-500 min-h-screen">
      <h1 className="text-2xl text-white mb-4">
        Hello, welcome to our home. Leave a message!
      </h1>

      <div className="inline-block">
        <canvas
          ref={canvasRef}
          width={600}
          height={400}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
          className="border-2 border-white bg-white cursor-crosshair max-w-full"
        />
        <br />
        <div className="mt-2 space-x-2">
          <button
            onClick={clearCanvas}
            className="px-4 py-2 bg-white text-emerald-700 rounded hover:bg-gray-100"
          >
            Clear
          </button>
          <button
            onClick={submitDrawing}
            disabled={isSubmitting}
            className="px-4 py-2 bg-white text-emerald-700 rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? "Submitting..." : "Submit Drawing"}
          </button>
        </div>
      </div>
    </div>
  );
}
