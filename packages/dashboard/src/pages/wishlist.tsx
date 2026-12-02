import { PageHeader, usePermissions } from '@spree/dashboard-core'
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@spree/dashboard-ui'
import { Link } from '@tanstack/react-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useWishlistRankings } from '../hooks/use-wishlist'

function WishlistPageContent({ storeId }: { storeId: string }) {
  const { t } = useTranslation()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [draft, setDraft] = useState('')
  const query = useWishlistRankings(page, search)
  const result = query.data
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t('admin.nala_wishlist.title')}
        description={t('admin.nala_wishlist.description')}
      />
      {result && (
        <div className="grid gap-4 sm:grid-cols-3">
          {(['saves', 'people', 'products'] as const).map((key) => (
            <Card key={key}>
              <CardHeader>
                <CardTitle>{t(`admin.nala_wishlist.${key}`)}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-semibold tabular-nums">{result.meta.summary[key]}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
      <Card>
        <CardContent className="pt-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <form
              className="flex gap-2"
              onSubmit={(event) => {
                event.preventDefault()
                setPage(1)
                setSearch(draft.trim())
              }}
            >
              <Input
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder={t('admin.nala_wishlist.search')}
                aria-label={t('admin.nala_wishlist.search')}
              />
              <Button type="submit" variant="outline">
                {t('admin.nala_wishlist.searchButton')}
              </Button>
            </form>
            <Button
              variant="outline"
              disabled={query.isFetching}
              onClick={() => void query.refetch()}
            >
              {t('admin.nala_wishlist.refresh')}
            </Button>
          </div>
          {query.isPending && <p role="status">{t('admin.nala_wishlist.loading')}</p>}
          {query.error && (
            <p role="alert" className="text-destructive">
              {t('admin.nala_wishlist.loadError')}
            </p>
          )}
          {result && (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    {['rank', 'product', 'current', 'customers', 'guests'].map((key) => (
                      <TableHead key={key}>{t(`admin.nala_wishlist.${key}`)}</TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {result.data.map((row) => (
                    <TableRow key={row.product_id}>
                      <TableCell>{row.rank}</TableCell>
                      <TableCell>
                        <Link
                          className="font-medium hover:underline"
                          to={'/$storeId/products/$productId' as never}
                          params={{ storeId, productId: row.product_id } as never}
                        >
                          {row.name}
                        </Link>
                        <p className="text-xs text-muted-foreground">{row.slug}</p>
                      </TableCell>
                      <TableCell className="font-semibold tabular-nums">
                        {row.wishlist_count}
                      </TableCell>
                      <TableCell>{row.customer_count}</TableCell>
                      <TableCell>{row.guest_count}</TableCell>
                    </TableRow>
                  ))}
                  {!result.data.length && (
                    <TableRow>
                      <TableCell colSpan={5} className="py-12 text-center text-muted-foreground">
                        {t('admin.nala_wishlist.empty')}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
              <div className="mt-5 flex items-center justify-between gap-3">
                <p className="text-sm text-muted-foreground">
                  {t('admin.nala_wishlist.pagination', {
                    page,
                    pages: Math.max(1, result.meta.pages),
                    count: result.meta.count,
                  })}
                </p>
                <div className="flex gap-2">
                  <Button variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                    {t('admin.nala_wishlist.previous')}
                  </Button>
                  <Button
                    variant="outline"
                    disabled={page >= result.meta.pages}
                    onClick={() => setPage(page + 1)}
                  >
                    {t('admin.nala_wishlist.next')}
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
      <p className="text-sm text-muted-foreground">{t('admin.nala_wishlist.guestNote')}</p>
    </div>
  )
}

export function WishlistPage({ storeId }: { storeId: string }) {
  const { permissions } = usePermissions()
  const { t } = useTranslation()
  if (!permissions.can('read', 'Spree::WishlistPlugin::GuestItem'))
    return <p role="alert">{t('admin.nala_wishlist.accessDenied')}</p>
  return <WishlistPageContent key={storeId} storeId={storeId} />
}
