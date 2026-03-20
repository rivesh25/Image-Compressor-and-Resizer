const uploadBox = document.querySelector(".upload-box")
const previewImg = uploadBox.querySelector("img")
const fileInput = uploadBox.querySelector("input")
const widthInput = document.querySelector(".width input")
const heightInput = document.querySelector(".height input")
const ratioInput = document.querySelector(".ratio input")
const qualityInput = document.querySelector(".quality input")
const downloadBtn = document.querySelector(".download-btn")

let ogImageRatio;
let loadedFile = null;
let currentObjectUrl = null;

const loadFile = (e) => {
    const file = e.target.files[0];
    if (!file || !file.type.startsWith("image/")) return;

    loadedFile = file;
    if (currentObjectUrl) URL.revokeObjectURL(currentObjectUrl);
    currentObjectUrl = URL.createObjectURL(file);
    previewImg.src = currentObjectUrl;

    previewImg.addEventListener("load", () => {
        widthInput.value = previewImg.naturalWidth;
        heightInput.value = previewImg.naturalHeight;
        ogImageRatio = previewImg.naturalWidth / previewImg.naturalHeight;
        document.querySelector(".wrapper").classList.add("active");
        downloadBtn.disabled = false;
        if (currentObjectUrl) {
            URL.revokeObjectURL(currentObjectUrl);
            currentObjectUrl = null;
        }
    }, { once: true });

    previewImg.addEventListener("error", () => {
        loadedFile = null;
        downloadBtn.disabled = true;
        alert("Unable to load this image. Please choose another file.");
    }, { once: true });
}

const updateHeightFromWidth = () => {
    if (!ratioInput.checked || !ogImageRatio) return;
    const nextWidth = Number(widthInput.value);
    if (!nextWidth || nextWidth < 1) return;
    heightInput.value = Math.floor(nextWidth / ogImageRatio);
}

const updateWidthFromHeight = () => {
    if (!ratioInput.checked || !ogImageRatio) return;
    const nextHeight = Number(heightInput.value);
    if (!nextHeight || nextHeight < 1) return;
    widthInput.value = Math.floor(nextHeight * ogImageRatio);
}

widthInput.addEventListener("input", updateHeightFromWidth);
heightInput.addEventListener("input", updateWidthFromHeight);

const getOutputType = () => {
    if (!loadedFile) return "image/jpeg";
    const supportedTypes = ["image/jpeg", "image/png", "image/webp"];
    return supportedTypes.includes(loadedFile.type) ? loadedFile.type : "image/jpeg";
}

const buildDownloadName = (mimeType) => {
    const extensionMap = {
        "image/jpeg": "jpg",
        "image/png": "png",
        "image/webp": "webp"
    };
    const extension = extensionMap[mimeType] || "jpg";
    return `compressed-${Date.now()}.${extension}`;
}

const resizeAndDownload = () => {
    if (!loadedFile) return;

    const targetWidth = Math.max(1, Number(widthInput.value) || 1);
    const targetHeight = Math.max(1, Number(heightInput.value) || 1);
    const outputType = getOutputType();

    if (qualityInput.checked && outputType === "image/png") {
        alert("PNG quality compression is not supported by canvas output. Try JPEG or WebP for better compression.");
    }

    const canvas = document.createElement("canvas");
    const a = document.createElement("a");
    const ctx = canvas.getContext("2d");
    if (!ctx) {
        alert("Your browser could not create a canvas context for image export.");
        return;
    }
    const imgQuality = qualityInput.checked ? 0.7 : 1.0;
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    ctx.drawImage(previewImg, 0, 0, canvas.width, canvas.height);
    a.href = canvas.toDataURL(outputType, imgQuality);
    a.download = buildDownloadName(outputType);
    a.click();
}

const triggerUpload = () => {
    fileInput.value = "";
    fileInput.click();
};

uploadBox.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        triggerUpload();
    }
});

downloadBtn.addEventListener("click", resizeAndDownload);
fileInput.addEventListener("change", loadFile);
uploadBox.addEventListener("click", triggerUpload);