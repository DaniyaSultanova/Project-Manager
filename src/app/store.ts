import { configureStore } from '@reduxjs/toolkit';
import { LoginApi } from 'services/login';
import { PasswordApi } from 'services/passwordApi';
import { ProjectsApi } from 'services/projectsApi';
import { TaskApi } from 'services/taskApi';
import { UserApi } from 'services/user';

export const store = configureStore({
  reducer: {
    [ProjectsApi.reducerPath]: ProjectsApi.reducer,
    [TaskApi.reducerPath]: TaskApi.reducer,
    [LoginApi.reducerPath]: LoginApi.reducer,
    [UserApi.reducerPath]: UserApi.reducer,
    [PasswordApi.reducerPath]: PasswordApi.reducer,
  },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware()
    .concat([
      ProjectsApi.middleware,
      TaskApi.middleware,
      LoginApi.middleware,
      UserApi.middleware,
      PasswordApi.middleware,
    ]),
});
