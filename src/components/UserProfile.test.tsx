import {describe, it, expect, vi, beforeEach} from 'vitest';
import {render, screen, waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axios from 'axios';
import UserProfile from './UserProfile';

//---- Змінюємо axios на фейковий axios ----
vi.mock('axios');
const mockedAxios = axios as any;

describe('UserProfile', () => {beforeEach(() => {vi.clearAllMocks();});

//---- Тестуємо початковий стан ----
  it('Перевірка початкового стану з кнопкою завантаження', () => {
    render(<UserProfile loadingDelay={0} />);

    expect(screen.getByTestId('initial-state')).toBeInTheDocument();
    expect(screen.getByTestId('load-profile-button')).toBeInTheDocument();
    expect(screen.getByText('Завантажити профіль')).toBeInTheDocument();

    expect(screen.queryByTestId('loading')).not.toBeInTheDocument();
    expect(screen.queryByTestId('user-profile')).not.toBeInTheDocument();
  });

  //---- Тестуємо індикатор завантаження ----
  it('Перевірка індикатора завантаження під час виконання запиту', async () => {
    const user = userEvent.setup();
    
    mockedAxios.get.mockImplementation(() => new Promise(() => {}));
    render(<UserProfile loadingDelay={0} />);
    await user.click(screen.getByTestId('load-profile-button'));

    expect(screen.getByTestId('loading')).toBeInTheDocument();
    expect(screen.getByText('Завантаження...')).toBeInTheDocument();
  });

  //---- Тестуємо успішний запит ----
  it('Перевірка на коректне відображення даних користувача після успішного запиту', async () => {
    const user = userEvent.setup();
    const mockUser = {
      id: 1,
      name: 'Leanne Graham',
      email: 'Sincere@april.biz',
      username: 'Bret',
      phone: '1-770-736-8031 x56442',
      website: 'hildegard.org'
    };

    mockedAxios.get.mockResolvedValue({data: mockUser});

    render(<UserProfile loadingDelay={0} />);
    await user.click(screen.getByTestId('load-profile-button'));

    await waitFor(() => {expect(screen.getByTestId('user-profile')).toBeInTheDocument();}, { timeout: 3000 });

    expect(screen.getByTestId('user-name')).toHaveTextContent(`Ім'я: ${mockUser.name}`);
    expect(screen.getByTestId('user-email')).toHaveTextContent(`Email: ${mockUser.email}`);
    expect(screen.getByTestId('user-username')).toHaveTextContent(`Логін: ${mockUser.username}`);
    expect(screen.getByTestId('user-phone')).toHaveTextContent(`Телефон: ${mockUser.phone}`);
    expect(screen.getByTestId('user-website')).toHaveTextContent(`Веб-сайт: ${mockUser.website}`);

    expect(screen.getByTestId('refresh-button')).toBeInTheDocument();

    expect(screen.queryByTestId('loading')).not.toBeInTheDocument();
  });

  //---- Тестуємо повідомлення про помилку ----
  it('Перевірка на повідомлення про помилку у разі невдалого запиту', async () => {
    const user = userEvent.setup();
    const errorMessage = 'Network Error';

    mockedAxios.get.mockRejectedValueOnce(new Error(errorMessage));
    render(<UserProfile loadingDelay={0} />);

    await user.click(screen.getByTestId('load-profile-button'));
    await waitFor(() => {expect(screen.getByTestId('error')).toBeInTheDocument();});

    expect(screen.getByTestId('error')).toHaveTextContent(`При завантаженні даних виникла помилка: ${errorMessage}`);
    expect(screen.getByTestId('retry-button')).toBeInTheDocument();
    expect(screen.queryByTestId('loading')).not.toBeInTheDocument();
    expect(screen.queryByTestId('user-profile')).not.toBeInTheDocument();
  });

//---- Тестуємо повторну спробу ----
  it('Перевірка на повторну спробу після помилки', async () => {
    const user = userEvent.setup();
    const errorMessage = 'Network Error';
    const mockUser = {
      id: 1,
      name: 'Leanne Graham',
      email: 'Sincere@april.biz',
      username: 'Bret',
      phone: '1-770-736-8031 x56442',
      website: 'hildegard.org'
    };

    mockedAxios.get.mockRejectedValueOnce(new Error(errorMessage));

    render(<UserProfile loadingDelay={0} />);

    await user.click(screen.getByTestId('load-profile-button'));
    await waitFor(() => {expect(screen.getByTestId('error')).toBeInTheDocument();});
    mockedAxios.get.mockResolvedValueOnce({data: mockUser});

    await user.click(screen.getByTestId('retry-button'));
    await waitFor(() => {expect(screen.getByTestId('user-profile')).toBeInTheDocument();});

    expect(screen.getByTestId('user-name')).toHaveTextContent(`Ім'я: ${mockUser.name}`);
    expect(screen.getByTestId('user-email')).toHaveTextContent(`Email: ${mockUser.email}`);
    expect(screen.getByTestId('user-username')).toHaveTextContent(`Логін: ${mockUser.username}`);
    expect(screen.getByTestId('user-phone')).toHaveTextContent(`Телефон: ${mockUser.phone}`);
    expect(screen.getByTestId('user-website')).toHaveTextContent(`Веб-сайт: ${mockUser.website}`);
  });

//---- Тестуємо оновлення даних ----
  it('Перевірка на оновлення даних через кнопку оновлення', async () => {
    const user = userEvent.setup();
    const mockUser1 = {
      id: 1,
      name: 'Ivanov Petro',
      email: 'pivanov@gmail.com',
      username: 'pivanov',
      phone: '0501234567',
      website: 'ivanov.com.ua'
    };

    const mockUser2 = {
      id: 1,
      name: 'Petrov Ivan',
      email: 'ipetrov@gmail.com',
      username: 'ipetrov',
      phone: '0981230000',
      website: 'petrov.com.ua'
    };

    mockedAxios.get.mockResolvedValueOnce({data: mockUser1});
    render(<UserProfile loadingDelay={0} />);

    await user.click(screen.getByTestId('load-profile-button'));
    await waitFor(() => {expect(screen.getByTestId('user-profile')).toBeInTheDocument();});

    expect(screen.getByTestId('user-name')).toHaveTextContent(`Ім'я: ${mockUser1.name}`);
    mockedAxios.get.mockResolvedValueOnce({data: mockUser2});

    await user.click(screen.getByTestId('refresh-button'));
    await waitFor(() => {expect(screen.getByTestId('user-name')).toHaveTextContent(`Ім'я: ${mockUser2.name}`);});
    expect(screen.getByTestId('user-email')).toHaveTextContent(`Email: ${mockUser2.email}`);});

//---- Тестуємо API запит ----
  it('Перевірка на вірний URL API запиту', async () => {
    const user = userEvent.setup();
    const mockUser = {
      id: 1,
      name: 'Leanne Graham',
      email: 'Sincere@april.biz',
      username: 'Bret',
      phone: '1-770-736-8031 x56442',
      website: 'hildegard.org'
    };

    mockedAxios.get.mockResolvedValueOnce({data: mockUser});

    render(<UserProfile loadingDelay={0} />);
    await user.click(screen.getByTestId('load-profile-button'));

    await waitFor(() => {expect(screen.getByTestId('user-profile')).toBeInTheDocument();});

    expect(mockedAxios.get).toHaveBeenCalledWith('https://jsonplaceholder.typicode.com/users/1');
    expect(mockedAxios.get).toHaveBeenCalledTimes(1);
  });
});
