import { useMemo, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { BottomDock } from './components/BottomDock';
import { DashboardView } from './components/DashboardView';
import { DynamicIslandToast } from './components/DynamicIslandToast';
import { FinanceView } from './components/FinanceView';
import { GoalsView } from './components/GoalsView';
import { LiquidBackdrop } from './components/LiquidBackdrop';
import { NotificationDrawer } from './components/NotificationDrawer';
import { OfflineIndicator } from './components/PWAInstallButton';
import { QuickAddSheet } from './components/QuickAddSheet';
import { RemindersView } from './components/RemindersView';
import { TasksView } from './components/TasksView';
import { TopBar } from './components/TopBar';
import { useAppStore } from './hooks/useAppStore';
import type { EditingTarget, QuickAddKind, TabId } from './types/app';
import { getTodayISO } from './utils/persian';

export default function App() {
  const store = useAppStore();
  const [activeTab, setActiveTab] = useState<TabId>('dashboard');
  const [selectedDayISO, setSelectedDayISO] = useState<string>(getTodayISO());
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [quickAddKind, setQuickAddKind] = useState<QuickAddKind>('daily-task');
  const [quickAddPresetDate, setQuickAddPresetDate] = useState<string | undefined>(undefined);
  const [editingTarget, setEditingTarget] = useState<EditingTarget | null>(null);
  const [notifDrawerOpen, setNotifDrawerOpen] = useState(false);

  const todayISO = getTodayISO();

  const undoneTodayCount = useMemo(
    () =>
      store.state.dailyTasks.filter((t) => t.date === todayISO && !t.completed).length,
    [store.state.dailyTasks, todayISO]
  );

  const activeRemindersCount = useMemo(
    () => store.state.reminders.filter((r) => r.enabled).length,
    [store.state.reminders]
  );

  const unreadNotificationsCount = useMemo(
    () => store.state.notifications.filter((n) => !n.read).length,
    [store.state.notifications]
  );

  const openQuickAdd = (kind: QuickAddKind = 'daily-task', presetDate?: string) => {
    setEditingTarget(null);
    setQuickAddKind(kind);
    setQuickAddPresetDate(presetDate);
    setQuickAddOpen(true);
  };

  const openEdit = (target: EditingTarget) => {
    setEditingTarget(target);
    setQuickAddKind(target.kind);
    setQuickAddOpen(true);
  };

  const closeSheet = () => {
    setQuickAddOpen(false);
    setEditingTarget(null);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-dvh w-full text-slate-900 dark:text-slate-100">
        <LiquidBackdrop theme={store.state.theme} />

        <DynamicIslandToast toast={store.activeToast} onDismiss={store.dismissToast} />
        <OfflineIndicator />

        <TopBar
          theme={store.state.theme}
          unreadCount={unreadNotificationsCount}
          activeRemindersCount={activeRemindersCount}
          isRemindersActive={activeTab === 'reminders'}
          onToggleTheme={store.toggleTheme}
          onOpenNotifications={() => setNotifDrawerOpen(true)}
          onOpenReminders={() => setActiveTab('reminders')}
          onGoHome={() => setActiveTab('dashboard')}
        />

        <main className="mx-auto w-full max-w-6xl px-3 pt-5 sm:px-6 lg:px-8">
          <AnimatePresence mode="wait">
            {activeTab === 'dashboard' && (
              <motion.div
                key="tab-dashboard"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              >
                <DashboardView
                  dailyTasks={store.state.dailyTasks}
                  goals={store.state.goals}
                  reminders={store.state.reminders}
                  theme={store.state.theme}
                  onToggleTask={store.toggleDailyTask}
                  onEditTask={(task) => openEdit({ kind: 'daily-task', item: task })}
                  onDeleteTask={store.deleteDailyTask}
                  onNavigateTab={setActiveTab}
                  onOpenQuickAdd={openQuickAdd}
                  onSelectTasksDay={setSelectedDayISO}
                />
              </motion.div>
            )}

            {activeTab === 'tasks' && (
              <motion.div
                key="tab-tasks"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              >
                <TasksView
                  dailyTasks={store.state.dailyTasks}
                  futureTasks={store.state.futureTasks}
                  selectedDayISO={selectedDayISO}
                  onSelectDayISO={setSelectedDayISO}
                  onToggleDaily={store.toggleDailyTask}
                  onEditDaily={(task) => openEdit({ kind: 'daily-task', item: task })}
                  onDeleteDaily={store.deleteDailyTask}
                  onAddDailyQuick={store.addDailyTask}
                  onToggleFuture={store.toggleFutureTask}
                  onEditFuture={(task) => openEdit({ kind: 'future-task', item: task })}
                  onDeleteFuture={store.deleteFutureTask}
                  onMoveFutureToToday={store.moveFutureTaskToToday}
                  onOpenQuickAdd={openQuickAdd}
                />
              </motion.div>
            )}

            {activeTab === 'finance' && (
              <motion.div
                key="tab-finance"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              >
                <FinanceView
                  transactions={store.state.transactions}
                  theme={store.state.theme}
                  onEditTransaction={(tx) => openEdit({ kind: tx.type, item: tx })}
                  onDeleteTransaction={store.deleteTransaction}
                  onOpenQuickAdd={openQuickAdd}
                />
              </motion.div>
            )}

            {activeTab === 'goals' && (
              <motion.div
                key="tab-goals"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              >
                <GoalsView
                  goals={store.state.goals}
                  onToggleMilestone={store.toggleGoalMilestone}
                  onAddMilestone={store.addGoalMilestone}
                  onEditGoal={(goal) => openEdit({ kind: 'goal', item: goal })}
                  onDeleteGoal={store.deleteGoal}
                  onOpenQuickAdd={openQuickAdd}
                />
              </motion.div>
            )}

            {activeTab === 'reminders' && (
              <motion.div
                key="tab-reminders"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              >
                <RemindersView
                  reminders={store.state.reminders}
                  notifications={store.state.notifications}
                  notificationPermission={store.notificationPermission}
                  onRequestPermission={store.requestNotificationPermission}
                  onTestNotification={() =>
                    store.emitNotification(
                      'آزمایش یادآوری ovo',
                      'اعلان‌ها و داینامیک آیلند شما فعال هستند.',
                      'reminder'
                    )
                  }
                  onToggleReminder={store.toggleReminder}
                  onEditReminder={(rem) => openEdit({ kind: 'reminder', item: rem })}
                  onDeleteReminder={store.deleteReminder}
                  onMarkAllRead={store.markAllNotificationsRead}
                  onClearNotifications={store.clearNotifications}
                  onOpenQuickAdd={openQuickAdd}
                  onExportData={store.exportData}
                  onImportData={store.importData}
                  onClearAllData={store.clearAllData}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        <BottomDock
          activeTab={activeTab}
          onChangeTab={setActiveTab}
          onOpenQuickAdd={() =>
            openQuickAdd(
              activeTab === 'finance'
                ? 'expense'
                : activeTab === 'goals'
                ? 'goal'
                : activeTab === 'reminders'
                ? 'reminder'
                : 'daily-task',
              activeTab === 'tasks' ? selectedDayISO : todayISO
            )
          }
          undoneTodayCount={undoneTodayCount}
        />

        <QuickAddSheet
          open={quickAddOpen}
          initialKind={quickAddKind}
          presetDate={quickAddPresetDate}
          editingTarget={editingTarget}
          onClose={closeSheet}
          onAddDailyTask={store.addDailyTask}
          onUpdateDailyTask={store.updateDailyTask}
          onAddFutureTask={store.addFutureTask}
          onUpdateFutureTask={store.updateFutureTask}
          onAddTransaction={store.addTransaction}
          onUpdateTransaction={store.updateTransaction}
          onAddGoal={store.addGoal}
          onUpdateGoal={store.updateGoal}
          onAddReminder={store.addReminder}
          onUpdateReminder={store.updateReminder}
        />

        <NotificationDrawer
          open={notifDrawerOpen}
          notifications={store.state.notifications}
          onClose={() => setNotifDrawerOpen(false)}
          onMarkAllRead={store.markAllNotificationsRead}
          onClearAll={store.clearNotifications}
        />
      </div>
    </MotionConfig>
  );
}
