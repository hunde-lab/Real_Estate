const express = require('express');
const FavoriteController = require('../controllers/favoriteController');
const { authenticateJWT } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authenticateJWT); // All favorite actions require authentication

router.get('/', FavoriteController.getFavorites);
router.post('/', FavoriteController.addFavorite);
router.post('/toggle', FavoriteController.toggleFavorite);
router.get('/check', FavoriteController.checkStatus);
router.delete('/:id', FavoriteController.removeFavorite);

module.exports = router;
