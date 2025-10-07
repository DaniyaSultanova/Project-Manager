import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { API } from 'constants/api';
import type { TaskDetails } from 'services/taskApi';

export interface User {
  id: string;
  username: string;
}

export interface UserResponse extends User {
  assignedTasks: TaskDetails[];
}

export const UserApi = createApi({
  reducerPath: 'userApi',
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
  tagTypes: ['Users'],
  endpoints: (builder) => ({
    getUser: builder.query<UserResponse, string>({
      query: (userId) => `users/${userId}`,
      providesTags: ['Users'],
    }),
    getUsers: builder.query<User[], void>({
      query: () => 'users',
      providesTags: ['Users'],
    }),
  }),
});

export const { useGetUserQuery, useGetUsersQuery } = UserApi;
