import { IconCheckCircle, IconWarningTriangle } from '@andrsrxn/icons'
import type { ScanReport } from '@readout/constants/scan'
import { AccessibilityPassesList } from '@/components/scan/accessibility-passes'
import { AccessibilityViolationsList } from '@/components/scan/accessibility-violations'
import { CheckerCard } from '@/components/scan/checker-card'
import { Badge } from '@/components/ui/badge'

export const AccessibilityChecks = ({
  accessibilityData,
}: {
  accessibilityData: ScanReport['accessibility']
}) => {
  const { violations, passes, incomplete } = accessibilityData
  return (
    <div className='mt-8 grid'>
      {violations.length > 0 && (
        <CheckerCard
          title={
            <>
              <IconWarningTriangle className='size-4 text-amber-500' />
              Issues Found
            </>
          }
          value={
            violations.length > 0 && (
              <Badge variant='secondary'>
                {violations.length} violation
                {violations.length > 1 ? 's' : ''}
              </Badge>
            )
          }
          description={
            violations.length > 0 &&
            'The following issues make accessibility difficult for some users.'
          }>
          <AccessibilityViolationsList violations={violations} />
        </CheckerCard>
      )}
      {incomplete.length > 0 && (
        <CheckerCard
          title={
            <>
              <IconWarningTriangle className='size-4 text-amber-500' /> Manual Review Issues Found
            </>
          }
          value={
            incomplete.length > 0 && (
              <Badge variant='secondary'>
                {incomplete.length} issue
                {incomplete.length > 1 ? 's' : ''}
              </Badge>
            )
          }
          description={
            incomplete.length > 0 &&
            'The following issues require manual review to determine if they make accessibility difficult for some users.'
          }>
          <AccessibilityViolationsList violations={incomplete} />
        </CheckerCard>
      )}

      {passes.length > 0 && (
        <CheckerCard
          title={
            <>
              <IconCheckCircle className='size-4 text-emerald-500' /> Checks Passed
            </>
          }

          value={
            passes.length > 0 && (
              <Badge variant='secondary'>
                {passes.length} passes
                {passes.length > 1 ? 's' : ''}
              </Badge>
            )
          }
          description={
            passes.length > 0 && 'The following list pass the checks performed by the engine.'
          }>
          <AccessibilityPassesList passes={passes} />
        </CheckerCard>
      )}
    </div>
  )
}
