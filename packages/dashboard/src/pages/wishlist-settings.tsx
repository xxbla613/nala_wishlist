import { mapSpreeErrorsToForm, PageHeader, usePermissions } from '@spree/dashboard-core'
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Field,
  FieldError,
  FieldLabel,
  Switch,
} from '@spree/dashboard-ui'
import { Controller, useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import {
  useSaveWishlistSettings,
  useWishlistAccess,
  useWishlistSettings,
} from '../hooks/use-wishlist'
import { WISHLIST_SHARE_PLATFORMS, type WishlistSettings } from '../schemas/wishlist'

function WishlistSettingsPageContent({ storeId }: { storeId: string }) {
  const { t } = useTranslation()
  const query = useWishlistSettings()
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t('admin.nala_wishlist.settings.title')}
        description={t('admin.nala_wishlist.settings.description')}
        backTo={`/${storeId}/wishlist`}
      />
      {query.isPending && <p role="status">{t('admin.nala_wishlist.loading')}</p>}
      {query.error && (
        <p role="alert" className="text-destructive">
          {t('admin.nala_wishlist.loadError')}
        </p>
      )}
      {query.data && (
        <SettingsForm key={`${storeId}-${query.data.data.updated_at}`} settings={query.data.data} />
      )}
    </div>
  )
}

function SettingsForm({ settings }: { settings: WishlistSettings }) {
  const { t } = useTranslation()
  const { canWrite } = useWishlistAccess()
  const save = useSaveWishlistSettings()
  const form = useForm<Pick<WishlistSettings, 'share_platforms'>>({
    defaultValues: { share_platforms: settings.share_platforms },
  })
  async function submit(values: Pick<WishlistSettings, 'share_platforms'>) {
    try {
      const result = await save.mutateAsync(values)
      form.reset({ share_platforms: result.data.share_platforms })
    } catch (error) {
      mapSpreeErrorsToForm(error, form.setError)
    }
  }
  return (
    <form className="flex flex-col gap-6" onSubmit={form.handleSubmit(submit)}>
      <Card>
        <CardHeader>
          <CardTitle>{t('admin.nala_wishlist.settings.platforms')}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid max-w-md gap-5">
            {WISHLIST_SHARE_PLATFORMS.map((platform) => (
              <Controller
                key={platform}
                name={`share_platforms.${platform}`}
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field
                    orientation="horizontal"
                    className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6"
                  >
                    <FieldLabel htmlFor={`wishlist-share-${platform}`}>
                      {t(`admin.nala_wishlist.platforms.${platform}`)}
                    </FieldLabel>
                    <Switch
                      id={`wishlist-share-${platform}`}
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      disabled={!canWrite || save.isPending}
                    />
                    <FieldError className="col-span-2">{fieldState.error?.message}</FieldError>
                  </Field>
                )}
              />
            ))}
          </div>
          <FieldError className="mt-4">
            {form.formState.errors.root?.message ?? form.formState.errors.share_platforms?.message}
          </FieldError>
        </CardContent>
      </Card>
      {canWrite ? (
        <Button type="submit" disabled={save.isPending || !form.formState.isDirty}>
          {t('admin.nala_wishlist.settings.save')}
        </Button>
      ) : (
        <p className="text-sm text-muted-foreground">
          {t('admin.nala_wishlist.settings.readOnly')}
        </p>
      )}
    </form>
  )
}

export function WishlistSettingsPage({ storeId }: { storeId: string }) {
  const { permissions } = usePermissions()
  const { t } = useTranslation()
  if (!permissions.can('read', 'Spree::WishlistPlugin::GuestItem'))
    return <p role="alert">{t('admin.nala_wishlist.accessDenied')}</p>
  return <WishlistSettingsPageContent key={storeId} storeId={storeId} />
}
