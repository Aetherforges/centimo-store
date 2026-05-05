import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { uploadImage } from "@/lib/uploadImage";

export default function QRManager() {
  const [qrFile, setQrFile] = useState(null);
  const [qrUrl, setQrUrl] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    loadQr();
  }, []);

  async function loadQr() {
    const { data } = await supabase
      .from("gcash_qr")
      .select("id,image_url,active")
      .eq("active", true)
      .order("id", { ascending: false })
      .limit(1)
      .maybeSingle();

    setQrUrl(data?.image_url || "");
  }

  async function uploadQr(event) {
    event.preventDefault();
    if (!qrFile) return;

    setError("");

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        setError("Admin login is required before uploading QR images.");
        return;
      }

      const imageUrl = await uploadImage("qr-images", "gcash", qrFile);
      await supabase.from("gcash_qr").update({ active: false }).eq("active", true);
      const { error: insertError } = await supabase
        .from("gcash_qr")
        .insert({ image_url: imageUrl, active: true });

      if (insertError) throw insertError;
      await loadQr();
      setQrFile(null);
    } catch (qrError) {
      setError(qrError.message);
    }
  }

  async function deleteQr() {
    setError("");
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        setError("Admin login is required before deleting QR images.");
        return;
      }

      const { error: updateError } = await supabase
        .from("gcash_qr")
        .update({ active: false })
        .eq("active", true);

      if (updateError) throw updateError;
      setQrUrl("");
    } catch (qrError) {
      setError(qrError.message);
    }
  }

  return (
    <section className="admin-panel">
      <h1>GCash QR Manager</h1>
      <form className="admin-form" onSubmit={uploadQr}>
        <label className="upload-button">
          <input
            type="file"
            accept="image/*"
            onChange={(event) => setQrFile(event.target.files?.[0] || null)}
          />
          Upload QR Image
        </label>
        <button className="primary-button" type="submit" disabled={!qrFile}>
          Save QR
        </button>
      </form>
      {error ? <p className="form-error">{error}</p> : null}
      {qrUrl ? (
        <div className="qr-manager-preview">
          <img src={qrUrl} alt="Active GCash QR" />
          <button type="button" onClick={deleteQr}>
            Delete QR Image
          </button>
        </div>
      ) : null}
    </section>
  );
}
