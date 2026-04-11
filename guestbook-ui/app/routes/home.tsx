import { useEffect, useState, useRef } from "react";
import { useFetcher } from "react-router";
import { useCanvas } from "~/hooks/useCanvas";
import type { Route } from "./+types/home";

export async function clientAction({ request }: Route.ClientActionArgs) {
  const formData = await request.formData();
  const image = formData.get("image") as string;
  const name = formData.get("name") as string;
  
  if (!image) return { ok: false, message: "No image data found." };
  if (!name) return { ok: false, message: "Please enter your name." };

  try {
    const response = await fetch("/api/submit-drawing", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        image,
        name,
        timestamp: new Date().toISOString(),
      }),
    });

    if (response.ok) {
      return { ok: true };
    } else {
      return { ok: false, message: "Failed to submit drawing. Please try again." };
    }
  } catch (error) {
    console.error("Error submitting drawing:", error);
    return { ok: false, message: "Error connecting to the backend." };
  }
}

export default function Home() {
  const fetcher = useFetcher<typeof clientAction>();
  const { canvasRef, clearCanvas, drawingHandlers } = useCanvas();
  const [name, setName] = useState("");
  
  // Track if we've already handled the result of the submission
  const hasAlertedRef = useRef(false);

  const isSubmitting = fetcher.state !== "idle";

  // When we start submitting, reset the "hasAlerted" flag
  useEffect(() => {
    if (isSubmitting) {
      hasAlertedRef.current = false;
    }
  }, [isSubmitting]);

  useEffect(() => {
    // Only fire if the fetcher is back to idle, has data, and we haven't alerted yet
    if (fetcher.state === "idle" && fetcher.data && !hasAlertedRef.current) {
      hasAlertedRef.current = true; // Mark as handled immediately

      if (fetcher.data.ok) {
        alert("Drawing submitted successfully!");
        clearCanvas();
        setName("");
      } else if (fetcher.data.message) {
        alert(fetcher.data.message);
      }
    }
  }, [fetcher.state, fetcher.data, clearCanvas]);

  const handleSubmit = () => {
    if (isSubmitting) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (!name.trim()) {
      alert("Please enter your name first!");
      return;
    }

    const imageData = canvas.toDataURL("image/png");
    fetcher.submit(
      { image: imageData, name: name.trim() }, 
      { method: "POST" }
    );
  };

  return (
    <div className="text-center p-4 bg-emerald-500 min-h-screen font-sans">
      <h1 className="text-3xl text-white mb-6 font-bold tracking-tight">
        Guestbook
      </h1>

      <div className="inline-block bg-emerald-600 p-6 rounded-2xl shadow-2xl">
        <div className="mb-4">
          <input
            type="text"
            placeholder="Enter your name..."
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={isSubmitting}
            className="w-full px-4 py-3 rounded-xl border-none focus:ring-4 focus:ring-emerald-400 outline-none text-emerald-900 font-bold placeholder-emerald-300 bg-white shadow-inner text-lg transition-all"
          />
        </div>

        <canvas
          ref={canvasRef}
          width={512}
          height={512}
          {...drawingHandlers}
          className="border-4 border-white bg-white cursor-crosshair max-w-full rounded-xl shadow-inner active:shadow-none touch-none"
        />
        
        <div className="mt-6 flex justify-center gap-4">
          <button
            onClick={clearCanvas}
            disabled={isSubmitting}
            className="px-10 py-3 bg-white text-emerald-700 font-bold rounded-xl hover:bg-emerald-50 active:scale-95 transition-all disabled:opacity-50 shadow-md"
          >
            Clear
          </button>
          <button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="px-10 py-3 bg-white text-emerald-700 font-bold rounded-xl hover:bg-emerald-50 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
          >
            {isSubmitting ? "Submitting..." : "Submit Drawing"}
          </button>
        </div>
      </div>
    </div>
  );
}
