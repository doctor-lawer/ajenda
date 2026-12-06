import React from 'react';
import {
  CalendarClock,
  FolderArchive,
  Coins,
  Volume2,
  CloudDownload,
  BookOpen,
  Sparkles,
} from 'lucide-react';

export type ActiveTab =
  | 'docket'
  | 'cases'
  | 'library'
  | 'ai'
  | 'fees'
  | 'alerts'
  | 'backup';

interface BottomNavProps {
  activeTab: ActiveTab;
  onChangeTab: (tab: ActiveTab) => void;
  unreadAlertsCount: number;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onChangeTab,
  unreadAlertsCount,
}) => {
  const tabs = [
    {
      id: 'docket' as ActiveTab,
      label: 'الجلسات',
      icon: CalendarClock,
    },
    {
      id: 'cases' as ActiveTab,
      label: 'القضايا',
      icon: FolderArchive,
    },
    {
      id: 'library' as ActiveTab,
      label: 'المكتبة',
      icon: BookOpen,
    },
    {
      id: 'ai' as ActiveTab,
      label: 'الذكاء AI',
      icon: Sparkles,
    },
    {
      id: 'fees' as ActiveTab,
      label: 'الأتعاب',
      icon: Coins,
    },
    {
      id: 'alerts' as ActiveTab,
      label: 'التنبيهات',
      icon: Volume2,
      badge: unreadAlertsCount > 0 ? unreadAlertsCount : undefined,
    },
    {
      id: 'backup' as ActiveTab,
      label: 'المزامنة',
      icon: CloudDownload,
    },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 bg-slate-900/98 backdrop-blur-md border-t border-slate-800 px-1.5 py-1.5 md:py-2">
      <div className="max-w-3xl mx-auto flex items-center justify-around overflow-x-auto gap-0.5">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          const activeColor =
            tab.id === 'ai' ? 'text-purple-300' : 'text-amber-400';
          const dotColor =
            tab.id === 'ai' ? 'bg-purple-400' : 'bg-amber-400';
          return (
            <button
              key={tab.id}
              onClick={() => onChangeTab(tab.id)}
              className={`relative flex flex-col items-center justify-center py-1 px-1.5 sm:px-2.5 rounded-xl transition-all shrink-0 ${
                isActive
                  ? `${activeColor} font-bold scale-105`
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <div className="relative">
                <Icon
                  className={`w-5 h-5 ${
                    isActive ? activeColor : 'text-slate-400'
                  }`}
                />
                {tab.badge && (
                  <span className="absolute -top-1 -right-2 bg-rose-500 text-white text-[9px] font-bold w-3.5 h-3.5 rounded-full flex items-center justify-center">
                    {tab.badge}
                  </span>
                )}
              </div>
              <span className="text-[10px] sm:text-[11px] mt-1 whitespace-nowrap">
                {tab.label}
              </span>
              {isActive && (
                <span className={`w-1.5 h-1.5 rounded-full ${dotColor} mt-0.5`} />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
