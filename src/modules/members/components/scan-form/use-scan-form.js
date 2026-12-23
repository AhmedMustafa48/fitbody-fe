import { useMutation } from "@tanstack/react-query";
import apiClient from "@lib/api-client";

const MAX_SIDE = 2000;

// Phone photos are large, so shrink them before uploading
const toJpeg = async (file) => {
  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error("This file can't be opened. Please use a JPG or PNG photo.");
  }
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
  if (!blob) throw new Error("This photo could not be processed. Please try another one.");
  return blob;
};

export const useScanForm = () =>
  useMutation({
    mutationFn: async (file) => {
      const photo = await toJpeg(file);
      const { data } = await apiClient.post("/members/scan-form", photo, {
        headers: { "Content-Type": "image/jpeg" },
      });
      return data.fields;
    },
  });
