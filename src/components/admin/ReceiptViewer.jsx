export default function ReceiptViewer({ url }) {
  if (!url) {
    return <p className="muted">No receipt uploaded.</p>;
  }

  return (
    <div className="receipt-viewer">
      <img src={url} alt="Payment receipt" />
    </div>
  );
}
