import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { API } from 'constants/api';

export interface Task {
  projectId: string;
  id: string;
  title: string;
  status: 'To Do' | 'In Progress' | 'Done';
}

export interface TaskDetails extends Task {
  description?: string;
  assigneeId?: string;
  dueDate?: string;
  files?: { id: number; originalName: string }[];
  comments?: {
    id: number;
    author: string;
    text: string;
    createdAt: string;
  }[];
}

export interface UploadFileBody {
  taskId: string;
  formData: FormData;
}

export const TaskApi = createApi({
  reducerPath: 'taskApi',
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
  tagTypes: ['Tasks', 'TaskDetails'],
  endpoints: (builder) => ({
    getTasks: builder.query<Task[], string>({
      query: (projectId) => `/projects/${projectId}/tasks`,
      providesTags: ['Tasks'],
    }),
    createTask: builder.mutation<Task, { projectId: string; title: string; status: Task['status'] }>({
      query: ({ projectId, title, status }) => ({
        url: `/projects/${projectId}/tasks`,
        method: 'POST',
        body: { title, status },
      }),
      invalidatesTags: ['Tasks'],
    }),
    updateTask: builder.mutation<Task, { taskId: string } & Partial<TaskDetails>>({
      query: ({ taskId, ...body }) => ({
        url: `/tasks/${taskId}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: (_result, _error, { taskId }) => [{ type: 'Tasks' }, { type: 'TaskDetails', id: taskId }],
    }),
    getTaskDetails: builder.query<TaskDetails, string>({
      query: (taskId) => `/tasks/${taskId}`,
      providesTags: (_result, _error, taskId) => [{ type: 'TaskDetails', id: taskId }],
    }),
    addComment: builder.mutation<
    TaskDetails,
    { taskId: string; text: string }
    >({
      query: ({ taskId, text }) => ({
        url: `/tasks/${taskId}/comments`,
        method: 'POST',
        body: { text },
      }),
      invalidatesTags: (_result, _error, { taskId }) => [{ type: 'TaskDetails', id: taskId }],
    }),

    uploadFile: builder.mutation<
    TaskDetails,
    UploadFileBody
    >({
      query: ({ taskId, formData }) => ({
        url: `/tasks/${taskId}/files`,
        method: 'POST',
        body: formData,
      }),
      invalidatesTags: (_result, _error, { taskId }) => [{ type: 'TaskDetails', id: taskId }],
    }),

  }),
});

export const {
  useGetTasksQuery, useCreateTaskMutation,
  useUpdateTaskMutation, useGetTaskDetailsQuery, useAddCommentMutation, useUploadFileMutation,
} = TaskApi;
