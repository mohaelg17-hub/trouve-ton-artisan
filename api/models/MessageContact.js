const mongoose = require('mongoose');

// Document MongoDB : un message envoyé à un artisan via le formulaire de contact.
// Le schéma est souple (NoSQL) mais on valide quand même les champs importants.
const messageContactSchema = new mongoose.Schema(
  {
    artisanId: { type: Number, required: true, index: true },
    artisanNom: { type: String, required: true },
    expediteur: {
      nom: { type: String, required: true, maxlength: 100 },
      email: { type: String, required: true, maxlength: 150 },
    },
    objet: { type: String, required: true, maxlength: 200 },
    message: { type: String, required: true, maxlength: 2000 },
    statut: { type: String, enum: ['envoye', 'echec'], default: 'envoye' },
  },
  {
    timestamps: true, // ajoute createdAt et updatedAt automatiquement
    collection: 'messages_contact',
  }
);

module.exports = mongoose.model('MessageContact', messageContactSchema);
