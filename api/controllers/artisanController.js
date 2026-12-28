const { Artisan, Specialite, Categorie } = require('../models');
const { Op } = require('sequelize');
const validator = require('validator');

exports.getAllArtisans = async (req, res) => {
  try {
    const { categorie, recherche, top } = req.query;

    // Le paramètre catégorie doit être un entier positif
    if (categorie !== undefined && !validator.isInt(String(categorie), { min: 1 })) {
      return res.status(400).json({ message: 'Catégorie invalide.' });
    }
    // La recherche doit être une chaîne de 100 caractères maximum
    if (recherche !== undefined && (typeof recherche !== 'string' || recherche.length > 100)) {
      return res.status(400).json({ message: 'Recherche invalide.' });
    }

    const whereArtisan = {};
    if (recherche) {
      // Sequelize utilise des requêtes préparées : la valeur est échappée, pas d'injection SQL
      whereArtisan.nom = { [Op.like]: `%${recherche}%` };
    }
    if (top === 'true') {
      whereArtisan.top = true;
    }

    const whereCategorie = {};
    if (categorie) {
      whereCategorie.id = categorie;
    }

    const artisans = await Artisan.findAll({
      where: whereArtisan,
      include: [
        {
          model: Specialite,
          required: true,
          include: [
            {
              model: Categorie,
              required: true,
              where: whereCategorie,
            },
          ],
        },
      ],
    });

    res.json(artisans);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erreur serveur lors de la récupération des artisans.' });
  }
};

exports.getArtisanById = async (req, res) => {
  try {
    if (!validator.isInt(String(req.params.id), { min: 1 })) {
      return res.status(400).json({ message: "Identifiant d'artisan invalide." });
    }

    const artisan = await Artisan.findByPk(req.params.id, {
      include: [
        {
          model: Specialite,
          include: [{ model: Categorie }],
        },
      ],
    });

    if (!artisan) {
      return res.status(404).json({ message: 'Artisan non trouvé.' });
    }

    res.json(artisan);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};
