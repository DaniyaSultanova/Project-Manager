import type { FC } from 'react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Button, Card, Container, Group,
  Modal,
  Pagination,
  SimpleGrid,
  Stack, TextInput, Title,
} from '@mantine/core';
import ProjectCreate from 'components/Project/ProjectCreate';
import ErrorMessage from 'components/shared/Error';
import LoadingIndicator from 'components/shared/Loader';
import { LIMIT as limit } from 'constants/pagination';
import { useGetProjectsQuery } from 'services/projectsApi';

const Home: FC = () => {
  const [page, setPage] = useState<number>(1);
  const { data, error, isLoading } = useGetProjectsQuery({ page, limit });

  const [search, setSearch] = useState<string>('');
  const [modalOpened, setModalOpened] = useState<boolean>(false);

  if (isLoading) {
    return (
      <LoadingIndicator />
    );
  }

  if (error) {
    return (
      <ErrorMessage text="Ошибка загрузки постов" />
    );
  }

  const filteredProjects = data?.projects?.filter((project) => project.name.toLowerCase().includes(search.toLowerCase()));
  const sortedProjects = filteredProjects?.sort((a, b) => a.name.localeCompare(b.name));

  return (
    <Container className="container" my="xl" size="lg">
      <Stack className="flexGrow" gap="lg">
        <Group align="center" justify="space-between">
          <TextInput
            onChange={(e) => setSearch(e.currentTarget.value)}
            placeholder="Поиск проектов..."
            value={search}
          />

          <Button
            component={Link}
            radius="md"
            to="/profile"
            variant="light"
          >
            Профиль
          </Button>
        </Group>
        <Group>
          <Button onClick={() => setModalOpened(true)} variant="light">Создать проект</Button>
        </Group>
        <Modal
          centered
          onClose={() => setModalOpened(false)}
          opened={modalOpened}
          title="Создание проекта"
        >
          <ProjectCreate onClose={() => setModalOpened(false)} />
        </Modal>

        <Title order={2}>Проекты</Title>

        <SimpleGrid cols={3} spacing="lg">
          {sortedProjects?.map((project) => (
            <Card
              key={project.id}
              padding="md"
              radius="md"
              shadow="sm"
              withBorder
            >
              <Link
                className="link"
                to={`/project/${project.id}`}
              >
                <span>📌</span>
                <strong>{project.name}</strong>
              </Link>
            </Card>
          ))}
        </SimpleGrid>
      </Stack>
      <Group justify="center" mt="lg">
        <Pagination
          onChange={setPage}
          total={data?.totalPages || 1}
          value={page}
        />
      </Group>
    </Container>
  );
};

export default Home;
