import type { FC } from 'react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import {
  Button, Center,
  Container,
  Group, List, Modal,
  Stack, Text, TextInput, Title,
} from '@mantine/core';
import type { TaskStatus } from 'components/Project/ProjectPage';
import BackButton from 'components/shared/BackButton';
import ErrorMessage from 'components/shared/Error';
import LoadingIndicator from 'components/shared/Loader';
import type { PasswordUpdateRequest } from 'services/passwordApi';
import { useUpdatePasswordMutation } from 'services/passwordApi';
import { useGetUserQuery } from 'services/user';

const ProfilePage: FC = () => {
  const userId = localStorage.getItem('userId');
  const { data, isLoading } = useGetUserQuery(userId!, {
    skip: !userId,
  });
  const [updatePassword] = useUpdatePasswordMutation();
  const [message, setMessage] = useState<string | null>(null);
  const [modalOpened, setModalOpened] = useState(false);

  const { register, handleSubmit, reset } = useForm<PasswordUpdateRequest>();

  if (!userId) {
    return (
      <ErrorMessage text="Ошибка получения данных о пользователе" />
    );
  }

  const onSubmit = async (passwords: PasswordUpdateRequest) => {
    try {
      const res = await updatePassword({ userId, body: passwords }).unwrap();

      if (res.message === 'Password updated') {
        setMessage('Пароль успешно обновлён!');
      }
    } catch {
      setMessage('Ошибка при смене пароля');
    }
  };

  const CloseModal = () => {
    setModalOpened(false);
    reset();
    setMessage('');
  };

  if (isLoading) {
    return (
      <LoadingIndicator />
    );
  }

  const handleLogOut = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    window.location.reload();
  };

  const statusIcons: Record<TaskStatus, string> = {
    'To Do': '📌',
    'In Progress': '🔄',
    Done: '✅',
  };

  return (
    <Container my="xl" size="lg">
      <BackButton />
      <Stack gap="lg">
        <Center>
          <Title order={1}>Профиль</Title>
        </Center>
        <Title order={2}>{data?.username}</Title>

        <Text fw={500}>Мои задачи</Text>
        <List spacing="xs" type="ordered" withPadding>
          {data?.assignedTasks?.map((task) => {
            const statusIcon = statusIcons[task.status] || '';

            return (
              <List.Item key={task.id}>
                <Link
                  className="link"
                  to={`/project/${task.projectId}/tasks/${task.id}`}
                >
                  {statusIcon}
                  {' '}
                  {task.title}
                </Link>
              </List.Item>
            );
          })}
        </List>
        <Group>
          <Button color="blue" onClick={() => setModalOpened(true)} variant="transparent">Сменить пароль?</Button>
        </Group>
        <Stack>
          <Modal
            centered
            onClose={CloseModal}
            opened={modalOpened}
            title="Смена пароля"
          >
            <form onSubmit={handleSubmit(onSubmit)}>
              <Stack>
                <TextInput
                  label="Старый пароль"
                  placeholder="Введите старый пароль"
                  type="password"
                  {...register('oldPassword', { required: true })}
                />
                <TextInput
                  label="Новый пароль"
                  placeholder="Введите новый пароль"
                  type="password"
                  {...register('newPassword', { required: true })}
                />

                <Button gradient={{ from: 'var(--color-teal)', to: 'var(--color-blue)' }} type="submit" variant="gradient">
                  Сменить пароль
                </Button>
                {message && <Text c="red">{message}</Text>}
              </Stack>
            </form>
          </Modal>
        </Stack>
        <Group>
          <Button color="red" onClick={handleLogOut} variant="outline">
            🔑 Выйти
          </Button>
        </Group>
      </Stack>
    </Container>
  );
};

export default ProfilePage;
