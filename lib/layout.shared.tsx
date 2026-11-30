import { MessageCircle } from 'lucide-react';
import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import { appName } from './shared';

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: (
        <>
          <img src="/logo.png" alt="" width={28} height={28} className="rounded-md" />
          <span className="font-semibold">{appName}</span>
        </>
      ),
    },
    links: [
      {
        type: 'icon',
        text: 'Discord',
        label: 'PandaScript Discord',
        icon: <MessageCircle />,
        url: 'https://discord.gg/CzJvE4G5cU',
        external: true,
      },
    ],
    githubUrl: 'https://github.com/PandaScript-Studios',
  };
}
