/** biome-ignore-all lint/suspicious/noArrayIndexKey: won't change */

import { IconCheckCircle, IconExternalLink, IconWarningTriangle } from '@andrsrxn/icons'
import type { ScanReport } from '@readout/constants/scan'
import {
  CSP_DIRECTIVE_RULES,
  EXPOSED_SERVER_HEADERS,
  SECURITY_HEADER_RULES,
  WAF_PROVIDERS,
} from '@readout/constants/scan'
import { CheckerCard } from '@/components/scan/checker-card'
import { Badge } from '@/components/ui/badge'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

interface RuleMeta {
  label: string
  description?: string
  reference?: string
  suggestedValues?: readonly string[]
  kind: 'header' | 'directive'
}

const headerRuleByKey = new Map(SECURITY_HEADER_RULES.map(rule => [rule.id, rule]))

const cspRuleByDirective = new Map(CSP_DIRECTIVE_RULES.map(rule => [rule.directive, rule]))

export function resolveSecurityRuleMeta(id: string): RuleMeta {
  const headerRule = headerRuleByKey.get(id)
  if (headerRule) {
    return {
      label: headerRule.header,
      description: headerRule.description,
      reference: headerRule.reference,
      suggestedValues: headerRule.suggestedValues,
      kind: 'header',
    }
  }

  const directiveKey = id.startsWith('csp-') ? id.slice(4) : id
  const cspRule = cspRuleByDirective.get(directiveKey)
  if (cspRule) {
    return {
      label: `CSP Directive: ${cspRule.directive}`,
      description: cspRule.description,
      reference: cspRule.reference,
      suggestedValues: cspRule.suggestedValues,
      kind: 'directive',
    }
  }

  return {
    label: id,
    kind: 'header',
  }
}

