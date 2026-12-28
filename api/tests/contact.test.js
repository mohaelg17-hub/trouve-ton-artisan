// Jeu d'essai de la fonctionnalité la plus représentative : le formulaire de contact.
// Les bases de données et l'envoi d'email sont simulés (mocks) : les tests sont
// rapides, reproductibles et n'envoient aucun vrai email.
const request = require('supertest');

jest.mock('../models', () => ({
  Artisan: { findByPk: jest.fn() },
}));
jest.mock('../config/mailer', () => ({ sendMail: jest.fn() }));
jest.mock('../config/mongo', () => ({ isMongoConnected: jest.fn(() => true) }));
jest.mock('../models/MessageContact', () => ({ create: jest.fn(), aggregate: jest.fn() }));

const app = require('../app');
const { Artisan } = require('../models');
const transporter = require('../config/mailer');
const MessageContact = require('../models/MessageContact');
const { isMongoConnected } = require('../config/mongo');

const messageValide = {
  nom: 'Jean Dupont',
  email: 'jean.dupont@example.com',
  objet: 'Demande de devis',
  message: 'Bonjour, je souhaite un devis pour la rénovation de ma salle de bain.',
};

const artisanTrouve = { id: 1, nom: 'Vallis Bellemare', email: 'v.bellemare@gmail.com' };

beforeEach(() => {
  jest.clearAllMocks();
  isMongoConnected.mockReturnValue(true);
});

describe('POST /api/contact/:id', () => {
  test('envoie le message et l\'enregistre dans MongoDB quand tout est valide', async () => {
    Artisan.findByPk.mockResolvedValue(artisanTrouve);
    transporter.sendMail.mockResolvedValue({});

    const res = await request(app).post('/api/contact/1').send(messageValide);

    expect(res.status).toBe(200);
    expect(res.body.message).toBe('Message envoyé avec succès.');
    expect(transporter.sendMail).toHaveBeenCalledWith(
      expect.objectContaining({ to: 'v.bellemare@gmail.com', replyTo: 'jean.dupont@example.com' })
    );
    expect(MessageContact.create).toHaveBeenCalledWith(
      expect.objectContaining({ artisanId: 1, statut: 'envoye' })
    );
  });

  test('refuse un formulaire avec un champ manquant (400)', async () => {
    const res = await request(app)
      .post('/api/contact/1')
      .send({ ...messageValide, objet: '' });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Tous les champs sont obligatoires.');
    expect(transporter.sendMail).not.toHaveBeenCalled();
  });

  test('refuse un email invalide (400)', async () => {
    const res = await request(app)
      .post('/api/contact/1')
      .send({ ...messageValide, email: 'pas-un-email' });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe("L'adresse email n'est pas valide.");
  });

  test('refuse un message trop long (400)', async () => {
    const res = await request(app)
      .post('/api/contact/1')
      .send({ ...messageValide, message: 'a'.repeat(2001) });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Un ou plusieurs champs dépassent la longueur autorisée.');
  });

  test('refuse un champ qui n\'est pas du texte (tentative d\'injection d\'objet)', async () => {
    const res = await request(app)
      .post('/api/contact/1')
      .send({ ...messageValide, email: { $gt: '' } });

    expect(res.status).toBe(400);
  });

  test('refuse un identifiant d\'artisan invalide (400)', async () => {
    const res = await request(app).post('/api/contact/abc').send(messageValide);

    expect(res.status).toBe(400);
    expect(Artisan.findByPk).not.toHaveBeenCalled();
  });

  test('renvoie 404 si l\'artisan n\'existe pas', async () => {
    Artisan.findByPk.mockResolvedValue(null);

    const res = await request(app).post('/api/contact/999').send(messageValide);

    expect(res.status).toBe(404);
    expect(res.body.message).toBe('Artisan non trouvé.');
  });

  test('renvoie 500 et enregistre l\'échec si l\'email ne part pas', async () => {
    Artisan.findByPk.mockResolvedValue(artisanTrouve);
    transporter.sendMail.mockRejectedValue(new Error('SMTP indisponible'));
    jest.spyOn(console, 'error').mockImplementation(() => {});

    const res = await request(app).post('/api/contact/1').send(messageValide);

    expect(res.status).toBe(500);
    expect(MessageContact.create).toHaveBeenCalledWith(
      expect.objectContaining({ statut: 'echec' })
    );
  });

  test('envoie quand même le message si MongoDB est indisponible', async () => {
    isMongoConnected.mockReturnValue(false);
    Artisan.findByPk.mockResolvedValue(artisanTrouve);
    transporter.sendMail.mockResolvedValue({});

    const res = await request(app).post('/api/contact/1').send(messageValide);

    expect(res.status).toBe(200);
    expect(MessageContact.create).not.toHaveBeenCalled();
  });
});

describe('GET /api/contact/stats', () => {
  test('renvoie le nombre de messages par artisan', async () => {
    MessageContact.aggregate.mockResolvedValue([
      { artisanId: 1, artisanNom: 'Vallis Bellemare', nombreMessages: 3 },
    ]);

    const res = await request(app).get('/api/contact/stats');

    expect(res.status).toBe(200);
    expect(res.body[0].nombreMessages).toBe(3);
  });

  test('renvoie 503 si MongoDB est indisponible', async () => {
    isMongoConnected.mockReturnValue(false);

    const res = await request(app).get('/api/contact/stats');

    expect(res.status).toBe(503);
  });
});
