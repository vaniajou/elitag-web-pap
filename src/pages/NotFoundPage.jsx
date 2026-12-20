import { AppLayoutTemplate } from '../components/templates';
import { Button } from '../components/atoms';
import './NotFoundPage.css';

export function NotFoundPage({ logoSrc = '', onNavigate, onGoHome }) {
  return (
    <AppLayoutTemplate activeNav="beranda" onNavigate={onNavigate} logoSrc={logoSrc}>
      <section className="page-notfound" aria-labelledby="notfound-heading">
        <h1 id="notfound-heading" className="page-notfound__title">
          Halaman tidak ditemukan
        </h1>
        <p className="page-notfound__text">
          Alamat yang Anda buka tidak tersedia di ELITAG. Periksa kembali
          alamatnya atau kembali ke Beranda.
        </p>
        <div className="page-notfound__action">
          <Button variant="primer" onClick={onGoHome}>
            Kembali ke Beranda
          </Button>
        </div>
      </section>
    </AppLayoutTemplate>
  );
}
