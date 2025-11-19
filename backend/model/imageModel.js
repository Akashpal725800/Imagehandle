const mongoose = require('mongoose');

const imageSchema = new mongoose.Schema({
    path: { type: String, required: true },
    filename: { type: String, required: true }
});

const ImageModel = mongoose.model('newimage', imageSchema);

module.exports = ImageModel;
