import React from 'react';
import { Theme } from '../App';

interface DashboardSettings {
    showAttendance: boolean;
    showTasks: boolean;
    showLeave: boolean;
}

interface SettingsProps {
    settings: DashboardSettings;
    onSettingsChange: (settings: DashboardSettings) => void;
    theme: Theme;
    onThemeChange: (theme: Theme) => void;
}

const ToggleSwitch: React.FC<{label: string, enabled: boolean, onChange: () => void}> = ({ label, enabled, onChange }) => (
    <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-slate-700/50 rounded-lg border dark:border-slate-600">
        <span className="font-medium text-gray-700 dark:text-gray-300">{label}</span>
        <button
            onClick={onChange}
            className={`${enabled ? 'bg-sky-500' : 'bg-gray-300 dark:bg-gray-600'} relative inline-flex items-center h-6 rounded-full w-11 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500`}
            aria-checked={enabled}
            role="switch"
        >
            <span className={`${enabled ? 'translate-x-6' : 'translate-x-1'} inline-block w-4 h-4 transform bg-white rounded-full transition-transform`} />
        </button>
    </div>
);

const Settings: React.FC<SettingsProps> = ({ settings, onSettingsChange, theme, onThemeChange }) => {
    const handleToggle = (key: keyof DashboardSettings) => {
        onSettingsChange({ ...settings, [key]: !settings[key] });
    };

    const handleThemeToggle = () => {
        onThemeChange(theme === 'light' ? 'dark' : 'light');
    };

    return (
        <div className="space-y-6 max-w-2xl mx-auto">
            <div>
                <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-gray-200">Settings</h2>
                <p className="text-gray-500 dark:text-gray-400 mt-1">Customize your application experience.</p>
            </div>
            <div className="bg-white dark:bg-slate-800 p-4 sm:p-6 rounded-lg shadow-sm space-y-6">
                <div>
                    <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300">Appearance</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Switch between light and dark themes.</p>
                    <div className="mt-4">
                        <ToggleSwitch
                            label="Enable Dark Mode"
                            enabled={theme === 'dark'}
                            onChange={handleThemeToggle}
                        />
                    </div>
                </div>

                <div>
                    <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300">Dashboard Widgets</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Choose which widgets to display on your dashboard.</p>
                    <div className="mt-4 space-y-3">
                        <ToggleSwitch 
                            label="Show Attendance Summary"
                            enabled={settings.showAttendance}
                            onChange={() => handleToggle('showAttendance')}
                        />
                        <ToggleSwitch 
                            label="Show 'My Tasks' List"
                            enabled={settings.showTasks}
                            onChange={() => handleToggle('showTasks')}
                        />
                        <ToggleSwitch 
                            label="Show Leave Balance"
                            enabled={settings.showLeave}
                            onChange={() => handleToggle('showLeave')}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Settings;