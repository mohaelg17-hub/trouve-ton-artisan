import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import api from '../../api';

const formulaireVide = { nom: '', email: '', objet: '', message: '' };

function ArtisanDetail() {
  const { id } = useParams();
  // Résultat du chargement, mémorisé avec l'id demandé (état "chargement" calculé, pas stocké)
  const [fiche, setFiche] = useState({ id: null, artisan: null, etat: null });
  const [formData, setFormData] = useState(formulaireVide);
  const [envoiEnCours, setEnvoiEnCours] = useState(false);
  const [statut, setStatut] = useState(null); // null | { type: 'success' | 'error', texte }

  useEffect(() => {
    let annule = false;

    api.get(`/api/artisans/${id}`)
      .then((response) => {
        if (!annule) setFiche({ id, artisan: response.data, etat: 'ok' });
      })
      .catch((error) => {
        if (annule) return;
        // 404 (artisan inexistant) ou 400 (identifiant invalide) : on affiche "introuvable"
        if ([400, 404].includes(error.response?.status)) {
          setFiche({ id, artisan: null, etat: 'introuvable' });
        } else {
          console.error(error);
          setFiche({ id, artisan: null, etat: 'erreur' });
        }
      });

    return () => { annule = true; };
  }, [id]);

  const aJour = fiche.id === id;
  const artisan = aJour ? fiche.artisan : null;
  const introuvable = aJour && fiche.etat === 'introuvable';
  const erreurChargement = aJour && fiche.etat === 'erreur';

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setEnvoiEnCours(true);
    setStatut(null);

    api.post(`/api/contact/${id}`, formData)
      .then(() => {
        setStatut({ type: 'success', texte: 'Message envoyé avec succès ! Une réponse vous sera apportée sous 48h.' });
        setFormData(formulaireVide);
      })
      .catch((error) => {
        // On affiche le message renvoyé par l'API (ex. "L'adresse email n'est pas valide.")
        const texte = error.response?.data?.message || 'Une erreur est survenue, réessayez.';
        setStatut({ type: 'error', texte });
      })
      .finally(() => setEnvoiEnCours(false));
  };

  if (introuvable) {
    return (
      <div className="container py-4">
        <h1>Artisan introuvable</h1>
        <p>Cet artisan n'existe pas ou n'est plus référencé.</p>
        <Link to="/artisans">Voir tous les artisans</Link>
      </div>
    );
  }

  if (erreurChargement) {
    return (
      <p className="container py-4 text-danger" role="alert">
        Impossible de charger cet artisan pour le moment. Réessayez plus tard.
      </p>
    );
  }

  if (!artisan) return <p className="container py-4" role="status">Chargement...</p>;

  return (
    <div className="container py-4">
      <Helmet>
        <title>{artisan.nom} – Trouve ton artisan !</title>
        <meta name="description" content={`Contactez ${artisan.nom}, ${artisan.Specialite?.nom} à ${artisan.ville}.`} />
      </Helmet>

      <h1>{artisan.nom}</h1>
      <p>{artisan.Specialite?.nom} — {artisan.ville}</p>
      <p>Note : {artisan.note} / 5</p>

      <h2>À propos</h2>
      <p>{artisan.a_propos}</p>

      {artisan.site_web && (
        <p><a href={artisan.site_web} target="_blank" rel="noopener noreferrer">Site web</a></p>
      )}

      <h2>Contactez {artisan.nom}</h2>
      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label htmlFor="nom" className="form-label">Nom</label>
          <input type="text" id="nom" name="nom" className="form-control" maxLength={100} value={formData.nom} onChange={handleChange} required />
        </div>
        <div className="mb-3">
          <label htmlFor="email" className="form-label">Email</label>
          <input type="email" id="email" name="email" className="form-control" maxLength={150} value={formData.email} onChange={handleChange} required />
        </div>
        <div className="mb-3">
          <label htmlFor="objet" className="form-label">Objet</label>
          <input type="text" id="objet" name="objet" className="form-control" maxLength={200} value={formData.objet} onChange={handleChange} required />
        </div>
        <div className="mb-3">
          <label htmlFor="message" className="form-label">Message</label>
          <textarea id="message" name="message" className="form-control" rows="4" maxLength={2000} value={formData.message} onChange={handleChange} required></textarea>
        </div>
        <button type="submit" className="btn btn-primary" disabled={envoiEnCours}>
          {envoiEnCours ? 'Envoi en cours...' : 'Envoyer'}
        </button>
      </form>

      <div aria-live="polite">
        {statut && (
          <p className={`mt-3 ${statut.type === 'success' ? 'text-success' : 'text-danger'}`}>
            {statut.texte}
          </p>
        )}
      </div>
    </div>
  );
}

export default ArtisanDetail;
