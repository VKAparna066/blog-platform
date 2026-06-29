export default function Footer() {
  return (
    <footer
      style={{
        borderTop: '1.5px solid var(--color-border)',
        padding: '28px 24px',
        textAlign: 'center'
      }}
    >
      <p className="mono-label">Marginalia — built with Express, SQLite &amp; React</p>
    </footer>
  );
}
