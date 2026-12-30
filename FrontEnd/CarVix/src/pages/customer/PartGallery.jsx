import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function PartGallery({ photo, images, name }) {
  const [index, setIndex] = useState(0);
  const photos = [];
  if (photo) photos.push(photo);
  for (const image of images || []) {
    if (image.url && !photos.includes(image.url)) photos.push(image.url);
  }
  return (
    <div className="part-preview">
      {photos.length ? (
        <img src={photos[index]} alt={name} />
      ) : (
        "No image available"
      )}
      {photos.length > 1 && (
        <div className="photo-controls">
          <button
            aria-label="Previous photo"
            disabled={!index}
            onClick={() => setIndex(index - 1)}
          >
            <ChevronLeft />
          </button>
          <span aria-live="polite">
            {index + 1} / {photos.length}
          </span>
          <button
            aria-label="Next photo"
            disabled={index === photos.length - 1}
            onClick={() => setIndex(index + 1)}
          >
            <ChevronRight />
          </button>
        </div>
      )}
    </div>
  );
}
