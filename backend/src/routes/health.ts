import { Router } from 'express'
import { HealthController } from '../controllers/HealthController'

const router = Router()
const healthController = new HealthController()

router.get('/', healthController.getHealth)
router.get('/status', healthController.getStatus)
router.get('/metrics', healthController.getMetrics)

export default router