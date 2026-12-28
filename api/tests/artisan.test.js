// Tests des routes artisans et catégories, avec la base MySQL simulée.
const request = require('supertest');

jest.mock('../models', () => ({
  Artisan: { findAll: jest.fn(), findByPk: jest.fn() },
  Specialite: {},
  Categorie: { findAll: jest.fn() },
}));

const app = require('../app');
const { Artisan, Categorie } = require('../models');

beforeEach(() => jest.clearAllMocks());

describe('GET /api/categories', () => {
  test('renvoie la liste des catégories', async () => {
    Categorie.findAll.mockResolvedValue([{ id: 1, nom: 'Bâtiment' }]);

    const res = await request(app).get('/api/categories');

    expect(res.status).toBe(200);
    expect(res.body).toEqual([{ id: 1, nom: 'Bâtiment' }]);
  });
});

describe('GET /api/artisans', () => {
  test('filtre par catégorie', async () => {
    Artisan.findAll.mockResolvedValue([]);

    const res = await request(app).get('/api/artisans?categorie=2');

    expect(res.status).toBe(200);
    const options = Artisan.findAll.mock.calls[0][0];
    expect(options.include[0].include[0].where).toEqual({ id: '2' });
  });

  test('ne renvoie que les artisans du mois avec top=true', async () => {
    Artisan.findAll.mockResolvedValue([]);

    await request(app).get('/api/artisans?top=true');

    expect(Artisan.findAll.mock.calls[0][0].where).toEqual({ top: true });
  });

  test('refuse une catégorie qui n\'est pas un entier (400)', async () => {
    const res = await request(app).get('/api/artisans?categorie=1%20OR%201=1');

    expect(res.status).toBe(400);
    expect(Artisan.findAll).not.toHaveBeenCalled();
  });

  test('refuse une recherche trop longue (400)', async () => {
    const res = await request(app).get(`/api/artisans?recherche=${'a'.repeat(101)}`);

    expect(res.status).toBe(400);
  });
});

describe('GET /api/artisans/:id', () => {
  test('renvoie l\'artisan demandé', async () => {
    Artisan.findByPk.mockResolvedValue({ id: 1, nom: 'Vallis Bellemare' });

    const res = await request(app).get('/api/artisans/1');

    expect(res.status).toBe(200);
    expect(res.body.nom).toBe('Vallis Bellemare');
  });

  test('renvoie 404 si l\'artisan n\'existe pas', async () => {
    Artisan.findByPk.mockResolvedValue(null);

    const res = await request(app).get('/api/artisans/999');

    expect(res.status).toBe(404);
  });

  test('refuse un identifiant invalide (400)', async () => {
    const res = await request(app).get('/api/artisans/abc');

    expect(res.status).toBe(400);
  });
});

describe('Sécurité', () => {
  test('ajoute les en-têtes de sécurité Helmet', async () => {
    Categorie.findAll.mockResolvedValue([]);

    const res = await request(app).get('/api/categories');

    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });

  test('renvoie 404 sur une route inconnue', async () => {
    const res = await request(app).get('/api/inexistant');

    expect(res.status).toBe(404);
  });
});
