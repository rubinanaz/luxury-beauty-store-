import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/** Stable line id: same product + same variant options = one line. */
export const getCartLineId = (product) =>
  [String(product.id), product.selectedShade ?? '', product.selectedSize ?? '', product.selectedBundle ?? '']
    .map((s) => String(s).trim())
    .join('::')

export const selectCartItemsCount = (state) =>
  state.cart.reduce((acc, item) => acc + (Number(item.qty) || 0), 0)

export const useShopStore = create(
  persist(
    (set) => ({
      cart: [],
      wishlist: [],
      search: '',
      quickViewProduct: null,
      setSearch: (search) => set({ search }),
      addToCart: (product) =>
        set((state) => {
          const existingIndex = state.cart.findIndex(
            item => item.productId === product.id || item.productId === product.productId || item.id === product.id
          )

          if (existingIndex >= 0) {
            const updated = [...state.cart]
            updated[existingIndex].qty = (Number(updated[existingIndex].qty) || 0) + 1
            return { cart: updated }
          } else {
            const line = {
              ...product,
              qty: 1,
              productId: product.id || product.productId,
              cartLineId: getCartLineId(product),
            }
            return { cart: [...state.cart, line] }
          }
        }),
      removeFromCart: (lineId) =>
        set((state) => ({
          cart: state.cart.filter((item) => {
            const lid = item.cartLineId ?? getCartLineId(item)
            return lid !== lineId
          }),
        })),
      updateQuantity: (lineId, newQty) =>
        set((state) => {
          const qty = Number(newQty)
          if (!Number.isFinite(qty) || qty < 1) {
            return {
              cart: state.cart.filter((item) => {
                const lid = item.cartLineId ?? getCartLineId(item)
                return lid !== lineId
              }),
            }
          }
          return {
            cart: state.cart.map((item) => {
              const lid = item.cartLineId ?? getCartLineId(item)
              return lid === lineId ? { ...item, qty } : item
            }),
          }
        }),
      clearCart: () => set({ cart: [] }),
      toggleWishlist: (product) =>
        set((state) => {
          const exists = state.wishlist.some((item) => String(item.id) === String(product.id))
          return {
            wishlist: exists
              ? state.wishlist.filter((item) => String(item.id) !== String(product.id))
              : [...state.wishlist, product],
          }
        }),
      removeFromWishlist: (productId) =>
        set((state) => ({
          wishlist: state.wishlist.filter((item) => String(item.id) !== String(productId)),
        })),
      openQuickView: (product) => set({ quickViewProduct: product }),
      closeQuickView: () => set({ quickViewProduct: null }),
      hydrateRemote: ({ cart = [], wishlist = [] }) => set({ cart, wishlist }),
    }),
    {
      name: 'luxury-beauty-shop',
      partialize: (state) => ({
        cart: state.cart,
        wishlist: state.wishlist,
      }),
    },
  ),
)
