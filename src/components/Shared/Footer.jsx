import React from 'react';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-container">
        {/* Sección 1: Marca y Descripción */}
        <div className="footer-section footer-brand">
          <h3>🏪 ElectroMarket</h3>
          <p className="footer-description">
            Tu tienda de electrónica de confianza con la mejor selección de productos tecnológicos. 
            Descubre la tecnología del futuro hoy.
          </p>
          <div className="footer-social-icons">
            <a href="#" aria-label="Facebook" className="social-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
              </svg>
            </a>
            <a href="#" aria-label="Twitter" className="social-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
              </svg>
            </a>
            <a href="#" aria-label="Instagram" className="social-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
              </svg>
            </a>
          </div>
        </div>

        {/* Sección 2: Atención al Cliente */}
        <div className="footer-section">
          <h4>Atención al Cliente</h4>
          <ul>
            <li><a href="#contacto">Contacto</a></li>
            <li><a href="#ayuda">Centro de Ayuda</a></li>
            <li><a href="#envios">Información de Envíos</a></li>
            <li><a href="#devoluciones">Devoluciones</a></li>
            <li><a href="#terminos">Términos y Condiciones</a></li>
          </ul>
        </div>

        {/* Sección 3: Contáctanos */}
        <div className="footer-section">
          <h4>Contáctanos</h4>
          <div className="footer-contact">
            <div className="contact-item">
              <span className="contact-icon">📞</span>
              <span>(01) 644-9191</span>
            </div>
            <div className="contact-item">
              <span className="contact-icon">✉</span>
              <span>info@electromarket.com</span>
            </div>
            <div className="contact-item">
              <span className="contact-icon">💬</span>
              <span>+51 955 079 929</span>
            </div>
          </div>
        </div>

        {/* Sección 4: Formas de Pago */}
        <div className="footer-section">
          <h4>Formas de Pago</h4>
          <div className="payment-methods">
            <div className="payment-card">
              <svg width="50" height="32" viewBox="0 0 50 32" fill="none">
                <rect width="50" height="32" rx="4" fill="#EB001B"/>
                <circle cx="18" cy="16" r="7" fill="#F79E1B"/>
                <circle cx="22" cy="16" r="7" fill="#FF5F00"/>
                <path d="M20 10c0 3.314 1.343 6.314 3.5 8.5-2.157 2.186-3.5 5.186-3.5 8.5" stroke="#fff" strokeWidth="1.5" fill="none"/>
              </svg>
            </div>
            <div className="payment-card">
              <svg width="50" height="32" viewBox="0 0 50 32" fill="none">
                <rect width="50" height="32" rx="4" fill="#1434CB"/>
                <text x="25" y="20" fill="#fff" fontSize="14" fontWeight="bold" textAnchor="middle" fontFamily="Arial, sans-serif">VISA</text>
              </svg>
            </div>
          </div>
          <p className="payment-secure">Paga de forma segura.</p>
        </div>
      </div>

      {/* Barra Inferior */}
      <div className="footer-bottom">
        <div className="footer-bottom-content">
          <p>&copy; {new Date().getFullYear()} ElectroMarket. Todos los derechos reservados.</p>
          <div className="footer-links">
            <a href="#privacidad">Política de Privacidad</a>
            <span>|</span>
            <a href="#cookies">Política de Cookies</a>
            <span>|</span>
            <a href="#terminos-uso">Términos de Uso</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
