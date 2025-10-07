import type { FC } from 'react';
import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  Button,
  Card,
  Center, Container,
  FileInput,
  Group,
  Input,
  List,
  Select,
  Stack,
  Text,
  Textarea,
  Title,
} from '@mantine/core';
import type { TaskStatus } from 'components/Project/ProjectPage';
import BackButton from 'components/shared/BackButton';
import ErrorMessage from 'components/shared/Error';
import LoadingIndicator from 'components/shared/Loader';
import type { UploadFileBody } from 'services/taskApi';
import {
  useAddCommentMutation, useGetTaskDetailsQuery, useUpdateTaskMutation, useUploadFileMutation,
} from 'services/taskApi';
import { useGetUserQuery, useGetUsersQuery } from 'services/user';

const TaskPage: FC = () => {
  const [showStatusSelect, setShowStatusSelect] = useState<boolean>(false);
  const { taskId } = useParams<{ taskId: string | undefined }>();

  const { data: task, isLoading, error } = useGetTaskDetailsQuery(taskId!, {
    skip: !taskId,
  });
  const [updateTask] = useUpdateTaskMutation();
  const { data: users, isLoading: loadingUsers, error: errorUsers } = useGetUsersQuery();
  const [addComment, { error: commentError }] = useAddCommentMutation();
  const [uploadFile] = useUploadFileMutation();
  const userId = localStorage.getItem('userId');
  const { refetch } = useGetUserQuery(userId!, {
    skip: !userId,
  });

  const [editField, setEditField] = useState<string | null>(null);
  const [value, setValue] = useState<string | null>(null);
  const [commentText, setCommentText] = useState<string>('');

  if (isLoading) {
    return (
      <LoadingIndicator />
    );
  }

  if (loadingUsers) {
    return (
      <LoadingIndicator />
    );
  }

  if (errorUsers) {
    return (
      <ErrorMessage text="Ошибка загрузки пользователей" />
    );
  }

  if (error) {
    return (
      <ErrorMessage text="Ошибка загрузки деталей задачи" />
    );
  }

  if (commentError) {
    return (
      <ErrorMessage text="Ошибка добавления комментария" />
    );
  }

  if (!task || !taskId) {
    return (
      <ErrorMessage text="Нет данных о задаче" />
    );
  }

  const handleEdit = (field: string, currentValue: string | null = '') => {
    setEditField(field);
    setValue(currentValue || '');
  };

  const handleSave = async () => {
    if (!editField) {
      return;
    }

    await updateTask({
      taskId: task.id,
      [editField]: value,
    });
    refetch();
    setEditField(null);
    setValue('');
  };

  const handleStatusChange = async (newStatus: TaskStatus) => {
    await updateTask({ taskId, status: newStatus });
    refetch();
    setShowStatusSelect(false);
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) {
      return;
    }

    await addComment({ taskId, text: commentText });
    setCommentText('');
  };

  return (
    <Container my="xl" size="lg">
      <Stack gap="lg">
        <Group>
          <BackButton />
          <Center className="flexGrow">
            <Title order={1}>{task.title}</Title>
          </Center>
          <Button onClick={() => setShowStatusSelect(true)} variant="light">
            Изменить статус
          </Button>
        </Group>

        <Card padding="md" radius="md" shadow="sm" withBorder>
          <Title order={3}>Статус задачи</Title>
          {showStatusSelect ? (
            <Select
              data={[
                'To Do',
                'In Progress',
                'Done',
              ]}
              onChange={(val) => handleStatusChange(val as TaskStatus)}
              value={task.status}
            />
          ) : (
            <Text>{task.status}</Text>
          )}
        </Card>

        <Card padding="md" radius="md" shadow="sm" withBorder>
          <Title order={3}>📝Описание задачи</Title>
          {editField === 'description' ? (
            <Textarea
              autosize
              minRows={3}
              onBlur={handleSave}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSave();
                }
              }}
              value={value ?? ''}
            />
          ) : (
            <Text
              className="pointer"
              onClick={() => handleEdit('description', task.description || '')}
            >
              {task.description || 'Нет описания (кликни, чтобы добавить)'}
            </Text>
          )}
        </Card>

        <Card padding="md" radius="md" shadow="sm" withBorder>
          <Title order={4}>🏷️Исполнитель</Title>
          {editField === 'assigneeId' ? (
            <Select
              data={users?.map((u) => ({ value: u.id, label: u.username }))}
              onBlur={handleSave}
              onChange={(val) => setValue(val)}
              value={value}
            />
          ) : (
            <Text
              className="pointer"
              onClick={() => handleEdit('assigneeId', task.assigneeId || '')}
            >
              {task.assigneeId
                ? users?.find((u) => u.id === task.assigneeId)?.username
                : 'Не назначен (кликни, чтобы выбрать)'}
            </Text>
          )}
        </Card>

        <Card padding="md" radius="md" shadow="sm" withBorder>
          <Title order={4}>📅Дедлайн</Title>
          {editField === 'dueDate' ? (
            <Input
              onBlur={handleSave}
              onChange={(e) => setValue(e.target.value)}
              type="date"
              value={value ? value.split('T')[0] : ''}
            />
          ) : (
            <Text
              className="pointer"
              onClick={() => handleEdit('dueDate', task.dueDate || '')}
            >
              {task.dueDate
                ? new Date(task.dueDate).toLocaleDateString()
                : 'Нет дедлайна (кликни, чтобы задать)'}
            </Text>
          )}
        </Card>

        <Card padding="md" radius="md" shadow="sm" withBorder>
          <Title order={4}>📎Файлы</Title>
          <FileInput
            onChange={(file) => {
              if (!file) {
                return;
              }
              const formData = new FormData();

              formData.append('file', file);
              uploadFile({ taskId, formData } as UploadFileBody);
            }}
            placeholder="Выберите файл"
          />
          <List mt="sm" spacing="xs">
            {task.files?.map((f) => (
              <List.Item key={f.id}>{f.originalName}</List.Item>
            ))}
          </List>
        </Card>

        <Card padding="md" radius="md" shadow="sm" withBorder>
          <Title order={4}>💬Комментарии</Title>
          <form onSubmit={handleAddComment}>
            <Textarea
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Напиши комментарий..."
              value={commentText}
            />
            <Button mt="sm" type="submit">
              Добавить
            </Button>
          </form>
          <List mt="sm" spacing="xs">
            {task.comments?.map((c) => (
              <List.Item key={c.id}>
                <Text>
                  <b>{c.author}</b>
                  {': '}
                  {c.text}
                </Text>
                <Text c="dimmed" size="xs">
                  {new Date(c.createdAt).toLocaleDateString()}
                  {' ⏳'}
                  {new Date(c.createdAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </Text>
              </List.Item>
            ))}
          </List>
        </Card>
      </Stack>
    </Container>
  );
};

export default TaskPage;
