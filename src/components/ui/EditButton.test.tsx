import { render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';

import EditButton from '@/components/ui/EditButton';

const mockEnterEditMode = jest.fn();
let mockIsEditMode = false;

jest.mock('@/hooks/useSearchParamEditMode', () => ({
  useSearchParamEditMode: () => ({
    isEditMode: mockIsEditMode,
    enterEditMode: mockEnterEditMode,
  }),
}));

describe('EditButton', () => {
  beforeEach(() => {
    mockIsEditMode = false;
    mockEnterEditMode.mockClear();
  });

  it('should render compact edit as a blue icon button', () => {
    render(<EditButton compact />);

    const button = screen.getByRole('button', { name: '编辑此页面' });
    expect(button).toHaveClass(
      'h-7',
      'w-7',
      'bg-action-primary-subtle',
      'text-action-primary-subtle-foreground'
    );
    expect(screen.queryByText('编辑')).not.toBeInTheDocument();
  });

  it('should render full edit as a primary button', () => {
    render(<EditButton />);

    expect(screen.getByRole('button', { name: '编辑' })).toHaveClass(
      'bg-action-primary',
      'text-action-primary-foreground'
    );
  });

  it('should hide when edit mode is enabled', () => {
    mockIsEditMode = true;

    render(<EditButton />);

    expect(screen.queryByRole('button', { name: '编辑' })).not.toBeInTheDocument();
  });

  it('hydrates the public edit button before hiding it for a direct edit link', () => {
    const actions = (
      <span>
        <EditButton />
      </span>
    );
    const container = document.body.appendChild(document.createElement('div'));
    container.innerHTML = renderToString(actions);
    mockIsEditMode = true;
    const onRecoverableError = jest.fn();

    render(actions, { container, hydrate: true, onRecoverableError });

    expect(onRecoverableError).not.toHaveBeenCalled();
    expect(screen.queryByRole('button', { name: '编辑' })).not.toBeInTheDocument();
  });
});
