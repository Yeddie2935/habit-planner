import { useEffect, useState, useTransition } from "react";

import { AppShell } from "./components/AppShell";
import { LibraryItemModal } from "./components/LibraryItemModal";
import { SidebarPanel } from "./components/SidebarPanel";
import { TimeBlockModal } from "./components/TimeBlockModal";
import { WeekNavigator } from "./components/WeekNavigator";
import { WeeklyCalendar } from "./components/WeeklyCalendar";
import { addWeeks, formatWeekRange, getStartOfWeek, isSameCalendarDay } from "./lib/date";
import { getProjectDeletionBlocker, sortLibraryData } from "./lib/library";
import { isTimeBlockLinkedTo, plannerStorage } from "./lib/plannerStorage";
import {
  createCommitmentSchedulePreset,
  createHabitSchedulePreset,
  createTaskSchedulePreset,
  sortTimeBlocks
} from "./lib/timeBlocks";
import type { TimeBlockCreateMetadata, TimeBlockCreatePreset, TimeBlockFormValues } from "./lib/timeBlocks";
import type { LibraryEntityType, LibraryItem } from "./lib/library";
import type {
  Commitment,
  Habit,
  PlannerLibraryData,
  PlannerSnapshot,
  Project,
  Task,
  TimeBlock
} from "./types/planner";

const todayWeekStart = getStartOfWeek(new Date());

interface TimeBlockModalState {
  open: boolean;
  mode: "create" | "edit";
  editingTimeBlock: TimeBlock | null;
  initialValues: TimeBlockFormValues | null;
  createMetadata: TimeBlockCreateMetadata | null;
}

interface LibraryModalState {
  open: boolean;
  mode: "create" | "edit";
  entityType: LibraryEntityType;
  editingItem: LibraryItem | null;
}

function getOverviewStats(snapshot: PlannerSnapshot) {
  return [
    { value: snapshot.projects.length, label: "Projects" },
    { value: snapshot.tasks.length, label: "Tasks" },
    { value: snapshot.habits.length, label: "Habits" },
    { value: snapshot.timeBlocks.length, label: "Blocks this week" }
  ];
}

