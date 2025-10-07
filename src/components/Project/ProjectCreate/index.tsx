import type { FC } from 'react';
import { useForm } from 'react-hook-form';
import {
  Button, Stack, Textarea, TextInput,
} from '@mantine/core';
import ErrorMessage from 'components/shared/Error';
import { useCreateProjectMutation } from 'services/projectsApi';

interface ProjectForm {
  name: string;
  description: string;
}

interface ProjectCreateProps {
  onClose: () => void;
}

const ProjectCreate: FC<ProjectCreateProps> = ({ onClose }) => {
  const { register, handleSubmit, reset } = useForm<ProjectForm>();

  const [createProject, { isLoading, isError }] = useCreateProjectMutation();

  const onSubmit = async (data: ProjectForm) => {
    await createProject(data);
    reset();
    onClose();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Stack>
        <TextInput
          label="Название проекта"
          placeholder="Введите название проекта"
          {...register('name', { required: true })}
        />
        <Textarea
          label="Описание проекта"
          placeholder="Введите описание проекта"
          {...register('description', { required: false })}
        />

        <Button
          gradient={{ from: 'var(--color-teal)', to: 'var(--color-blue)' }}
          type="submit"
          variant="gradient"
        >
          {isLoading ? 'Создание...' : 'Создать'}
        </Button>

        {isError && (
        <ErrorMessage text="Упс... Ошибка создания проекта" />
        )}
      </Stack>
    </form>
  );
};

export default ProjectCreate;
