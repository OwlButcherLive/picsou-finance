import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { extractErrorMessage, getErrorStatus } from '@/lib/errors'
import { useUpdateBoursoProxy } from '@/features/admin/hooks'
import type { AdminBoursoNetworkSettings } from '@/features/admin/api'

const HTTP_URL_RE = /^https?:\/\//i

function proxyUrlError(value: string): boolean {
  if (value.length > 512 || !HTTP_URL_RE.test(value)) return true
  try {
    const parsed = new URL(value)
    return (
      (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') ||
      parsed.hostname.length === 0 ||
      (parsed.pathname !== '' && parsed.pathname !== '/') ||
      value.includes('?') ||
      value.includes('#')
    )
  } catch {
    return true
  }
}

export function BoursoNetworkSection({ settings }: { settings: AdminBoursoNetworkSettings }) {
  const { t } = useTranslation()
  const update = useUpdateBoursoProxy()
  const [url, setUrl] = useState('')

  const trimmed = url.trim()
  const invalid = trimmed.length > 0 && proxyUrlError(trimmed)
  const serverInvalid = getErrorStatus(update.error) === 422
  const serverError = update.error
    ? serverInvalid
      ? t('admin.boursoNetwork.invalid')
      : extractErrorMessage(update.error)
    : null

  function onSubmit(event: FormEvent) {
    event.preventDefault()
    if (!trimmed || invalid) return
    update.mutate(trimmed, {
      onSuccess: () => {
        setUrl('')
        toast.success(t('admin.boursoNetwork.saved'))
      },
    })
  }

  function onClear() {
    update.mutate(null, {
      onSuccess: () => {
        setUrl('')
        toast.success(t('admin.boursoNetwork.cleared'))
      },
    })
  }

  function onChange(value: string) {
    setUrl(value)
    update.reset()
  }

  return (
    <Card className="rounded-xl bg-card">
      <CardHeader>
        <CardTitle className="text-base font-semibold">{t('admin.boursoNetwork.title')}</CardTitle>
        <CardDescription>{t('admin.boursoNetwork.description')}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          {settings.proxyConfigured && (
            <p className="text-sm text-muted-foreground">
              {t('admin.boursoNetwork.configured', { host: settings.proxyHost ?? '—' })}
            </p>
          )}

          <div className="space-y-2">
            <Label htmlFor="bourso-proxy-url">{t('admin.boursoNetwork.urlLabel')}</Label>
            <Input
              id="bourso-proxy-url"
              type="url"
              inputMode="url"
              autoComplete="off"
              spellCheck={false}
              value={url}
              onChange={event => onChange(event.target.value)}
              placeholder={t('admin.boursoNetwork.urlPlaceholder')}
              maxLength={512}
              aria-invalid={invalid || serverInvalid}
              aria-describedby={invalid || serverInvalid ? 'bourso-proxy-url-error' : undefined}
            />
          </div>

          {(invalid || serverInvalid) && (
            <p id="bourso-proxy-url-error" role="alert" className="text-sm text-destructive">
              {t('admin.boursoNetwork.invalid')}
            </p>
          )}
          {serverError && !serverInvalid && (
            <p role="alert" className="text-sm text-destructive">
              {serverError}
            </p>
          )}

          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={update.isPending || !trimmed || invalid}>
              {t('admin.boursoNetwork.save')}
            </Button>
            {settings.proxyConfigured && (
              <Button
                type="button"
                variant="outline"
                disabled={update.isPending}
                onClick={onClear}
              >
                {t('admin.boursoNetwork.clear')}
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
