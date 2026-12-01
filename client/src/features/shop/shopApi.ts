import { api } from '../../app/api';
import type { Order, OrderStatus, Product, ShippingAddress } from './types';

export interface ProductQuery {
  q?: string;
  category?: string;
  sort?: string;
  page?: number;
}

type ProductInput = Omit<Product, '_id' | 'rating' | 'numReviews' | 'reviews'>;

export const shopApi = api.injectEndpoints({
  endpoints: (b) => ({
    getProducts: b.query<{ products: Product[]; page: number; pages: number; total: number }, ProductQuery>({
      query: (params) => ({ url: '/products', params }),
      providesTags: ['Product'],
    }),
    getCategories: b.query<string[], void>({ query: () => '/products/categories', providesTags: ['Product'] }),
    getProduct: b.query<Product, string>({
      query: (id) => `/products/${id}`,
      providesTags: (_r, _e, id) => [{ type: 'Product', id }],
    }),
    saveProduct: b.mutation<Product, { id?: string; body: ProductInput }>({
      query: ({ id, body }) => ({ url: id ? `/products/${id}` : '/products', method: id ? 'PUT' : 'POST', body }),
      invalidatesTags: ['Product'],
    }),
    deleteProduct: b.mutation<void, string>({
      query: (id) => ({ url: `/products/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Product'],
    }),
    addReview: b.mutation<Product, { id: string; rating: number; comment: string }>({
      query: ({ id, ...body }) => ({ url: `/products/${id}/reviews`, method: 'POST', body }),
      invalidatesTags: (_r, _e, { id }) => [{ type: 'Product', id }, 'Product'],
    }),
    createOrder: b.mutation<Order, { items: { product: string; qty: number }[]; shippingAddress: ShippingAddress }>({
      query: (body) => ({ url: '/orders', method: 'POST', body }),
      invalidatesTags: ['Order', 'Product'],
    }),
    getOrder: b.query<Order, string>({ query: (id) => `/orders/${id}`, providesTags: ['Order'] }),
    myOrders: b.query<Order[], void>({ query: () => '/orders/mine', providesTags: ['Order'] }),
    payOrder: b.mutation<Order, string>({
      query: (id) => ({ url: `/orders/${id}/pay`, method: 'PATCH' }),
      invalidatesTags: ['Order'],
    }),
    allOrders: b.query<Order[], void>({ query: () => '/orders', providesTags: ['Order'] }),
    updateOrderStatus: b.mutation<Order, { id: string; status: OrderStatus }>({
      query: ({ id, status }) => ({ url: `/orders/${id}/status`, method: 'PATCH', body: { status } }),
      invalidatesTags: ['Order'],
    }),
    stats: b.query<{ revenue: number; paidOrders: number; products: number; lowStock: number }, void>({
      query: () => '/orders/stats',
      providesTags: ['Order', 'Product'],
    }),
  }),
});

export const {
  useGetProductsQuery,
  useGetCategoriesQuery,
  useGetProductQuery,
  useSaveProductMutation,
  useDeleteProductMutation,
  useAddReviewMutation,
  useCreateOrderMutation,
  useGetOrderQuery,
  useMyOrdersQuery,
  usePayOrderMutation,
  useAllOrdersQuery,
  useUpdateOrderStatusMutation,
  useStatsQuery,
} = shopApi;
