import { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  Crop,
  Move,
  RotateCcw,
  RotateCw,
  X,
  ZoomIn,
} from "lucide-react";
import "./imageCropModal.css";
import { useModalScrollLock } from "../../utils/useModalScrollLock";

const IMAGE_QUALITY = 0.88;

const loadImage = (src) =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Unable to process image."));
    image.src = src;
  });

const getCroppedImageDataUrl = async ({
  src,
  frameWidth,
  frameHeight,
  displayedWidth,
  displayedHeight,
  dragX,
  dragY,
  rotation,
  outputWidth,
  outputHeight,
}) => {
  const image = await loadImage(src);

  const canvas = document.createElement("canvas");
  canvas.width = outputWidth;
  canvas.height = outputHeight;

  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("Unable to process image.");
  }

  const scaleX = outputWidth / frameWidth;
  const scaleY = outputHeight / frameHeight;

  context.fillStyle = "#0b1410";
  context.fillRect(0, 0, outputWidth, outputHeight);

  context.save();
  context.translate(
    outputWidth / 2 + dragX * scaleX,
    outputHeight / 2 + dragY * scaleY
  );
  context.rotate((rotation * Math.PI) / 180);
  context.drawImage(
    image,
    -(displayedWidth * scaleX) / 2,
    -(displayedHeight * scaleY) / 2,
    displayedWidth * scaleX,
    displayedHeight * scaleY
  );
  context.restore();

  return canvas.toDataURL("image/jpeg", IMAGE_QUALITY);
};

