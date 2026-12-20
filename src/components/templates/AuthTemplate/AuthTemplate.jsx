import './AuthTemplate.css';

export function AuthTemplate({
  logoSrc = '',
  brandSubtitle = 'E-LEARNING',
  brandTitle = 'UNTAG SURABAYA',
  children,
}) {
  return (
    <div className="tpl-auth">
      <header className="tpl-auth__brand">
        <div className="tpl-auth__brand-inner">
          <div className="tpl-auth__logo-wrap">
            {logoSrc && (
              <img
                src={logoSrc}
                alt="Logo Universitas 17 Agustus 1945 Surabaya"
                width="120"
                height="121"
                fetchPriority="high"
                decoding="async"
                className="tpl-auth__logo-img"
              />
            )}
          </div>
          <p className="tpl-auth__brand-subtitle">{brandSubtitle}</p>
          <p className="tpl-auth__brand-title">{brandTitle}</p>
        </div>
      </header>

      <main className="tpl-auth__main">
        <div className="tpl-auth__card">{children}</div>
      </main>
    </div>
  );
}