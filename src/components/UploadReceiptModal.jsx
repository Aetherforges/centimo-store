import { useState } from "react";
import { uploadImage } from "@/lib/uploadImage";

export default function UploadReceiptModal({ onUploaded }) {
  const [preview, setPreview] = useState("");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function handleChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    setError("");
    setUploading(true);
    setPreview(URL.createObjectURL(file));

    try {
      const url = await uploadImage("receipts", "payments", file);
      onUploaded(url);
    } catch (uploadError) {
      setError(uploadError.message);
      onUploaded("");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="upload-panel">
      <label className="upload-button">
        <input type="file" accept="image/*" onChange={handleChange} />
        Upload Receipt
      </label>
      {uploading ? <p className="muted">Uploading receipt...</p> : null}
      {error ? <p className="form-error">{error}</p> : null}
      {preview ? <img className="receipt-preview" src={preview} alt="Payment receipt" /> : null}
    </div>
  );
}
