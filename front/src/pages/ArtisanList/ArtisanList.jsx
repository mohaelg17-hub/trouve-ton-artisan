import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import ArtisanCard from '../../components/ArtisanCard/ArtisanCard';
import { Helmet } from 'react-helmet-async';
import api from '../../api';

function ArtisanList() {
  const [searchParams] = useSearchParams();
  const categorie = searchParams.get('categorie');
  const recherche = searchParams.get('recherche');

  // Chaque résultat est mémorisé avec la "clé" de la requête qui l'a produit.
  // Si la clé ne correspond pas aux filtres actuels, c'est qu'on est en train de charger :
  // l'état "chargement" est donc calculé, pas stocké.
  const cle = `${categorie}|${recherche}`;
  const [resultat, setResultat] = useState({ cle: null, artisans: [], erreur: false });

  useEffect(() => {
    let annule = false; // évite d'afficher une réponse arrivée après un changement de filtre

    api.get('/api/artisans', {
      params: { categorie, recherche },
    })
      .then((response) => {
        if (!annule) setResultat({ cle, artisans: response.data, erreur: false });
      })
      .catch((error) => {
        console.error('Erreur lors de la récupération des artisans :', error);
        if (!annule) setResultat({ cle, artisans: [], erreur: true });
      });

    return () => { annule = true; };
  }, [cle, categorie, recherche]);

  const chargement = resultat.cle !== cle;
  const { artisans, erreur } = resultat;

  // Le titre s'adapte au filtre : nom de la catégorie (via le premier résultat) ou recherche
  let titre = 'Liste des artisans';
  if (recherche) {
    titre = `Résultats pour « ${recherche} »`;
  } else if (categorie && artisans.length > 0) {
    titre = artisans[0].Specialite?.Categorie?.nom ?? titre;
  }

  return (
    <>
      <Helmet>
        <title>{titre} – Trouve ton artisan !</title>
        <meta name="description" content="Parcourez la liste des artisans de la région Auvergne-Rhône-Alpes, filtrez par catégorie ou recherchez par nom." />
      </Helmet>

      <div className="container py-4">
        <h1>{titre}</h1>

        {chargement && <p role="status">Chargement des artisans...</p>}

        {!chargement && erreur && (
          <p className="text-danger" role="alert">
            Impossible de charger les artisans pour le moment. Réessayez plus tard.
          </p>
        )}

        {!chargement && !erreur && artisans.length === 0 && (
          <p>Aucun artisan ne correspond à votre recherche.</p>
        )}

        {!chargement && !erreur && artisans.length > 0 && (
          <div className="row g-3">
            {artisans.map((artisan) => (
              <div className="col-12 col-md-6 col-lg-4" key={artisan.id}>
                <ArtisanCard artisan={artisan} />
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

export default ArtisanList;