const ImageCropModal = ({
  file,
  aspectRatio = 1,
  title,
  outputWidth,
  outputHeight,
  confirmLabel = "Save",
  onCancel,
  onConfirm,
}) => {
  const [imageSrc, setImageSrc] = useState("");
  const [imageSize, setImageSize] = useState({ width: 0, height: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const dragStartRef = useRef({ pointerX: 0, pointerY: 0, startX: 0, startY: 0 });

  useEffect(() => {
    if (!file) return undefined;

    const objectUrl = URL.createObjectURL(file);
    setImageSrc(objectUrl);
    setZoom(1);
    setRotation(0);
    setDragOffset({ x: 0, y: 0 });

    loadImage(objectUrl)
      .then((image) => {
        setImageSize({ width: image.width, height: image.height });
      })
      .catch(() => {
        setImageSize({ width: 0, height: 0 });
      });

    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  const frameWidth = aspectRatio > 1.5 ? 420 : 320;
  const frameHeight = useMemo(
    () => Math.round(frameWidth / aspectRatio),
    [aspectRatio, frameWidth]
  );

  const displayDimensions = useMemo(() => {
    if (!imageSize.width || !imageSize.height) return null;

    const baseScale = Math.max(
      frameWidth / imageSize.width,
      frameHeight / imageSize.height
    );
    const scale = baseScale * zoom;

    return {
      width: imageSize.width * scale,
      height: imageSize.height * scale,
    };
  }, [frameHeight, frameWidth, imageSize.height, imageSize.width, zoom]);

  const handlePointerDown = (event) => {
    if (!displayDimensions) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setIsDragging(true);
    dragStartRef.current = {
      pointerX: event.clientX,
      pointerY: event.clientY,
      startX: dragOffset.x,
      startY: dragOffset.y,
    };
  };

  const handlePointerMove = (event) => {
    if (!isDragging) return;
    const dx = event.clientX - dragStartRef.current.pointerX;
    const dy = event.clientY - dragStartRef.current.pointerY;

    const maxBound = displayDimensions
      ? Math.max(displayDimensions.width, displayDimensions.height) * 0.75
      : 300;

    setDragOffset({
      x: Math.min(Math.max(dragStartRef.current.startX + dx, -maxBound), maxBound),
      y: Math.min(Math.max(dragStartRef.current.startY + dy, -maxBound), maxBound),
    });
  };

  const handlePointerUp = () => {
    setIsDragging(false);
  };

  const handleReset = () => {
    setZoom(1);
    setRotation(0);
    setDragOffset({ x: 0, y: 0 });
  };

  const handleConfirm = async () => {
    if (!imageSrc || !displayDimensions) return;

    try {
      setIsSaving(true);
      const croppedImage = await getCroppedImageDataUrl({
        src: imageSrc,
        frameWidth,
        frameHeight,
        displayedWidth: displayDimensions.width,
        displayedHeight: displayDimensions.height,
        dragX: dragOffset.x,
        dragY: dragOffset.y,
        rotation,
        outputWidth,
        outputHeight,
      });
      onConfirm(croppedImage);
    } catch {
      onCancel();
    } finally {
      setIsSaving(false);
    }
  };

  const isCircleCrop = aspectRatio === 1;
  useModalScrollLock(true);

  return (
    <div className="crop-modal-backdrop">
      <div
        className="crop-modal"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="crop-modal-header">
          <div className="crop-modal-title-group">
            <span className="crop-modal-icon">
              <Crop size={18} />
            </span>
            <div>
              <h3>{title}</h3>
              <p>Drag image manually, then adjust zoom and rotation</p>
            </div>
          </div>
          <button
            type="button"
            className="crop-close-btn"
            onClick={() => onCancel()}
            aria-label="Close crop modal"
          >
            <X size={18} />
          </button>
        </div>

        <div className="crop-preview-shell">
          <div
            className={`crop-preview-frame ${
              isCircleCrop ? "is-circle-guide" : ""
            } ${isDragging ? "is-dragging" : ""}`}
            style={{
              width: `${frameWidth}px`,
              height: `${frameHeight}px`,
              "--crop-aspect": `${aspectRatio}`,
            }}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
          >
            {imageSrc && displayDimensions ? (
              <img
                src={imageSrc}
                alt="Crop preview"
                draggable={false}
                className="crop-preview-image"
                style={{
                  width: `${displayDimensions.width}px`,
                  height: `${displayDimensions.height}px`,
                  transform: `translate(calc(-50% + ${dragOffset.x}px), calc(-50% + ${dragOffset.y}px)) rotate(${rotation}deg)`,
                }}
              />
            ) : null}
          </div>

          <div className="crop-drag-hint">
            <Move size={13} />
            <span>Drag image to reposition</span>
          </div>
        </div>

        <div className="crop-controls">
          <label className="crop-control-row">
            <div className="crop-control-label">
              <span className="crop-control-name">
                <ZoomIn size={15} />
                <span>Zoom</span>
              </span>
              <span className="crop-control-value">{zoom.toFixed(2)}×</span>
            </div>
            <input
              type="range"
              min="1"
              max="3"
              step="0.05"
              value={zoom}
              onChange={(event) => setZoom(Number(event.target.value))}
            />
          </label>

          <label className="crop-control-row">
            <div className="crop-control-label">
              <span className="crop-control-name">
                <RotateCw size={15} />
                <span>Rotate</span>
              </span>
              <span className="crop-control-value">{rotation}°</span>
            </div>
            <input
              type="range"
              min="-180"
              max="180"
              step="1"
              value={rotation}
              onChange={(event) => setRotation(Number(event.target.value))}
            />
          </label>
        </div>

        <div className="crop-modal-actions">
          <button
            type="button"
            className="crop-reset-btn"
            onClick={handleReset}
          >
            <RotateCcw size={15} />
            <span>Reset</span>
          </button>

          <div className="crop-action-right">
            <button
              type="button"
              className="crop-secondary-btn"
              onClick={() => onCancel()}
            >
              Cancel
            </button>
            <button
              type="button"
              className="crop-primary-btn"
              onClick={handleConfirm}
              disabled={isSaving}
            >
              <Check size={16} />
              <span>{isSaving ? "Saving..." : confirmLabel}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImageCropModal;
