import { useEffect, useState, useTransition } from "react";

import { AppShell } from "./components/AppShell";
import { LibraryItemModal } from "./components/LibraryItemModal";
import { SidebarPanel } from "./components/SidebarPanel";
import { TimeBlockModal } from "./components/TimeBlockModal";
import { WeekNavigator } from "./components/WeekNavigator";
import { WeeklyCalendar } from "./components/WeeklyCalendar";
import { addWeeks, formatWeekRange, getStartOfWeek, isSameCalendarDay } from "./lib/date";
import { getProjectDeletionBlocker, sortLibraryData } from "./lib/library";
import { plannerStorage } from "./lib/plannerStorage";
import { sortTimeBlocks } from "./lib/timeBlocks";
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
}

interface LibraryModalState {
  open: boolean;
  mode: "create" | "edit";
  entityType: LibraryEntityType;
  editingItem: LibraryItem | null;
}

function getOverviewChips(snapshot: PlannerSnapshot) {
  return [
    `${snapshot.projects.length} projects`,
    `${snapshot.tasks.length} tasks`,
    `${snapshot.habits.length} habits`,
    `${snapshot.timeBlocks.length} scheduled blocks`,
    "Storage adapter ready for local or Supabase later"
  ];
}

export default function App() {
  const [initialState] = useState(() => plannerStorage.loadStateForWeek(todayWeekStart));
  const [weekStart, setWeekStart] = useState(todayWeekStart);
  const [library, setLibrary] = useState<PlannerLibraryData>(initialState.library);
  const [timeBlocks, setTimeBlocks] = useState<TimeBlock[]>(initialState.timeBlocks);
  const [isPending, startTransition] = useTransition();
  const [timeBlockModal, setTimeBlockModal] = useState<TimeBlockModalState>({
    open: false,
    mode: "create",
    editingTimeBlock: null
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
  const overviewChips = getOverviewChips(snapshot);

  function closeAllModals() {
    setTimeBlockModal({ open: false, mode: "create", editingTimeBlock: null });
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
    setTimeBlockModal({ open: true, mode: "create", editingTimeBlock: null });
  }

  function openEditTimeBlockModal(timeBlock: TimeBlock) {
    setTimeBlockModal({ open: true, mode: "edit", editingTimeBlock: timeBlock });
  }

  function closeTimeBlockModal() {
    setTimeBlockModal((current) => ({ ...current, open: false, editingTimeBlock: null }));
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

    closeLibraryModal();
  }

  return (
    <>
      <AppShell
        header={
          <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-3xl">
              <span className="eyebrow-chip inline-flex rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.22em]">
                Planner foundation
              </span>
              <h1 className="display-title mt-4 text-4xl leading-tight sm:text-5xl">
                One calm place for projects, habits, commitments, and the week they need to fit inside.
              </h1>
              <p className="muted-copy mt-4 max-w-2xl text-sm leading-6 sm:text-base">
                The foundation is now interactive: you can add, adjust, and remove blocks while keeping the
                week-level planning model intentionally simple.
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                {overviewChips.map((chip) => (
                  <span
                    key={chip}
                    className="rounded-full bg-white/75 px-3 py-1.5 text-xs font-semibold tracking-[0.08em] text-slate-700"
                  >
                    {chip}
                  </span>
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
