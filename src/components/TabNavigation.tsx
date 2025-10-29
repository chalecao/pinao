import { Piano as PianoIcon, Volume2, Keyboard, Plug, BarChart3, Smartphone } from 'lucide-react';

interface TabNavigationProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const tabs = [
  { id: 'display', label: '显示', icon: PianoIcon },
  { id: 'sound', label: '声音', icon: Volume2 },
  { id: 'keyboard', label: '键位', icon: Keyboard },
  { id: 'external', label: '外接设备', icon: Plug },
  { id: 'visualize', label: '可视化', icon: BarChart3 },
  { id: 'mobile', label: '手机上使用', icon: Smartphone },
];

const TabNavigation = ({ activeTab, onTabChange }: TabNavigationProps) => {
  return (
    <div className="bg-gray-800 border-t border-gray-700">
      <div className="flex items-center justify-around px-4">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`flex flex-col items-center gap-2 py-4 px-6 transition-colors relative ${
                activeTab === tab.id
                  ? 'text-blue-400'
                  : 'text-gray-400 hover:text-gray-300'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-sm font-medium">{tab.label}</span>
              {activeTab === tab.id && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-400" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default TabNavigation;
