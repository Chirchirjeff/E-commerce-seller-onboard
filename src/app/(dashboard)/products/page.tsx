/*
 * Products Page - Manage Products
 * List, add, edit, and delete products
 */

'use client'

import * as React from 'react'
import Link from 'next/link'
// MainLayout is provided by (dashboard)/layout.tsx — do not wrap here
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import dynamic from 'next/dynamic'
import { DataTable } from '@/components/shared/data-table'
import { Skeleton } from '@/components/ui/skeleton'

// Heavy dialog (form + rich editor) that only opens on user action — load its
// chunk on demand. No fallback: it renders nothing until opened anyway.
const ProductEditModal = dynamic(
  () => import('@/components/products/ProductEditModal').then((m) => m.ProductEditModal),
  { ssr: false }
)
import { useProducts, useDeleteProduct } from '@/hooks/use-products'
import { formatCurrency } from '@/lib/utils'
import { Package, Plus, Filter, Download, Eye, Pencil, Trash2, Lock, Share2 } from 'lucide-react'
import { ProductShareDialog } from '@/components/products/ProductShareDialog'
import { useCanDeleteProduct } from '@/hooks/use-products'

// Low stock threshold — items at or below this are flagged as low stock
const LOW_STOCK_THRESHOLD = 5

export default function ProductsPage() {
  const { data: products, isLoading } = useProducts()
  const deleteProduct = useDeleteProduct()
  const [editingProduct, setEditingProduct] = React.useState<any | null>(null)
  const [isEditModalOpen, setIsEditModalOpen] = React.useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = React.useState(false)
  const [productToDelete, setProductToDelete] = React.useState<any | null>(null)
  const [productToShare, setProductToShare] = React.useState<{ id: string; name: string } | null>(null)

  // Derive stock stats from the real product list
  const inStock = products?.filter((p: any) => p.stockQuantity > LOW_STOCK_THRESHOLD).length ?? 0
  const lowStock = products?.filter((p: any) => p.stockQuantity > 0 && p.stockQuantity <= LOW_STOCK_THRESHOLD).length ?? 0
  const outOfStock = products?.filter((p: any) => p.stockQuantity === 0).length ?? 0

  const handleEditProduct = (product: any) => {
    setEditingProduct(product)
    setIsEditModalOpen(true)
  }

  const handleDeleteProduct = (product: any) => {
    setProductToDelete(product)
    setIsDeleteDialogOpen(true)
  }

  const { data: deleteCheck } = useCanDeleteProduct(productToDelete?.id)

  const confirmDelete = async () => {
    if (!productToDelete?.id) return
    try {
      await deleteProduct.mutateAsync(productToDelete.id)
      setIsDeleteDialogOpen(false)
      setProductToDelete(null)
    } catch (error) {
      console.error('Failed to delete product:', error)
    }
  }

  return (
    <>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Products</h1>
          <p className="text-sm text-muted-foreground">Manage your product catalog</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm"><Filter className="mr-2 h-4 w-4" />Filter</Button>
          <Button variant="outline" size="sm"><Download className="mr-2 h-4 w-4" />Export</Button>
          <Link href="/products/new">
            <Button><Plus className="mr-2 h-4 w-4" />Add Product</Button>
          </Link>
        </div>
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Products</p>
                {isLoading ? <Skeleton className="mt-1 h-8 w-12" /> : <p className="text-2xl font-bold">{(products?.length ?? 0)}</p>}
              </div>
              <div className="rounded-lg bg-primary/10 p-3 text-primary">
                <Package className="h-5 w-5" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div>
              <p className="text-sm text-muted-foreground">In Stock</p>
              {isLoading ? <Skeleton className="mt-1 h-8 w-12" /> : <p className="text-2xl font-bold text-green-500">{inStock}</p>}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div>
              <p className="text-sm text-muted-foreground">Low Stock</p>
              {isLoading ? <Skeleton className="mt-1 h-8 w-12" /> : <p className="text-2xl font-bold text-yellow-500">{lowStock}</p>}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div>
              <p className="text-sm text-muted-foreground">Out of Stock</p>
              {isLoading ? <Skeleton className="mt-1 h-8 w-12" /> : <p className="text-2xl font-bold text-red-500">{outOfStock}</p>}
            </div>
          </CardContent>
        </Card>
      </div>

      <DataTable
        title="Product Catalog"
        description="Complete list of your products"
        data={products || []}
        isLoading={isLoading}
        onEdit={handleEditProduct}
        onDelete={handleDeleteProduct}
        columns={[
          { key: 'name', label: 'Product Name' },
          { key: 'marketplaceCategory', label: 'Category', render: (value) => value?.name || 'Uncategorized' },
          { key: 'price', label: 'Price', render: (value) => formatCurrency(value) },
          {
            key: 'salePrice',
            label: 'Sale Price',
            render: (value) => value != null ? formatCurrency(value) : <span className="text-muted-foreground text-xs">—</span>,
          },
          { key: 'stockQuantity', label: 'Stock' },
          {
            key: 'id',
            label: 'Share',
            render: (_value, row) => (
              <Button
                variant="outline"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation()
                  setProductToShare(row)
                }}
                aria-label={`Share ${row.name}`}
              >
                <Share2 className="mr-1.5 h-4 w-4" />
                Share
              </Button>
            ),
          },
          {
            key: 'status',
            label: 'Status',
            render: (value, row) => {
              const qty = Number(row.stockQuantity)
              const status = qty === 0 ? 'out_of_stock' : qty <= LOW_STOCK_THRESHOLD ? 'low_stock' : 'active'
              const colors: Record<string, any> = {
                active: 'success',
                low_stock: 'warning',
                out_of_stock: 'destructive',
              }
              const labels: Record<string, string> = {
                active: 'In Stock',
                low_stock: 'Low Stock',
                out_of_stock: 'Out of Stock',
              }
              return <Badge variant={colors[status]}>{labels[status]}</Badge>
            },
          },
          {
            key: 'reviewCount',
            label: 'Protection',
            render: (_value, row) => {
              // A product is likely protected if it has reviews or sales.
              // The definitive check happens in the delete dialog via the API.
              const hasActivity = (row.reviewCount ?? 0) > 0
              return hasActivity ? (
                <span className="inline-flex items-center gap-1 text-xs text-amber-600 font-medium">
                  <Lock className="h-3.5 w-3.5" />
                  Protected
                </span>
              ) : (
                <span className="text-xs text-muted-foreground">—</span>
              )
            },
          },
        ]}
      />

      {/* Edit Modal */}
      {/* Mounted once a product has been picked for editing (lazy chunk) */}
      {editingProduct && (
        <ProductEditModal
          open={isEditModalOpen}
          onOpenChange={setIsEditModalOpen}
          product={editingProduct}
        />
      )}

      {/* Share a single product */}
      <ProductShareDialog
        product={productToShare}
        open={!!productToShare}
        onOpenChange={(open) => {
          if (!open) setProductToShare(null)
        }}
      />

      {/* Delete Confirmation Dialog */}
      {isDeleteDialogOpen && productToDelete && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center">
          <div className="bg-white rounded-lg p-6 max-w-sm mx-auto shadow-lg dark:bg-slate-900">
            <h2 className="text-lg font-semibold mb-2">Delete Product</h2>

            {deleteCheck?.canDelete === false ? (
              /* Protected product — cannot be deleted */
              <>
                <div className="flex items-start gap-3 rounded-lg bg-amber-50 border border-amber-200 p-3 mb-4 dark:bg-amber-900/20 dark:border-amber-800">
                  <Lock className="h-5 w-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-amber-700 dark:text-amber-400">
                      Protected — cannot delete
                    </p>
                    <p className="text-xs text-amber-600 dark:text-amber-500 mt-1">
                      {deleteCheck.reason ?? 'This product has recent buyer activity (purchases or reviews) within the last 90 days.'}
                      {' '}This policy protects buyers who may still need to leave reviews or raise disputes.
                    </p>
                  </div>
                </div>
                <div className="flex justify-end">
                  <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
                    Close
                  </Button>
                </div>
              </>
            ) : (
              /* Safe to delete */
              <>
                <p className="text-muted-foreground mb-4">
                  Are you sure you want to delete <strong>{productToDelete.name}</strong>? This action cannot be undone.
                </p>
                <div className="flex gap-3 justify-end">
                  <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={confirmDelete}
                    disabled={deleteProduct.isPending || deleteCheck === undefined}
                  >
                    {deleteProduct.isPending ? 'Deleting...' : 'Delete'}
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  )
}