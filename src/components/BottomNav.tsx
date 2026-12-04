import React from 'react';
import { 
  CalendarClock, 
  FolderArchive, 
  Coins, 
  Volume2, 
  CloudDownload 
} from 'lucide-react';

export type ActiveTab = 'docket' | 'cases' | 'fees' | 'alerts' | 'backup';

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
      label: 'رول الجلسات',
      icon: CalendarClock,
    },
    {
      id: 'cases' as ActiveTab,
      label: 'القضايا والأرشيف',
      icon: FolderArchive,
    },
    {
      id: 'fees' as ActiveTab,
      label: 'دفتر الأتعاب',
      icon: Coins,
    },
    {
      id: 'alerts' as ActiveTab,
      label: 'التنبيهات الصوتية',
      icon: Volume2,
      badge: unreadAlertsCount > 0 ? unreadAlertsCount : undefined,
    },
    {
      id: 'backup' as ActiveTab,
      label: 'النسخ والمزامنة',
      icon: CloudDownload,
    },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 bg-slate-900/98 backdrop-blur-md border-t border-slate-800 px-2 py-1.5 md:py-2">
      <div className="max-w-md mx-auto flex items-center justify-around">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onChangeTab(tab.id)}
              className={`relative flex flex-col items-center justify-center py-1 px-2 rounded-xl transition-all ${
                isActive
                  ? 'text-amber-400 font-bold scale-105'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 sm:w-5.5 sm:h-5.5 ${isActive ? 'text-amber-400' : 'text-slate-400'}`} />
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
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-0.5"></span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
