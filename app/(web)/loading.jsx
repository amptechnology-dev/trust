export default function Loading({ leaving = false }) {
  return (
    <div className="trust-loader" data-leaving={leaving} role="status" aria-label="Loading Trust">
      <strong>Trust</strong>
      <span aria-hidden="true" />
    </div>
  );
}
