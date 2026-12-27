
function SectionPage({ title, description }) {
  return (
    <div className="section-page">
      <div className="section-page-header">
        <span className="section-eyebrow">H2M LIFEOS WORKSPACE</span>
        <h2>{title}</h2>
        <p>{description}</p>
      </div>

      <div className="section-page-content">
        <p>
          Your {title.toLowerCase()} workspace will be developed here.
        </p>
      </div>
    </div>
  );
}

export default SectionPage;
