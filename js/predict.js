/*
  APT-MIA prediction frontend.
  Replace only API_URL when your Hugging Face Space URL is known.
*/
const API_URL = "https://aakarshanr-apt-mia-processing.hf.space/predict";

const dropZone = document.getElementById("dropZone");
const fileInput = document.getElementById("fileInput");
const browseBtn = document.getElementById("browseBtn");
const uploadPrompt = document.getElementById("uploadPrompt");
const previewWrap = document.getElementById("previewWrap");
const previewImage = document.getElementById("previewImage");
const previewMeta = document.getElementById("previewMeta");
const removeImage = document.getElementById("removeImage");
const samplesBtn = document.getElementById("samplesBtn");
const samplesMenu = document.getElementById("samplesMenu");
const sampleGrid = document.getElementById("sampleGrid");
const predictBtn = document.getElementById("predictBtn");
const apiStatus = document.getElementById("apiStatus");

let selectedFile = null;
let objectUrl = null;

// Match the actual sample files included in assets/samples (sample1.jpeg ... sample8.jpeg).
const sampleFiles = Array.from({length: 8}, (_, i) => `assets/samples/sample${i + 1}.jpeg`);

function setStatus(message, error = false) {
  apiStatus.textContent = message;
  apiStatus.style.color = error ? "#b94a48" : "#8a9996";
}

function updatePreview(file, name = file.name) {
  if (!file || !file.type.startsWith("image/")) {
    setStatus("Please choose a JPG, JPEG, or PNG image.", true);
    return;
  }
  selectedFile = file;
  if (objectUrl) URL.revokeObjectURL(objectUrl);
  objectUrl = URL.createObjectURL(file);
  previewImage.src = objectUrl;
  previewMeta.textContent = `${name} • ${(file.size / 1024).toFixed(1)} KB`;
  uploadPrompt.style.display = "none";
  previewWrap.classList.add("visible");
  predictBtn.disabled = false;
  setStatus("Image ready for analysis.");
}

browseBtn.addEventListener("click", () => fileInput.click());
fileInput.addEventListener("change", () => {
  if (fileInput.files[0]) updatePreview(fileInput.files[0]);
});

["dragenter", "dragover"].forEach(eventName => {
  dropZone.addEventListener(eventName, e => {
    e.preventDefault();
    dropZone.classList.add("dragover");
  });
});
["dragleave", "drop"].forEach(eventName => {
  dropZone.addEventListener(eventName, e => {
    e.preventDefault();
    dropZone.classList.remove("dragover");
  });
});
dropZone.addEventListener("drop", e => {
  const file = e.dataTransfer.files[0];
  if (file) updatePreview(file);
});

removeImage.addEventListener("click", () => {
  selectedFile = null;
  fileInput.value = "";
  if (objectUrl) URL.revokeObjectURL(objectUrl);
  objectUrl = null;
  previewImage.removeAttribute("src");
  previewWrap.classList.remove("visible");
  uploadPrompt.style.display = "grid";
  predictBtn.disabled = true;
  setStatus("");
});

samplesBtn.addEventListener("click", e => {
  e.stopPropagation();
  samplesMenu.classList.toggle("open");
});

document.addEventListener("click", e => {
  if (!samplesMenu.contains(e.target) && e.target !== samplesBtn) {
    samplesMenu.classList.remove("open");
  }
});

function createSampleCard(src, index) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "sample-item";
  button.innerHTML = `<img class="sample-thumb" src="${src}" alt="Sample ${index + 1}"><span class="sample-label">Sample ${String(index + 1).padStart(2, "0")}</span>`;
  button.addEventListener("click", async () => {
    try {
      const response = await fetch(src);
      const blob = await response.blob();
      const file = new File([blob], `sample${index + 1}.jpeg`, {type: blob.type || "image/jpeg"});
      updatePreview(file, `Sample ${String(index + 1).padStart(2, "0")}`);
      samplesMenu.classList.remove("open");
    } catch {
      setStatus("For sample selection, open this project using VS Code Live Server (not directly as a file).", true);
    }
  });
  sampleGrid.appendChild(button);
}
sampleFiles.forEach(createSampleCard);

predictBtn.addEventListener("click", async () => {
  if (!selectedFile) return;

  if (API_URL.includes("PASTE_YOUR_HUGGING_FACE")) {
    setStatus("Add your Hugging Face /predict URL in js/predict.js first.", true);
    return;
  }

  predictBtn.disabled = true;
  setStatus("Analyzing image…");

  try {
    const formData = new FormData();
    formData.append("file", selectedFile);

    const response = await fetch(API_URL, {
      method: "POST",
      body: formData
    });

    const data = await response.json();

    if (!response.ok || data.success === false || data.error) {
      throw new Error(data.message || data.error || "Prediction failed.");
    }

    sessionStorage.setItem("aptMiaOriginalImage", previewImage.src);
    sessionStorage.setItem("aptMiaResult", JSON.stringify(data));
    window.location.href = "result.html";
  } catch (error) {
    console.error(error);
    setStatus(error.message || "Prediction failed. Please try again.", true);
    predictBtn.disabled = false;
  }
});