// biome-ignore lint/complexity/noExcessiveLinesPerFunction: allowed
// biome-ignore lint/complexity/noExcessiveCognitiveComplexity: allowed
export const SecurityChecks = ({ securityData }: { securityData: ScanReport['security'] }) => {
  const {
    exposedHeaders,
    hasCorsPolicyHeaders,
    httpUrls,
    missingHeaders,
    insecureForms,
    insecureExternalLinks,
    consoleErrors,
    consoleWarnings,
    waf,
    noExploitPayloadsSent,
    noPortScanningPerformed,
  } = securityData

  const exposedSet = new Set<string>(EXPOSED_SERVER_HEADERS.map(h => h.toLowerCase()))
  const matchedExposedHeaders = (exposedHeaders ?? []).filter(h =>
    exposedSet.has(h.trim().toLowerCase())
  )
  const extraExposedHeaders = (exposedHeaders ?? []).filter(
    h => !exposedSet.has(h.trim().toLowerCase())
  )

  const missingHeaderRules = (missingHeaders ?? []).map(id => {
    const normalized = id.trim().toLowerCase()
    const rule = SECURITY_HEADER_RULES.find(
      entry => entry.id.toLowerCase() === normalized || entry.header.toLowerCase() === normalized
    )
    return { id, rule }
  })

  const matchedWafProviders = (waf?.providers ?? []).map(providerName => {
    const normalized = providerName.trim().toLowerCase()
    return (
      WAF_PROVIDERS.find(entry => entry.name.toLowerCase() === normalized)?.name ?? providerName
    )
  })

  const totalConsoleErrors = (consoleErrors ?? []).reduce(
    (sum, item) => sum + Math.max(item.count ?? 1, 1),
    0
  )
  const totalConsoleWarnings = (consoleWarnings ?? []).reduce(
    (sum, item) => sum + Math.max(item.count ?? 1, 1),
    0
  )

  const getHostname = (url: string) => {
    try {
      return new URL(url).hostname
    } catch {
      return url
    }
  }

  return (
    <div className='mt-8 grid'>
      {/* 1. Exposed Server Headers */}
      <CheckerCard
        title={
          matchedExposedHeaders.length === 0 ? (
            <>
              <IconCheckCircle className='size-4 text-emerald-500' /> No Exposed Server Headers
            </>
          ) : (
            <>
              <IconWarningTriangle className='size-4 text-amber-500' /> Exposed Server Headers
              Detected
            </>
          )
        }
        value={
          matchedExposedHeaders.length > 0 ? (
            <Badge variant='secondary'>{matchedExposedHeaders.length}</Badge>
          ) : undefined
        }
        description={
          matchedExposedHeaders.length > 0 &&
          'Server fingerprinting headers leak stack details and should be removed at the proxy, server, or app layer.'
        }>
        {(matchedExposedHeaders.length > 0 || extraExposedHeaders.length > 0) && (
          <div className='flex flex-wrap gap-1.5'>
            {matchedExposedHeaders.map(header => (
              <Badge key={header} variant='destructive'>
                {header}
              </Badge>
            ))}
            {extraExposedHeaders.map(header => (
              <Badge key={header} variant='secondary'>
                {header}
              </Badge>
            ))}
          </div>
        )}
      </CheckerCard>

      {/* 2. Missing Security Headers (with rule details & reference links) */}
      <CheckerCard
        title={
          missingHeaderRules.length === 0 ? (
            <>
              <IconCheckCircle className='size-4 text-emerald-500' /> All Security Headers Present
            </>
          ) : (
            <>
              <IconWarningTriangle className='size-4 text-amber-500' /> Missing Security Headers
            </>
          )
        }
        value={
          missingHeaderRules.length > 0 ? (
            <Badge variant='secondary'>{missingHeaderRules.length}</Badge>
          ) : undefined
        }
        description={
          missingHeaderRules.length > 0 &&
          'Configure these HTTP response headers to harden transport, framing, and cross-origin isolation.'
        }>
        <div className='grid'>
          {missingHeaderRules.map(({ id }) => {
            const meta = resolveSecurityRuleMeta(id)

            return (
              <div key={id} className='bg-card flex flex-col gap-1.5 border p-3.5 text-sm'>
                <div className='flex flex-wrap items-center justify-between gap-2'>
                  <div className='flex items-center gap-2'>
                    <code className='font-mono text-sm font-medium'>{meta.label}</code>
                  </div>

                  {meta.reference && (
                    <Tooltip>
                      <TooltipTrigger
                        render={
                          <a
                            href={meta.reference}
                            target='_blank'
                            rel='noopener noreferrer'
                            className='text-muted-foreground hover:text-foreground inline-flex items-center gap-1 text-sm hover:underline'
                          />
                        }>
                        <span>{getHostname(meta.reference)}</span>
                        <IconExternalLink className='size-4 shrink-0' />
                      </TooltipTrigger>
                      <TooltipContent>MDN Reference</TooltipContent>
                    </Tooltip>
                  )}
                </div>

                {meta.description && (
                  <p className='text-muted-foreground text-sm'>{meta.description}</p>
                )}

                {meta.suggestedValues && meta.suggestedValues.length > 0 && (
                  <div className='mt-1 flex flex-wrap items-center gap-1.5'>
                    <span className='text-sm font-medium'>Suggested:</span>
                    {meta.suggestedValues.map(suggestion => (
                      <Badge key={suggestion} variant='secondary'>
                        {suggestion}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </CheckerCard>

      {/* 3. CORS Policy Headers */}
      <CheckerCard
        title={
          hasCorsPolicyHeaders ? (
            <>
              <IconCheckCircle className='size-4 text-emerald-500' /> Valid CORS Policy Headers
            </>
          ) : (
            <>
              <IconWarningTriangle className='size-4 text-amber-500' /> No Valid CORS Policy Headers
            </>
          )
        }

        description={
          !hasCorsPolicyHeaders && 'No valid CORS headers were detected on the inspected response.'
        }
      />

      {/* 4. Insecure HTTP URLs */}
      <CheckerCard
        title={
          httpUrls.length === 0 ? (
            <>
              <IconCheckCircle className='size-4 text-emerald-500' /> No Insecure HTTP URLs
            </>
          ) : (
            <>
              <IconWarningTriangle className='size-4 text-amber-500' /> HTTP URLs Detected
            </>
          )
        }
        value={
          httpUrls.length > 0 ? <Badge variant='secondary'>{httpUrls.length}</Badge> : undefined
        }
        description={
          httpUrls.length > 0 &&
          'Plain HTTP references in markup or requests risk mixed-content blocks and interception.'
        }>
        {httpUrls.length > 0 && (
          <ul className='divide-y border text-sm'>
            {httpUrls.map((url, idx) => (
              <li key={`${url}-${idx}`} className='bg-card p-3'>
                {url}
              </li>
            ))}
          </ul>
        )}
      </CheckerCard>

      {/* 5. Insecure Forms */}
      <CheckerCard
        title={
          insecureForms.length === 0 ? (
            <>
              <IconCheckCircle className='size-4 text-emerald-500' /> No Insecure Forms
            </>
          ) : (
            <>
              <IconWarningTriangle className='size-4 text-amber-500' /> Insecure Forms Detected
            </>
          )
        }
        value={
          insecureForms.length > 0 ? (
            <Badge variant='secondary'>{insecureForms.length}</Badge>
          ) : undefined
        }
        description={
          insecureForms.length > 0 &&
          'Forms submitting over HTTP or lacking transport protection can expose credentials and PII.'
        }>
        {insecureForms.length > 0 && (
          <div className='grid gap-4 sm:grid-cols-2'>
            {insecureForms.map((form, idx) => (
              <div
                key={`${form.id ?? 'form'}-${form.type ?? 'unknown'}-${idx}`}
                className='bg-card flex items-center justify-between gap-2 border p-3 text-sm'>
                <span className='font-medium'>{form.id ? `#${form.id}` : '(no id)'}</span>
                <Badge variant='secondary'>{form.type?.toUpperCase() ?? 'unknown'}</Badge>
              </div>
            ))}
          </div>
        )}
      </CheckerCard>

      {/* 6. Insecure External Links */}
      <CheckerCard
        title={
          insecureExternalLinks.length === 0 ? (
            <>
              <IconCheckCircle className='size-4 text-emerald-500' /> External Links Hardened
            </>
          ) : (
            <>
              <IconWarningTriangle className='size-4 text-amber-500' /> External Links Missing rel
              Hardening
            </>
          )
        }
        value={
          insecureExternalLinks.length > 0 ? (
            <Badge variant='secondary'>{insecureExternalLinks.length}</Badge>
          ) : undefined
        }
        description={
          insecureExternalLinks.length > 0 &&
          'target="_blank" external links should include rel="noopener noreferrer" to prevent tabnabbing.'
        }>
        {insecureExternalLinks.length > 0 && (
          <ul className='divide-y border text-sm'>
            {insecureExternalLinks.map((href, idx) => (
              <li key={`${href}-${idx}`} className='bg-card truncate p-3'>
                {href}
              </li>
            ))}
          </ul>
        )}
      </CheckerCard>

      {/* 7. Console Errors */}
      <CheckerCard
        title={
          consoleErrors.length === 0 ? (
            <>
              <IconCheckCircle className='size-4 text-emerald-500' /> No Console Errors
            </>
          ) : (
            <>
              <IconWarningTriangle className='size-4 text-amber-500' /> Console Errors Detected
            </>
          )
        }
        value={
          totalConsoleErrors > 0 ? (
            <Badge variant='secondary'>{totalConsoleErrors}</Badge>
          ) : undefined
        }
        description={
          consoleErrors.length > 0 &&
          'Runtime errors can break hydration, scripts, or security enforcement.'
        }>
        {consoleErrors.length > 0 && (
          <ul className='divide-y border text-sm'>
            {consoleErrors.map((entry, idx) => (
              <li
                key={`${entry.source ?? 'err'}-${entry.line ?? 0}-${idx}`}
                className='bg-card p-4'>
                <div className='flex items-start justify-between gap-2'>
                  <code className='font-mono break-all'>
                    {entry.message ?? '(empty error message)'}
                  </code>
                  <Badge variant='destructive' className='shrink-0 tabular-nums'>
                    {entry.count}
                  </Badge>
                </div>
                {(entry.source || entry.line !== null) && (
                  <p className='text-muted-foreground mt-1 font-mono text-xs'>
                    {entry.source ?? 'unknown'}
                    {entry.line === null ? '' : `:${entry.line}`}
                    {entry.column === null ? '' : `:${entry.column}`}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </CheckerCard>

      {/* 8. Console Warnings */}
      <CheckerCard
        title={
          consoleWarnings.length === 0 ? (
            <>
              <IconCheckCircle className='size-4 text-emerald-500' /> No Console Warnings
            </>
          ) : (
            <>
              <IconWarningTriangle className='size-4 text-amber-500' /> Console Warnings Detected
            </>
          )
        }
        value={
          totalConsoleWarnings > 0 ? (
            <Badge variant='secondary'>{totalConsoleWarnings}</Badge>
          ) : undefined
        }
        description={
          consoleWarnings.length > 0 &&
          'Review warnings for deprecations, CSP violations, or browser notices.'
        }>
        {consoleWarnings.length > 0 && (
          <ul className='divide-y border text-sm'>
            {consoleWarnings.map((entry, idx) => (
              <li
                key={`${entry.source ?? 'err'}-${entry.line ?? 0}-${idx}`}
                className='bg-card p-4'>
                <div className='flex items-start justify-between gap-2'>
                  <code className='font-mono break-all'>
                    {entry.message ?? '(empty error message)'}
                  </code>
                  <Badge variant='destructive' className='shrink-0 tabular-nums'>
                    {entry.count}
                  </Badge>
                </div>
                {(entry.source || entry.line !== null) && (
                  <p className='text-muted-foreground mt-1 font-mono text-xs'>
                    {entry.source ?? 'unknown'}
                    {entry.line === null ? '' : `:${entry.line}`}
                    {entry.column === null ? '' : `:${entry.column}`}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </CheckerCard>

      {/* 9. WAF Detection */}
      <CheckerCard
        title={
          waf?.present ? (
            <>
              <IconCheckCircle className='size-4 text-emerald-500' /> WAF Detected
            </>
          ) : (
            <>
              <IconWarningTriangle className='size-4 text-amber-500' /> No WAF Detected
            </>
          )
        }
        value={
          <Badge variant='secondary'>
            {waf?.present ? `${matchedWafProviders.length || 1}` : 0}
          </Badge>
        }
        description={
          !waf?.present &&
          'No web application firewall signature was observed in the scanned responses.'
        }>
        {matchedWafProviders.length > 0 && (
          <div className='flex flex-wrap gap-1.5'>
            {matchedWafProviders.map(name => (
              <Badge key={name} variant='secondary'>
                {name}
              </Badge>
            ))}
          </div>
        )}
      </CheckerCard>

      {/* 10. Non-Intrusive Scan Guardrails */}
      <CheckerCard
        title={
          noExploitPayloadsSent ? (
            <>
              <IconCheckCircle className='size-4 text-emerald-500' /> No Exploit Payloads Sent
            </>
          ) : (
            <>
              <IconWarningTriangle className='size-4 text-amber-500' /> Exploit Payloads Sent
            </>
          )
        }
        value={<Badge variant='secondary'>{noExploitPayloadsSent ? 'Safe' : 'Flagged'}</Badge>}
        description={
          noExploitPayloadsSent
            ? 'Passive scan only; no injection or exploit probes were dispatched to the target.'
            : 'Active exploit payloads were sent during this scan; verify authorization and review target logs.'
        }
      />

      <CheckerCard
        title={
          noPortScanningPerformed ? (
            <>
              <IconCheckCircle className='size-4 text-emerald-500' /> No Port Scanning Performed
            </>
          ) : (
            <>
              <IconWarningTriangle className='size-4 text-amber-500' /> Port Scanning Detected
            </>
          )
        }
        value={<Badge variant='secondary'>{noPortScanningPerformed ? 'Safe' : 'Flagged'}</Badge>}
        description={
          noPortScanningPerformed
            ? 'No TCP/UDP port sweeps were executed against the host.'
            : 'Port scanning activity was recorded during this scan; verify scope and firewall alerts.'
        }
      />
    </div>
  )
}
