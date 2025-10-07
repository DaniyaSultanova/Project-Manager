import type { FC } from 'react';
import { useEffect, useState } from 'react';
import {
  DragDropContext,
  Draggable,
  Droppable,
  type DropResult,
} from "@hello-pangea/dnd";
import { Link, useParams } from 'react-router-dom';
import {
  Button, Card, Container,
  Group, Stack, Text, Title,
} from '@mantine/core';
import BackButton from 'components/shared/BackButton';
import ErrorMessage from 'components/shared/Error';
import LoadingIndicator from 'components/shared/Loader';
import TaskCreate from 'components/Task/TaskCreate';
import { useGetProjectByIdQuery } from 'services/projectsApi';
import type { Task } from 'services/taskApi';
import { useGetTasksQuery, useUpdateTaskMutation } from 'services/taskApi';
import { useGetUserQuery } from 'services/user';

export type TaskStatus = 'To Do' | 'In Progress' | 'Done';

const ProjectPage: FC = () => {
  const userId = localStorage.getItem('userId');
  const { id } = useParams<string>();
  const [showTaskForm, setShowTaskForm] = useState(false);

  const { data: project, isLoading: projectLoading, error: projectError } = useGetProjectByIdQuery(id!, {
    skip: !id,
  });
  const { data: tasks, isLoading: tasksLoading, error: tasksError } = useGetTasksQuery(id!, {
    skip: !id,
  });
  const [updateTask] = useUpdateTaskMutation();
  const { refetch } = useGetUserQuery(userId!, { skip: !userId });

  const [columns, setColumns] = useState<Record<TaskStatus, Task[]>>({
    'To Do': [],
    'In Progress': [],
    Done: [],
  });

  useEffect(() => {
    if (tasks) {
      setColumns({
        'To Do': tasks.filter((t) => t.status === 'To Do'),
        'In Progress': tasks.filter((t) => t.status === 'In Progress'),
        Done: tasks.filter((t) => t.status === 'Done'),
      });
    }
  }, [tasks]);

  if (!id) {
    return (
      <ErrorMessage text="Проект не найден" />
    );
  }

  const statusIcons: Record<string, string> = {
    'To Do': '📌',
    'In Progress': '🔄',
    Done: '✅',
  };

  if (projectLoading || tasksLoading) {
    return (
      <LoadingIndicator />
    );
  }

  if (projectError) {
    return (
      <ErrorMessage text="Ошибка загрузки проекта" />
    );
  }
  if (tasksError) {
    return (
      <ErrorMessage text="Ошибка загрузки задач" />
    );
  }

  const handleDragEnd = async (result: DropResult) => {
    const { source, destination } = result;

    if (!destination) {
      return;
    }

    if (
      source.droppableId === destination.droppableId
    ) {
      return;
    }

    const sourceColumn = source.droppableId as TaskStatus;
    const destColumn = destination.droppableId as TaskStatus;

    const sourceTasks = Array.from(columns[sourceColumn]);
    const [movedTask] = sourceTasks.splice(source.index, 1);

    const destTasks = Array.from(columns[destColumn]);

    destTasks.splice(destination.index, 0, { ...movedTask, status: destColumn as TaskStatus });

    setColumns((prev) => ({
      ...prev,
      [sourceColumn]: sourceTasks,
      [destColumn]: destTasks,
    }));

    await updateTask({
      taskId: movedTask.id,
      status: destColumn as TaskStatus,
    });
    refetch();
  };

  return (
    <Container my="xl" size={1200}>
      <Stack>
        <Group justify="space-between" mb="md">
          <BackButton />
          <Title order={1}>{project?.name}</Title>
          <Button gradient={{ from: 'teal', to: 'blue' }} onClick={() => setShowTaskForm(true)} variant="gradient">
            Добавить задачу
          </Button>
        </Group>
        <Text c="dimmed">{project?.description}</Text>
        {showTaskForm && <TaskCreate onClose={() => setShowTaskForm(false)} projectId={id} />}

        <Title mt="lg" order={2}>
          Задачи
        </Title>

        <DragDropContext onDragEnd={handleDragEnd}>
          <Group align="flex-start" gap="xl" wrap="nowrap">
            {Object.entries(columns).map(([status, Tasks]) => (
              <Card
                key={status}
                bg="var(--color-card)"
                miw="31%"
                padding="md"
                radius="md"
                shadow="sm"
                withBorder
              >
                <Title mb="sm" order={3}>
                  {statusIcons[status]}
                  {' '}
                  {status}
                </Title>

                <Droppable droppableId={status}>
                  {(dropProvided) => (
                    <Stack
                      ref={dropProvided.innerRef}
                      gap="sm"
                      {...dropProvided.droppableProps}
                      mih="150"
                    >
                      {Tasks.map((task, index) => (
                        <Draggable
                          key={task.id}
                          draggableId={task.id}
                          index={index}
                        >
                          {(dragProvided) => (
                            <div
                              ref={dragProvided.innerRef}
                              {...dragProvided.draggableProps}
                              {...dragProvided.dragHandleProps}
                            >
                              <Card
                                bg="var(--color-white)"
                                padding="sm"
                                radius="md"
                                shadow="xs"
                                withBorder
                              >
                                <Link
                                  className="link"
                                  to={`/project/${id}/tasks/${task.id}`}
                                >
                                  <Group>
                                    <span>📝</span>
                                    <Text fw={500}>{task.title}</Text>
                                  </Group>
                                </Link>
                              </Card>
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {dropProvided.placeholder}
                    </Stack>
                  )}
                </Droppable>
              </Card>
            ))}
          </Group>
        </DragDropContext>
      </Stack>
    </Container>
  );
};

export default ProjectPage;
