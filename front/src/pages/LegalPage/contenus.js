// Contenu des pages légales, séparé du composant pour rester lisible.
// Chaque page est une liste de sections { titre, paragraphes }.
const contenus = {
  'mentions-legales': {
    titre: 'Mentions légales',
    sections: [
      {
        titre: 'Éditeur du site',
        paragraphes: [
          'Trouve ton artisan ! est un projet pédagogique réalisé dans le cadre de la préparation au titre professionnel Développeur Web et Web Mobile.',
          'Adresse de contact : 101 cours Charlemagne, CS 20033, 69269 Lyon Cedex 02, France.',
        ],
      },
      {
        titre: 'Hébergement',
        paragraphes: [
          'Interface : Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis.',
          "API : Render Services Inc., 525 Brannan St, San Francisco, CA 94107, États-Unis.",
          'Base de données : Clever Cloud SAS, 3 rue de l’Allier, 44000 Nantes, France.',
        ],
      },
      {
        titre: 'Propriété intellectuelle',
        paragraphes: [
          "Les textes, logos et éléments graphiques du site ne peuvent pas être réutilisés sans autorisation. Les informations des artisans présentées sur le site sont fictives.",
        ],
      },
    ],
  },
  'donnees-personnelles': {
    titre: 'Données personnelles',
    sections: [
      {
        titre: 'Données collectées',
        paragraphes: [
          'Lorsque vous utilisez le formulaire de contact, nous collectons votre nom, votre adresse email, l’objet et le contenu de votre message.',
        ],
      },
      {
        titre: 'Finalité',
        paragraphes: [
          "Ces données servent uniquement à transmettre votre demande à l'artisan choisi, qui pourra vous répondre directement par email. Une copie du message est conservée pour le suivi des demandes.",
        ],
      },
      {
        titre: 'Durée de conservation',
        paragraphes: ['Les messages sont conservés au maximum 12 mois, puis supprimés.'],
      },
      {
        titre: 'Vos droits',
        paragraphes: [
          "Conformément au RGPD, vous disposez d'un droit d'accès, de rectification et de suppression de vos données. Vous pouvez l'exercer en écrivant à l'adresse indiquée dans les mentions légales. Vous pouvez aussi adresser une réclamation à la CNIL (www.cnil.fr).",
        ],
      },
    ],
  },
  accessibilite: {
    titre: 'Accessibilité',
    sections: [
      {
        titre: 'Engagement',
        paragraphes: [
          "Nous voulons que le site soit utilisable par tous, y compris par les personnes en situation de handicap, en suivant le référentiel RGAA et les règles WCAG 2.1.",
        ],
      },
      {
        titre: 'Mesures mises en place',
        paragraphes: [
          'Structure de titres hiérarchisée, champs de formulaire associés à leur libellé, textes alternatifs sur les images, contrastes de couleurs suffisants et site utilisable au clavier.',
        ],
      },
      {
        titre: 'Signaler un problème',
        paragraphes: [
          "Si vous rencontrez une difficulté d'accès à un contenu, contactez-nous à l'adresse indiquée dans les mentions légales.",
        ],
      },
    ],
  },
  cookies: {
    titre: 'Cookies',
    sections: [
      {
        titre: 'Utilisation des cookies',
        paragraphes: [
          "Ce site n'utilise aucun cookie publicitaire ni de mesure d'audience. Aucun bandeau de consentement n'est donc nécessaire.",
        ],
      },
      {
        titre: 'Gérer les cookies',
        paragraphes: [
          'Vous pouvez à tout moment configurer votre navigateur pour bloquer ou supprimer les cookies.',
        ],
      },
    ],
  },
};

export default contenus;
