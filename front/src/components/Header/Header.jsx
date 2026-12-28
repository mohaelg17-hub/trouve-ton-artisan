import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Header.scss';
import logo from '../../assets/Logo.png';
import api from '../../api';

function Header() {
  const [categories, setCategories] = useState([]);
  const [recherche, setRecherche] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/api/categories')
      .then((response) => {
        setCategories(response.data);
      })
      .catch((error) => {
        console.error('Erreur lors de la récupération des catégories :', error);
      });
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (recherche.trim() !== '') {
      navigate(`/artisans?recherche=${encodeURIComponent(recherche)}`);
    }
  };

  return (
    <header className="site-header">
      {/* Mobile : logo et recherche sur la 1re ligne, menu en dessous. Desktop (lg) : tout sur une ligne */}
      <div className="container site-header__inner py-3">

        <Link to="/" className="site-header__logo">
          <img src={logo} alt="Trouve ton artisan !" className="site-header__logo-img" />
        </Link>

        <nav className="site-header__nav" aria-label="Catégories d'artisans">
          <ul className="d-flex flex-wrap list-unstyled mb-0">
            {categories.map((categorie) => (
              <li key={categorie.id}>
                <Link to={`/artisans?categorie=${categorie.id}`}>{categorie.nom}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <form className="site-header__search d-flex" role="search" onSubmit={handleSearchSubmit}>
          <input
            type="search"
            className="form-control"
            placeholder="Rechercher un artisan..."
            aria-label="Rechercher un artisan"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
          />
          <button className="btn btn-primary" type="submit">
            Rechercher
          </button>
        </form>

      </div>
    </header>
  );
}

export default Header;