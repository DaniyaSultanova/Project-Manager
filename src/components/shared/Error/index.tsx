import type { FC } from 'react';
import { Text } from '@mantine/core';

type ErrorProps = {
  text: string;
};

const ErrorMessage: FC<ErrorProps> = ({ text }) => (
  <Text c="red" fw={500} mt="sm" size="sm">
    {text}
  </Text>
);

export default ErrorMessage;
