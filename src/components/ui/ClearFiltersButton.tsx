import Button from './Button';

type ClearFiltersButtonProps = {
  onClick: () => void;
};

export default function ClearFiltersButton({ onClick }: ClearFiltersButtonProps) {
  return (
    <Button variant='secondary' size='sm' onClick={onClick}>
      清除筛选
    </Button>
  );
}
