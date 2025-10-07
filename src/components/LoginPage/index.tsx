import type { FC } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import {
  Button, Container, Fieldset,
  Paper, PasswordInput, TextInput, Title,
} from '@mantine/core';
import ErrorMessage from 'components/shared/Error';
import LoadingIndicator from 'components/shared/Loader';
import type { LoginRequest } from 'services/login';
import { useLoginMutation } from 'services/login';

interface LoginPageProps {
  onLogin: (token: string) => void;
}

const LoginPage: FC<LoginPageProps> = ({ onLogin }) => {
  const [login, { isLoading, error }] = useLoginMutation();
  const navigate = useNavigate();

  const { register, handleSubmit } = useForm<LoginRequest>();

  const onSubmit = async (formData: LoginRequest) => {
    const res = await login(formData).unwrap();

    localStorage.setItem('token', res.token);
    localStorage.setItem('userId', String(res.user.id));
    onLogin(res.token);
    navigate('/', { replace: true });
  };

  if (isLoading) {
    return (
      <LoadingIndicator />
    );
  }

  return (
    <Container mt={50} size={450}>
      <Title order={2}>
        🔒 Вход
      </Title>

      <Paper mt={30} p={30} radius="md" shadow="md" withBorder>
        <form aria-label="Форма входа" onSubmit={handleSubmit(onSubmit)}>
          <Fieldset legend="Данные для входа">
            <TextInput
              label="Имя пользователя"
              placeholder="username"
              {...register('username')}
              required
            />

            <PasswordInput
              label="Пароль"
              placeholder="••••••"
              {...register('password')}
              mt="md"
              required
            />
          </Fieldset>

          {error && (
            <ErrorMessage text="Неверные данные" />
          )}

          <Button
            gradient={{ from: 'var(--color-red)', to: 'var(--color-orange)', deg: 90 }}
            mt="lg"
            type="submit"
            variant="gradient"
          >
            Войти
          </Button>
        </form>
      </Paper>
    </Container>
  );
};

export default LoginPage;
