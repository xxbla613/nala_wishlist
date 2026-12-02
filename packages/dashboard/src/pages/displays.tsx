import { mapSpreeErrorsToForm, PageHeader, usePermissions } from '@spree/dashboard-core'
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Checkbox,
  Field,
  FieldError,
  FieldLabel,
  Input,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  useConfirm,
} from '@spree/dashboard-ui'
import { useNavigate, useSearch } from '@tanstack/react-router'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import {
  useDisplaySettings,
  useDisplays,
  useGenerateDisplays,
  useSaveDisplay,
} from '../hooks/use-displays'
import { useWishlistAccess } from '../hooks/use-wishlist'
import {
  type DisplayKind,
  type GenerateDisplays,
  type ProductDisplay,
  validDisplayRange,
} from '../schemas/displays'
export function WishlistDisplaysPage({ kind, storeId }: { kind: DisplayKind; storeId: string }) {
  const { permissions } = usePermissions()
  const { t } = useTranslation()
  if (!permissions.can('read', 'Spree::WishlistPlugin::ProductDisplay'))
    return <p role="alert">{t('admin.nala_wishlist.accessDenied')}</p>
  return <DisplaysContent key={`${storeId}:${kind}`} kind={kind} />
}
function DisplaysContent({ kind }: { kind: DisplayKind }) {
  const { t } = useTranslation()
  const text = (
    key: string,
    values: { count?: number; name?: string; page?: number; pages?: number } = {},
  ) => t(`admin.nala_wishlist.activity.${key}`, values)
  const params = useSearch({ strict: false }) as {
    page?: number
    search?: string
    channel?: string
  }
  const navigate = useNavigate()
  const page = Math.max(1, Number(params.page) || 1),
    search = typeof params.search === 'string' ? params.search : '',
    channel = typeof params.channel === 'string' ? params.channel : ''
  const query = useDisplays(kind, page, search, channel),
    generate = useGenerateDisplays(kind),
    settings = useDisplaySettings(kind)
  const { canWrite } = useWishlistAccess()
  const confirm = useConfirm()
  const [selected, setSelected] = useState<string[]>([])
  const [editing, setEditing] = useState<ProductDisplay | null>(null)
  const [draft, setDraft] = useState(search)
  const [affected, setAffected] = useState<number | null>(null)
  const form = useForm<GenerateDisplays>({
    defaultValues: {
      minimum: kind === 'viewers' ? 10 : 20,
      maximum: 40,
      target: 'selected',
      product_ids: [],
      search: '',
    },
  })
  function change(values: { page?: number; search?: string; channel?: string }) {
    setSelected([])
    setEditing(null)
    void navigate({ search: { ...params, ...values } as never, replace: true })
  }
  const rows = query.data?.data ?? []
  const ids = selected.filter((id) => rows.some((r) => r.product_id === id))
  const busy = generate.isPending || settings.isPending
  async function submit(values: GenerateDisplays) {
    if (
      !validDisplayRange(values.minimum, values.maximum) ||
      (values.target === 'selected' && !ids.length)
    ) {
      form.setError('root', { message: text('invalid') })
      return
    }
    const count =
      values.target === 'selected'
        ? ids.length
        : values.target === 'all'
          ? query.data?.meta.all_count
          : query.data?.meta.count
    if (
      !(await confirm({ title: text('generate'), message: text('confirm', { count: count ?? 0 }) }))
    )
      return
    try {
      const result = await generate.mutateAsync({ ...values, product_ids: ids, search })
      setAffected(result.data.affected)
      setSelected([])
    } catch (e) {
      mapSpreeErrorsToForm(e, form.setError)
    }
  }
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={text(`${kind}.title`)} description={text(`${kind}.description`)} />
      {query.error && (
        <p role="alert" className="text-destructive">
          {text('loadError')}
        </p>
      )}
      {query.isPending && <p role="status">{text('loading')}</p>}
      {query.data && (
        <Card>
          <CardContent className="pt-6">
            <Field orientation="horizontal">
              <FieldLabel htmlFor="activity-enabled">{text('enabled')}</FieldLabel>
              <Switch
                id="activity-enabled"
                checked={query.data.meta.enabled}
                disabled={!canWrite || busy}
                onCheckedChange={(v) => settings.mutate(v)}
              />
            </Field>
            <p className="mt-3 text-sm text-muted-foreground">{text('switchHint')}</p>
          </CardContent>
        </Card>
      )}
      {canWrite && (
        <Card>
          <CardHeader>
            <CardTitle>{text('generate')}</CardTitle>
          </CardHeader>
          <CardContent>
            <form className="flex flex-col gap-4" onSubmit={form.handleSubmit(submit)}>
              <div className="grid gap-4 sm:grid-cols-3">
                {(['minimum', 'maximum'] as const).map((k) => (
                  <Field key={k}>
                    <FieldLabel htmlFor={k}>{text(k)}</FieldLabel>
                    <Input
                      id={k}
                      type="number"
                      min={0}
                      max={1000000}
                      step={1}
                      disabled={busy}
                      {...form.register(k, {
                        valueAsNumber: true,
                        required: true,
                        min: 0,
                        max: 1000000,
                      })}
                    />
                    <FieldError>{form.formState.errors[k]?.message}</FieldError>
                  </Field>
                ))}
                <Field>
                  <FieldLabel htmlFor="activity-target">{text('target')}</FieldLabel>
                  <select
                    id="activity-target"
                    className="h-9 rounded-md border border-input bg-background px-3 text-sm"
                    disabled={busy}
                    {...form.register('target')}
                  >
                    {(['selected', 'filtered', 'all'] as const).map((k) => (
                      <option key={k} value={k}>
                        {text(k)}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
              <p className="text-sm text-muted-foreground">{text('rangeHint')}</p>
              <FieldError>{form.formState.errors.root?.message}</FieldError>
              <Button type="submit" disabled={busy || !query.data}>
                {text('generate')}
              </Button>
              {affected !== null && <p role="status">{text('generated', { count: affected })}</p>}
            </form>
          </CardContent>
        </Card>
      )}
      <Card>
        <CardContent className="pt-6">
          <div className="mb-5 flex flex-wrap items-end gap-3">
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault()
                change({ page: 1, search: draft.trim() })
              }}
            >
              <Input
                aria-label={text('search')}
                placeholder={text('search')}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
              />
              <Button variant="outline" type="submit">
                {text('searchButton')}
              </Button>
            </form>
            <Field className="w-auto">
              <FieldLabel htmlFor="activity-channel">{text('channel')}</FieldLabel>
              <select
                id="activity-channel"
                className="h-9 rounded-md border border-input bg-background px-3 text-sm"
                value={channel || query.data?.meta.channel_id || ''}
                onChange={(e) => change({ channel: e.target.value, page: 1 })}
              >
                {query.data?.meta.channels.map((ch) => (
                  <option key={ch.id} value={ch.id}>
                    {ch.name}
                  </option>
                ))}
              </select>
            </Field>
            <Button
              variant="outline"
              disabled={query.isFetching}
              onClick={() => void query.refetch()}
            >
              {text('refresh')}
            </Button>
          </div>
          <p className="mb-4 text-sm text-muted-foreground">{text(`${kind}.actualHint`)}</p>
          <Table>
            <TableHeader>
              <TableRow>
                {canWrite && <TableHead>{text('select')}</TableHead>}
                {['product', 'virtual', 'actual', 'display', 'visible', 'edit'].map((k) => (
                  <TableHead key={k}>{text(k)}</TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.product_id}>
                  {canWrite && (
                    <TableCell>
                      <Checkbox
                        aria-label={text('selectProduct', { name: row.name })}
                        checked={ids.includes(row.product_id)}
                        onCheckedChange={(v) =>
                          setSelected(
                            v
                              ? [...ids, row.product_id]
                              : ids.filter((id) => id !== row.product_id),
                          )
                        }
                      />
                    </TableCell>
                  )}
                  <TableCell>{row.name}</TableCell>
                  <TableCell>{row.virtual_quantity}</TableCell>
                  <TableCell>{row.actual_quantity}</TableCell>
                  <TableCell>{row.display_quantity}</TableCell>
                  <TableCell>{text(row.enabled ? 'yes' : 'no')}</TableCell>
                  <TableCell>
                    {canWrite && (
                      <Button variant="outline" disabled={busy} onClick={() => setEditing(row)}>
                        {text('edit')}
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {query.data && !rows.length && <p className="py-6">{text('empty')}</p>}
          {query.data && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <span>
                {text('pagination', {
                  count: query.data.meta.count,
                  page,
                  pages: Math.max(1, query.data.meta.pages),
                })}
              </span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  disabled={page <= 1}
                  onClick={() => change({ page: page - 1 })}
                >
                  {text('previous')}
                </Button>
                <Button
                  variant="outline"
                  disabled={page >= query.data.meta.pages}
                  onClick={() => change({ page: page + 1 })}
                >
                  {text('next')}
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
      {editing && canWrite && (
        <EditDisplay
          key={editing.product_id}
          row={editing}
          kind={kind}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  )
}
function EditDisplay({
  row,
  kind,
  onClose,
}: {
  row: ProductDisplay
  kind: DisplayKind
  onClose: () => void
}) {
  const { t } = useTranslation()
  const text = (k: string) => t(`admin.nala_wishlist.activity.${k}`)
  const save = useSaveDisplay(kind)
  const form = useForm<{ virtual_quantity: number; enabled: boolean }>({
    defaultValues: { virtual_quantity: row.virtual_quantity, enabled: row.enabled },
  })
  async function submit(values: { virtual_quantity: number; enabled: boolean }) {
    try {
      await save.mutateAsync({ product_id: row.product_id, ...values })
      onClose()
    } catch (e) {
      mapSpreeErrorsToForm(e, form.setError)
    }
  }
  return (
    <Card>
      <CardHeader>
        <CardTitle>{row.name}</CardTitle>
      </CardHeader>
      <CardContent>
        <form className="grid max-w-md gap-5" onSubmit={form.handleSubmit(submit)}>
          <Field>
            <FieldLabel htmlFor="activity-quantity">{text('virtual')}</FieldLabel>
            <Input
              id="activity-quantity"
              type="number"
              min={0}
              max={1000000}
              step={1}
              {...form.register('virtual_quantity', {
                valueAsNumber: true,
                required: true,
                min: 0,
                max: 1000000,
              })}
            />
            <FieldError>{form.formState.errors.virtual_quantity?.message}</FieldError>
          </Field>
          <Controller
            name="enabled"
            control={form.control}
            render={({ field }) => (
              <Field orientation="horizontal">
                <FieldLabel htmlFor="activity-product-enabled">{text('visible')}</FieldLabel>
                <Switch
                  id="activity-product-enabled"
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              </Field>
            )}
          />
          <p className="text-sm text-muted-foreground">{text('clearHint')}</p>
          <FieldError>{form.formState.errors.root?.message}</FieldError>
          <div className="flex gap-2">
            <Button type="submit" disabled={save.isPending}>
              {text('save')}
            </Button>
            <Button type="button" variant="outline" disabled={save.isPending} onClick={onClose}>
              {text('cancel')}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
