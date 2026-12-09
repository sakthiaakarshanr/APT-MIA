document.addEventListener("DOMContentLoaded", () => {
  const raw = sessionStorage.getItem("aptMiaResult");
  const original = sessionStorage.getItem("aptMiaOriginalImage");
  const content = document.getElementById("resultContent");
  const empty = document.getElementById("emptyResult");

  if (!raw) {
    content.style.display = "none";
    empty.style.display = "block";
    return;
  }

  try {
    const result = JSON.parse(raw);
    const prediction = result.prediction ?? result.class_label ?? result.label ?? "Unknown";
    const confidenceRaw = Number(result.confidence ?? result.score ?? 0);
    const confidence = confidenceRaw <= 1 ? confidenceRaw * 100 : confidenceRaw;

    document.getElementById("predictionValue").textContent = prediction;
    document.getElementById("confidenceValue").textContent = `${confidence.toFixed(2)}%`;
    requestAnimationFrame(() => {
      document.getElementById("confidenceFill").style.width = `${Math.max(0, Math.min(100, confidence))}%`;
    });

    if (original) document.getElementById("resultOriginal").src = original;

    function normalizeImage(value) {
      if (!value) return "";
      if (value.startsWith("data:image/")) return value;
      return `data:image/png;base64,${value}`;
    }

    const gradcam = result.gradcam || result.grad_cam;
    const ig = result.integrated_gradients || result.integratedGradients || result.ig;

    if (gradcam) document.getElementById("gradcamImage").src = normalizeImage(gradcam);
    if (ig) document.getElementById("igImage").src = normalizeImage(ig);
  } catch (error) {
    console.error(error);
    content.style.display = "none";
    empty.style.display = "block";
  }
});
