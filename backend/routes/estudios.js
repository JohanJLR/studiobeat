const router = require('express').Router();
const c = require('../controllers/estudios');
const idValido = require('../middlewares/idValido');

router.get('/', c.listar);
router.get('/:id', idValido, c.buscar);
router.post('/', c.crear);
router.put('/:id', idValido, c.actualizar);
router.delete('/:id', idValido, c.eliminar);

module.exports = router;
