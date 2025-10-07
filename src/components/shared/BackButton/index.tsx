import type { FC } from 'react';
import { useNavigate } from 'react-router-dom';

const BackButton: FC = () => {
  const navigate = useNavigate();

  return (
    <button onClick={() => navigate(-1)}>
      🔙
    </button>
  );
};

export default BackButton;
