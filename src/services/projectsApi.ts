import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { API } from 'constants/api';
import type { TaskDetails } from 'services/taskApi';

interface Project {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  tasks: TaskDetails[];
}

interface ProjectsResponse {
  projects: Project[];
  totalPages: number;
  total: number;
}

interface GetProjectsParams {
  page: number;
  limit: number
}

interface CreateProjectBody {
  name: string;
  description: string
}

export const ProjectsApi = createApi({
  reducerPath: 'projectsApi',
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
  tagTypes: ['Projects'],
  endpoints: (builder) => ({
    getProjects: builder.query<ProjectsResponse, GetProjectsParams>({
      query: ({ page, limit }) => `projects?page=${page}&limit=${limit}`,
      providesTags: ['Projects'],
    }),
    getProjectById: builder.query<Project, string>({
      query: (id) => `projects/${id}`,
      providesTags: ['Projects'],
    }),
    createProject: builder.mutation<Project, CreateProjectBody>({
      query: (body) => ({
        url: 'projects',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Projects'],
    }),
  }),
});

export const { useGetProjectsQuery, useCreateProjectMutation, useGetProjectByIdQuery } = ProjectsApi;
