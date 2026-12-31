/** biome-ignore-all lint/suspicious/noArrayIndexKey: won't change */

import { IconCheckCircle, IconWarningTriangle } from '@andrsrxn/icons'
import { CAA_TAG_KEYS, type ScanReport } from '@readout/constants/scan'
import { format } from 'date-fns'
import { CheckerCard } from '@/components/scan/checker-card'
import { StatsCard } from '@/components/scan/stats-card'
import { Badge } from '@/components/ui/badge'

// biome-ignore lint/style/useNamedCaptureGroup: unnecessary
const REGEX_TLS_PROTOCOL = /tls\s*v?\s*1\.(2|3)\b/iu

// biome-ignore lint/complexity/noExcessiveLinesPerFunction: allowed
export const InfrastructureChecks = ({
  infrastructureData,
}: {
  infrastructureData: ScanReport['infrastructure']
  // biome-ignore lint/complexity/noExcessiveCognitiveComplexity: allowed
}) => {
  const { ipAddress, tls, dns } = infrastructureData
  const { records } = dns
  const { dnssec } = dns
  const { emailAuth } = dns

  const aCount = records.a?.length ?? 0
  const aaaaCount = records.aaaa?.length ?? 0
  const nsCount = records.ns?.length ?? 0
  const mxCount = records.mx?.length ?? 0
  const caaRecords = records.caa ?? []

  const totalDnsRecords = aCount + aaaaCount + nsCount + mxCount + caaRecords.length

  const emailAuthConfiguredCount = [
    emailAuth.spf.present,
    emailAuth.dkim.present,
    emailAuth.dmarc.present,
  ].filter(Boolean).length

  const tlsExpiryDate = tls.validTo ? new Date(tls.validTo) : null
  const isValidTlsExpiry = tlsExpiryDate !== null && !Number.isNaN(tlsExpiryDate.getTime())
  const daysUntilTlsExpiry = isValidTlsExpiry
    ? Math.ceil((tlsExpiryDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    : null

  const isTlsExpired = daysUntilTlsExpiry !== null && daysUntilTlsExpiry <= 0
  const isTlsExpiringSoon =
    daysUntilTlsExpiry !== null && daysUntilTlsExpiry > 0 && daysUntilTlsExpiry <= 30

  const isModernTlsProtocol =
    typeof tls.protocol === 'string' && REGEX_TLS_PROTOCOL.test(tls.protocol)

  const caaTagSet = new Set<string>(CAA_TAG_KEYS)
  const validCaaRecords = caaRecords.filter(record =>
    caaTagSet.has(record.tag.trim().toLowerCase())
  )

  const spfPolicyLabel =
    emailAuth.spf.policy ?? (emailAuth.spf.record ? 'Present (no policy tag)' : null)

  return (
    <div className='mt-8 flex flex-col gap-8'>
      {/* StatsCards Grid (no gap) */}
      <div className='grid grid-cols-2 place-content-center-safe md:grid-cols-3'>
        <StatsCard
          title='Total DNS Records'
          value={totalDnsRecords}
          description='Combined A, AAAA, NS, MX, and CAA records returned for the host.'
        />

        <StatsCard
          title='IPv4 / IPv6 Addresses'
          value={aCount + aaaaCount}
          description={`${aCount} A records and ${aaaaCount} AAAA records.`}
        />

        <StatsCard
          title='Mail and CAA Records'
          value={mxCount + caaRecords.length}
          description={`${mxCount} MX exchanges and ${caaRecords.length} CAA entries.`}
        />

        <StatsCard
          title='TLS Days Remaining'
          value={daysUntilTlsExpiry === null ? '—' : Math.max(daysUntilTlsExpiry, 0)}
          description={
            isValidTlsExpiry
              ? `Expires on ${format(tlsExpiryDate, 'PPP')}.`
              : 'No valid TLS expiration timestamp available.'
          }
        />

        <StatsCard
          title='Email Auth Signals'
          value={`${emailAuthConfiguredCount} / 3`}
          description='Count of SPF, DKIM, and DMARC records detected.'
        />

        <StatsCard
          title='DKIM Selectors Checked'
          value={emailAuth.dkim.selectorsChecked.length}
          description={`${emailAuth.dkim.recordsFound.length} DKIM records found.`}
        />
      </div>

      {/* CheckerCards Grid */}
      <div className='grid'>
        {/* 1. Primary IP Address */}
        <CheckerCard
          title={
            ipAddress ? (
              <>
                <IconCheckCircle className='size-4 text-emerald-500' /> Resolved IP Address
              </>
            ) : (
              <>
                <IconWarningTriangle className='size-4 text-amber-500' /> Missing IP Address
              </>
            )
          }
          value={ipAddress ? <Badge variant='secondary'>{ipAddress}</Badge> : undefined}
          description={
            !ipAddress && 'No resolved IP address was recorded for this infrastructure scan.'
          }
        />

        {/* 2. TLS Protocol */}
        <CheckerCard
          title={
            isModernTlsProtocol ? (
              <>
                <IconCheckCircle className='size-4 text-emerald-500' /> Modern TLS Protocol
              </>
            ) : (
              <>
                <IconWarningTriangle className='size-4 text-amber-500' /> Outdated or Unknown TLS
                Protocol
              </>
            )
          }
          value={<Badge variant='secondary'>{tls.protocol ?? 'Unknown'}</Badge>}
          description={
            !isModernTlsProtocol &&
            'Use TLS 1.2 or TLS 1.3 to protect transport connections against downgrade attacks.'
          }
        />

        {/* 3. TLS Certificate Validity */}
        <CheckerCard
          title={
            isValidTlsExpiry ? (
              isTlsExpired ? (
                <>
                  <IconWarningTriangle className='size-4 text-amber-500' /> TLS Certificate Expired
                </>
              ) : isTlsExpiringSoon ? (
                <>
                  <IconWarningTriangle className='size-4 text-amber-500' /> TLS Certificate Expiring
                  Soon
                </>
              ) : (
                <>
                  <IconCheckCircle className='size-4 text-emerald-500' /> TLS Certificate Valid
                </>
              )
            ) : (
              <>
                <IconWarningTriangle className='size-4 text-amber-500' /> TLS Expiration Unverified
              </>
            )
          }
          value={
            daysUntilTlsExpiry === null ? undefined : (
              <Badge variant='secondary'>{daysUntilTlsExpiry} days</Badge>
            )
          }
          description={
            tls.issuer || tls.subjectName ? (
              <>
                <span className='text-foreground font-medium'>Issuer:</span>{' '}
                {tls.issuer ?? 'Unknown'} —{' '}
                <span className='text-foreground font-medium'>Subject:</span>{' '}
                {tls.subjectName ?? 'Unknown'}
              </>
            ) : (
              'Certificate issuer and subject details were not reported.'
            )
          }
        />

        {/* 4. DNSSEC */}
        <CheckerCard
          title={
            dnssec.enabled ? (
              <>
                <IconCheckCircle className='size-4 text-emerald-500' /> DNSSEC Enabled
              </>
            ) : (
              <>
                <IconWarningTriangle className='size-4 text-amber-500' /> DNSSEC Not Enabled
              </>
            )
          }
          value={
            <Badge variant='secondary'>
              {dnssec.adFlag ? 'Authenticated' : dnssec.enabled ? 'Enabled' : 'Disabled'}
            </Badge>
          }
          description={
            !dnssec.enabled &&
            'Enable DNSSEC signing with DS and DNSKEY records to help prevent DNS spoofing.'
          }>
          <div className='flex flex-wrap gap-2'>
            <div className='flex items-center'>
              <Badge variant='secondary'>DNSKEY</Badge>
              <Badge variant={dnssec.hasDnskey ? 'secondary' : 'destructive'}>
                {dnssec.hasDnskey ? 'Yes' : 'No'}
              </Badge>
            </div>
            <div className='flex items-center'>
              <Badge variant='secondary'>DS</Badge>
              <Badge variant={dnssec.hasDs ? 'secondary' : 'destructive'}>
                {dnssec.hasDs ? 'Yes' : 'No'}
              </Badge>
            </div>
          </div>
        </CheckerCard>

        {/* 5. CAA Records */}
        <CheckerCard
          title={
            validCaaRecords.length > 0 ? (
              <>
                <IconCheckCircle className='size-4 text-emerald-500' /> CAA Records Configured
              </>
            ) : (
              <>
                <IconWarningTriangle className='size-4 text-amber-500' /> Missing CAA Records
              </>
            )
          }
          value={
            validCaaRecords.length > 0 ? (
              <Badge variant='secondary'>{validCaaRecords.length}</Badge>
            ) : undefined
          }
          description={
            validCaaRecords.length === 0 &&
            'Add CAA records to restrict which certificate authorities can issue certificates for this domain.'
          }>
          {validCaaRecords.length > 0 && (
            <div className='flex flex-wrap gap-2'>
              {validCaaRecords.map((record, idx) => (
                <Badge key={`${record.tag}-${record.value}-${idx}`} variant='secondary'>
                  {record.tag}: {record.value}
                </Badge>
              ))}
            </div>
          )}
        </CheckerCard>

        {/* 6. SPF */}
        <CheckerCard
          title={
            emailAuth.spf.present ? (
              <>
                <IconCheckCircle className='size-4 text-emerald-500' /> SPF Record Present
              </>
            ) : (
              <>
                <IconWarningTriangle className='size-4 text-amber-500' /> Missing SPF Record
              </>
            )
          }
          value={spfPolicyLabel ? <Badge variant='secondary'>{spfPolicyLabel}</Badge> : undefined}

          description={
            emailAuth.spf.record ??
            'Publish an SPF record specifying authorized mail senders for this domain.'
          }
        />

        {/* 7. DKIM */}
        <CheckerCard
          title={
            emailAuth.dkim.present ? (
              <>
                <IconCheckCircle className='size-4 text-emerald-500' /> DKIM Record Present
              </>
            ) : (
              <>
                <IconWarningTriangle className='size-4 text-amber-500' /> Missing DKIM Record
              </>
            )
          }
          value={<Badge variant='secondary'>{emailAuth.dkim.recordsFound.length} found</Badge>}
          description={
            !emailAuth.dkim.present &&
            'If your domain is used for email services, configure DKIM signing keys so receiving servers can verify message integrity.'
          }
        />

        {/* 8. DMARC */}
        <CheckerCard
          title={
            emailAuth.dmarc.present ? (
              <>
                <IconCheckCircle className='size-4 text-emerald-500' /> DMARC Policy Present
              </>
            ) : (
              <>
                <IconWarningTriangle className='size-4 text-amber-500' /> Missing DMARC Policy
              </>
            )
          }
          value={
            emailAuth.dmarc.policy ? (
              <Badge variant='secondary'>{emailAuth.dmarc.policy}</Badge>
            ) : undefined
          }
          description={
            emailAuth.dmarc.record ??
            'Add a DMARC policy to define how unauthorized mail using your domain is handled.'
          }
        />

        {/* 9. Wildcard DNS Record */}
        <CheckerCard
          title={
            dns.hasWildcardRecord ? (
              <>
                <IconWarningTriangle className='size-4 text-amber-500' /> Wildcard DNS Record
                Detected
              </>
            ) : (
              <>
                <IconCheckCircle className='size-4 text-emerald-500' /> No Wildcard DNS Record
              </>
            )
          }

          value={
            dns.hasWildcardRecord === null ? undefined : (
              <Badge variant='secondary'>{dns.hasWildcardRecord ? 'Present' : 'Absent'}</Badge>
            )
          }
          description={
            dns.hasWildcardRecord &&
            'Wildcard records can mask typos, complicate subdomain takeover reviews, and affect TLS issuance.'
          }
        />

        {/* 10. Nameservers & IPv6 Coverage */}
        <CheckerCard
          title={
            nsCount >= 2 ? (
              <>
                <IconCheckCircle className='size-4 text-emerald-500' /> Redundant Nameservers
              </>
            ) : (
              <>
                <IconWarningTriangle className='size-4 text-amber-500' /> Single or Missing
                Nameserver
              </>
            )
          }

          value={<Badge variant='secondary'>{nsCount} NS</Badge>}
          description={`Host: ${dns.host} — AAAA records: ${aaaaCount} — MX records: ${mxCount}`}>
          {nsCount > 0 && (
            <div className='flex flex-wrap gap-2'>
              {records.ns.map(ns => (
                <Badge key={ns} variant='secondary'>
                  {ns}
                </Badge>
              ))}
            </div>
          )}
        </CheckerCard>
      </div>
    </div>
  )
}
