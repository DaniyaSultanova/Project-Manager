import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { API } from 'constants/api';

export interface PasswordUpdateRequest {
  oldPassword: string;
  newPassword: string;
}

interface PasswordUpdateResponse {
  message: string;
}

export const PasswordApi = createApi({
  reducerPath: 'passwordApi',
  baseQuery: fetchBaseQuery({
    baseUrl: API,
    prepareHeaders: (headers) => {
      const token = localStorage.getItem('token');

      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }

      return headers;
    },
  }),
  tagTypes: ['Password'],
  endpoints: (builder) => ({
    updatePassword: builder.mutation<PasswordUpdateResponse, { userId: string, body: PasswordUpdateRequest }>({
      query: ({ userId, body }) => ({
        url: `users/${userId}/password`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Password'],
    }),
  }),
});

export const { useUpdatePasswordMutation } = PasswordApi;