export default function App() {
  const [initialState] = useState(() => {
    plannerStorage.purgeSeedTimeBlocks();
    return plannerStorage.loadStateForWeek(todayWeekStart);
  });
  const [weekStart, setWeekStart] = useState(todayWeekStart);
  const [library, setLibrary] = useState<PlannerLibraryData>(initialState.library);
  const [timeBlocks, setTimeBlocks] = useState<TimeBlock[]>(initialState.timeBlocks);
  const [isPending, startTransition] = useTransition();
  const [timeBlockModal, setTimeBlockModal] = useState<TimeBlockModalState>({
    open: false,
    mode: "create",
    editingTimeBlock: null,
    initialValues: null,
    createMetadata: null
  });
  const [libraryModal, setLibraryModal] = useState<LibraryModalState>({
    open: false,
    mode: "create",
    entityType: "project",
    editingItem: null
  });

  useEffect(() => {
    setTimeBlocks(plannerStorage.loadWeekTimeBlocks(weekStart, library));
  }, [weekStart]);

  const snapshot: PlannerSnapshot = {
    ...library,
    timeBlocks
  };
  const isCurrentWeek = isSameCalendarDay(weekStart, todayWeekStart);
  const weekLabel = formatWeekRange(weekStart);
  const overviewStats = getOverviewStats(snapshot);

  function closeAllModals() {
    setTimeBlockModal({
      open: false,
      mode: "create",
      editingTimeBlock: null,
      initialValues: null,
      createMetadata: null
    });
    setLibraryModal((current) => ({ ...current, open: false, editingItem: null }));
  }

  function persistLibrary(nextLibrary: PlannerLibraryData) {
    const sortedLibrary = sortLibraryData(nextLibrary);
    setLibrary(sortedLibrary);
    plannerStorage.saveLibrary(sortedLibrary);
  }

  function persistTimeBlocks(nextTimeBlocks: TimeBlock[]) {
    setTimeBlocks(nextTimeBlocks);
    plannerStorage.saveWeekTimeBlocks(weekStart, nextTimeBlocks);
  }

  function removeLinkedTimeBlocks(itemId: string) {
    plannerStorage.removeLinkedTimeBlocks(itemId);
    setTimeBlocks((current) => current.filter((timeBlock) => !isTimeBlockLinkedTo(timeBlock, itemId)));
  }

  function moveWeek(direction: -1 | 1) {
    closeAllModals();
    startTransition(() => {
      setWeekStart((currentWeek) => addWeeks(currentWeek, direction));
    });
  }

  function jumpToCurrentWeek() {
    closeAllModals();
    startTransition(() => {
      setWeekStart(todayWeekStart);
    });
  }

  function openCreateTimeBlockModal() {
    setTimeBlockModal({
      open: true,
      mode: "create",
      editingTimeBlock: null,
      initialValues: null,
      createMetadata: null
    });
  }

  function openEditTimeBlockModal(timeBlock: TimeBlock) {
    setTimeBlockModal({
      open: true,
      mode: "edit",
      editingTimeBlock: timeBlock,
      initialValues: null,
      createMetadata: null
    });
  }

  function openScheduledTimeBlockModal(preset: TimeBlockCreatePreset) {
    setTimeBlockModal({
      open: true,
      mode: "create",
      editingTimeBlock: null,
      initialValues: preset.values,
      createMetadata: preset.metadata
    });
  }

  function closeTimeBlockModal() {
    setTimeBlockModal((current) => ({
      ...current,
      open: false,
      editingTimeBlock: null,
      initialValues: null,
      createMetadata: null
    }));
  }

  function handleSaveTimeBlock(timeBlock: TimeBlock) {
    const timeBlocks =
      timeBlockModal.mode === "edit"
        ? snapshot.timeBlocks.map((currentBlock) => (currentBlock.id === timeBlock.id ? timeBlock : currentBlock))
        : [...snapshot.timeBlocks, timeBlock];

    persistTimeBlocks(sortTimeBlocks(timeBlocks));
    closeTimeBlockModal();
  }

  function handleDeleteTimeBlock(timeBlockId: string) {
    persistTimeBlocks(snapshot.timeBlocks.filter((timeBlock) => timeBlock.id !== timeBlockId));
    closeTimeBlockModal();
  }

  function openCreateLibraryItemModal(entityType: LibraryEntityType) {
    setLibraryModal({
      open: true,
      mode: "create",
      entityType,
      editingItem: null
    });
  }

  function openEditLibraryItemModal(entityType: LibraryEntityType, editingItem: LibraryItem) {
    setLibraryModal({
      open: true,
      mode: "edit",
      entityType,
      editingItem
    });
  }

  function closeLibraryModal() {
    setLibraryModal((current) => ({ ...current, open: false, editingItem: null }));
  }

  function handleSaveLibraryItem(entityType: LibraryEntityType, item: LibraryItem) {
    switch (entityType) {
      case "project": {
        const project = item as Project;
        const projects =
          libraryModal.mode === "edit"
            ? library.projects.map((currentProject) => (currentProject.id === project.id ? project : currentProject))
            : [...library.projects, project];

        persistLibrary({ ...library, projects });
        break;
      }
      case "task": {
        const task = item as Task;
        const tasks =
          libraryModal.mode === "edit"
            ? library.tasks.map((currentTask) => (currentTask.id === task.id ? task : currentTask))
            : [...library.tasks, task];

        persistLibrary({ ...library, tasks });
        break;
      }
      case "habit": {
        const habit = item as Habit;
        const habits =
          libraryModal.mode === "edit"
            ? library.habits.map((currentHabit) => (currentHabit.id === habit.id ? habit : currentHabit))
            : [...library.habits, habit];

        persistLibrary({ ...library, habits });
        break;
      }
      case "commitment": {
        const commitment = item as Commitment;
        const commitments =
          libraryModal.mode === "edit"
            ? library.commitments.map((currentCommitment) =>
                currentCommitment.id === commitment.id ? commitment : currentCommitment
              )
            : [...library.commitments, commitment];

        persistLibrary({ ...library, commitments });
        break;
      }
    }

    closeLibraryModal();
  }

  function handleDeleteLibraryItem(entityType: LibraryEntityType, itemId: string) {
    switch (entityType) {
      case "project": {
        const blocker = getProjectDeletionBlocker(itemId, library.tasks);

        if (blocker) {
          return;
        }

        persistLibrary({
          ...library,
          projects: library.projects.filter((project) => project.id !== itemId)
        });
        break;
      }
      case "task":
        persistLibrary({
          ...library,
          tasks: library.tasks.filter((task) => task.id !== itemId)
        });
        break;
      case "habit":
        persistLibrary({
          ...library,
          habits: library.habits.filter((habit) => habit.id !== itemId)
        });
        break;
      case "commitment":
        persistLibrary({
          ...library,
          commitments: library.commitments.filter((commitment) => commitment.id !== itemId)
        });
        break;
    }

    removeLinkedTimeBlocks(itemId);

    closeLibraryModal();
  }

  function handleScheduleTask(task: Task) {
    closeLibraryModal();
    openScheduledTimeBlockModal(createTaskSchedulePreset(task, weekStart));
  }

  function handleScheduleHabit(habit: Habit) {
    closeLibraryModal();
    openScheduledTimeBlockModal(createHabitSchedulePreset(habit, weekStart));
  }

  function handleScheduleCommitment(commitment: Commitment) {
    closeLibraryModal();
    openScheduledTimeBlockModal(createCommitmentSchedulePreset(commitment, weekStart));
  }

  return (
    <>
      <AppShell
        header={
          <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-2xl">
              <span className="eyebrow-chip inline-flex rounded-full px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.22em]">
                Tempo Planner
              </span>
              <h1 className="display-title mt-4 text-3xl leading-tight sm:text-4xl">
                Plan your week with calm intent.
              </h1>
              <p className="muted-copy mt-3 max-w-xl text-sm leading-6">
                Keep projects, tasks, habits, and commitments in one library, then block out the week they
                need to fit inside.
              </p>

              <div className="mt-6 flex flex-wrap gap-2.5">
                {overviewStats.map((stat) => (
                  <div
                    key={stat.label}
                    className="flex items-baseline gap-1.5 rounded-2xl border border-[color:var(--line)] bg-white/70 px-3.5 py-2"
                  >
                    <span className="display-title text-lg leading-none text-slate-900">{stat.value}</span>
                    <span className="muted-copy text-[0.7rem] font-semibold uppercase tracking-[0.12em]">
                      {stat.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <WeekNavigator
              isCurrentWeek={isCurrentWeek}
              isPending={isPending}
              rangeLabel={weekLabel}
              onCurrent={jumpToCurrentWeek}
              onNext={() => moveWeek(1)}
              onPrevious={() => moveWeek(-1)}
            />
          </div>
        }
        sidebar={
          <SidebarPanel
            onCreateItem={openCreateLibraryItemModal}
            onEditCommitment={(commitment) => openEditLibraryItemModal("commitment", commitment)}
            onEditHabit={(habit) => openEditLibraryItemModal("habit", habit)}
            onEditProject={(project) => openEditLibraryItemModal("project", project)}
            onEditTask={(task) => openEditLibraryItemModal("task", task)}
            onScheduleCommitment={handleScheduleCommitment}
            onScheduleHabit={handleScheduleHabit}
            onScheduleTask={handleScheduleTask}
            snapshot={snapshot}
          />
        }
      >
        <WeeklyCalendar
          onAddTimeBlock={openCreateTimeBlockModal}
          onEditTimeBlock={openEditTimeBlockModal}
          projects={snapshot.projects}
          timeBlocks={snapshot.timeBlocks}
          weekStart={weekStart}
        />
      </AppShell>

      <TimeBlockModal
        editingTimeBlock={timeBlockModal.editingTimeBlock}
        createMetadata={timeBlockModal.createMetadata}
        initialValues={timeBlockModal.initialValues}
        mode={timeBlockModal.mode}
        onClose={closeTimeBlockModal}
        onDelete={handleDeleteTimeBlock}
        onSave={handleSaveTimeBlock}
        open={timeBlockModal.open}
        timeBlocks={snapshot.timeBlocks}
        weekStart={weekStart}
      />

      <LibraryItemModal
        editingItem={libraryModal.editingItem}
        entityType={libraryModal.entityType}
        library={library}
        mode={libraryModal.mode}
        onClose={closeLibraryModal}
        onDelete={handleDeleteLibraryItem}
        onSave={handleSaveLibraryItem}
        open={libraryModal.open}
      />
    </>
  );
}
