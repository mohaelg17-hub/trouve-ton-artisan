import { Helmet } from 'react-helmet-async';
import contenus from './contenus';

// Un seul composant pour les quatre pages légales : le contenu dépend de la prop "page".
function LegalPage({ page }) {
  const { titre, sections } = contenus[page];

  return (
    <>
      <Helmet>
        <title>{titre} – Trouve ton artisan !</title>
        <meta name="description" content={`${titre} de Trouve ton artisan.`} />
      </Helmet>

      <div className="container py-4">
        <h1>{titre}</h1>
        {sections.map((section) => (
          <section key={section.titre} className="mb-4">
            <h2 className="h4">{section.titre}</h2>
            {section.paragraphes.map((paragraphe) => (
              <p key={paragraphe}>{paragraphe}</p>
            ))}
          </section>
        ))}
      </div>
    </>
  );
}

export default LegalPage;
