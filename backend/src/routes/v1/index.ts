import { Router } from 'express';

import auth from './auth';
import users from './users';
import atelier from './atelier';

const router = Router();

router.use('/auth', auth);
router.use('/users', users);
router.use('/', atelier);

export default router;
