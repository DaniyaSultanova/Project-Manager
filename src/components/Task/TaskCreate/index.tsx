import type { FC } from 'react';
import { useForm } from 'react-hook-form';
import {
  Button, Stack, TextInput,
} from '@mantine/core';
import ErrorMessage from 'components/shared/Error';
import LoadingIndicator from 'components/shared/Loader';
import { useCreateTaskMutation } from 'services/taskApi';

interface TaskForm {
  title: string;
}

interface TaskCreateProps {
  projectId: string;
  onClose: () => void;
}

const TaskCreate: FC<TaskCreateProps> = ({ projectId, onClose }) => {
  const [createTask, { isLoading, isError }] = useCreateTaskMutation();
  const { register, handleSubmit } = useForm<TaskForm>();

  const onSubmit = async (data: TaskForm) => {
    await createTask({ ...data, projectId, status: 'To Do' }).unwrap().then(() => onClose());
  };

  if (isLoading) {
    return (
      <LoadingIndicator />
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Stack align="flex-start" gap="sm">
        <TextInput
          autoFocus
          placeholder="Введите название"
          {...register('title', { required: true })}
        />

        <Button
          gradient={{ from: 'var(--color-teal)', to: 'var(--color-blue)' }}
          type="submit"
          variant="gradient"
        >
          {isLoading ? 'Создание...' : 'Создать задачу'}
        </Button>

        {isError && (
          <ErrorMessage text="Ошибка создания задачи" />
        )}
      </Stack>
    </form>
  );
};

export default TaskCreate;
