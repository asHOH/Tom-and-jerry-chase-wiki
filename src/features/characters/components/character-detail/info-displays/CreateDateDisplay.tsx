export default function CreateDateDisplay({ createDate }: { createDate: string | null }) {
  if (!createDate) {
    return null;
  }

  return (
    <div className='text-muted-foreground mt-2 text-xs md:mt-0'>
      角色上线时间：
      <span className='md:whitespace-pre'>{createDate}</span>
    </div>
  );
}
