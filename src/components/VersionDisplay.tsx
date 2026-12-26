'use client';

import useSWR from 'swr';

import { fetchVersionInfo } from '@/lib/fetchVersionInfo';

export const VersionDisplay: React.FC = () => {
  const { data: versionInfo } = useSWR('/api/version/', fetchVersionInfo);

  if (!versionInfo) return null;

  const formatVersionTime = (buildTime: string, environment: string) => {
    try {
      const date = new Date(buildTime);
      const month = date.getMonth() + 1;
      const day = date.getDate();

      if (environment === 'development' || environment === 'preview') {
        const hour = date.getHours().toString().padStart(2, '0');
        const minute = date.getMinutes().toString().padStart(2, '0');
        return `${month}月${day}日 ${hour}:${minute}`;
      } else {
        return `${month}月${day}日`;
      }
    } catch {
      // Fallback to showing the version string
      return versionInfo.version;
    }
  };

  return (
    <p className='text-muted-foreground mt-2 text-sm'>
      版本：{formatVersionTime(versionInfo.buildTime, versionInfo.environment)}
    </p>
  );
};
