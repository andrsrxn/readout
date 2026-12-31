import { generateApiResponseSuccess } from '../../utils/api'
import { COMPANY } from '@readout/constants/company'
import { Hono } from 'hono'
import scanRoutes from './scan'

const app = new Hono()
  .get('/', c =>
    generateApiResponseSuccess({
      c,
      data: `Welcome to ${COMPANY.fullName} API V1!`,
    })
  )
  .route('/scan', scanRoutes)

export default app
