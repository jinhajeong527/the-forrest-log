"use client";

import { localDateKey, storedDateKey } from "@/lib/practice-date";
import { useState, useEffect, useActionState } from "react";
import Image from "next/image";
import { ListOrdered } from "lucide-react";
import { cn } from "@/lib/utils";
import { journalFieldClass, journalLabelClass } from "@/components/common/journal-form-styles";
import { ForrestButton } from "@/components/common/ForrestButton";
import { PanelHeader } from "@/components/common/PanelHeader";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { type ActionState } from "@/app/log/actions";
import { type Prop } from "@/lib/generated/prisma/client";
import { type FullLogEntry, type PoseOption } from "@/components/log/LogPageContainer";
import PosePicker from "@/components/log/PosePicker";
import SequencePicker, { type SequenceItem } from "@/components/log/SequencePicker";
import { PropSvg, PROP_LABELS, PROP_ORDER } from "@/components/log/PropSvg";
import { STAR_PATH } from "@/components/common/ConditionStars";

// ─── Star rating ──────────────────────────────────────────────────────────────

function StarRating({
  value,
  onChange,
}: {
  value: number | null;
  onChange: (v: number | null) => void;
}) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(value === n ? null : n)}
          aria-label={`${n} star${n === 1 ? "" : "s"}`}
          className="p-0.5 transition-opacity duration-150 hover:opacity-70"
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 22 22"
            className={cn(
              "transition-colors duration-200",
              n <= (value ?? 0)
                ? "fill-primary text-primary"
                : "fill-foreground/12 text-foreground/12"
            )}
            aria-hidden
          >
            <path d={STAR_PATH} />
          </svg>
        </button>
      ))}
    </div>
  );
}

// ─── Pose card placeholder ────────────────────────────────────────────────────

function PoseCardSlot({
  pose,
  onClick,
}: {
  pose: { name: string; imageUrl: string | null } | null;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={pose ? `Change peak pose: ${pose.name}` : "Select peak pose"}
      className={cn(
        journalFieldClass,
        "flex w-full items-center gap-3 p-2.5 text-left transition-colors hover:border-primary",
        !pose && "border-dashed"
      )}
    >
      {pose?.imageUrl && (
        <span className="relative h-16 w-12 shrink-0">
          <Image src={pose.imageUrl} alt="" fill unoptimized sizes="48px" className="object-contain" />
        </span>
      )}
      <span className="min-w-0 break-words font-semibold">
        {pose ? pose.name : "Select pose"}
        {pose && <span className="block text-sm font-normal text-primary">Change pose</span>}
      </span>
    </button>
  );
}

// ─── Main form ────────────────────────────────────────────────────────────────

interface PracticeLogFormProps {
  mode: "create" | "edit";
  action: (prevState: ActionState, formData: FormData) => Promise<ActionState>;
  poses: PoseOption[];
  defaultValues?: Partial<FullLogEntry>;
  /** Pre-fill the date field (YYYY-MM-DD). Used when creating from a selected calendar date. */
  initialDate?: string;
  onSuccess: () => void;
  onCancel: () => void;
}

export default function PracticeLogForm({
  mode,
  action,
  poses,
  defaultValues,
  initialDate,
  onSuccess,
  onCancel,
}: PracticeLogFormProps) {
  const [state, formAction, isPending] = useActionState(action, {});

  const [conditionBefore, setConditionBefore] = useState<number | null>(
    defaultValues?.conditionBefore ?? null
  );
  const [conditionAfter, setConditionAfter] = useState<number | null>(
    defaultValues?.conditionAfter ?? null
  );
  const [selectedProps, setSelectedProps] = useState<Prop[]>(
    defaultValues?.props ?? []
  );
  const [selectedPose, setSelectedPose] = useState<{
    id: string;
    name: string;
    imageUrl: string | null;
  } | null>(
    defaultValues?.peakPose && defaultValues.peakPoseId
      ? {
          id: defaultValues.peakPoseId,
          name: defaultValues.peakPose.name,
          imageUrl: defaultValues.peakPose.imageUrl ?? null,
        }
      : null
  );
  const [sequence, setSequence] = useState<SequenceItem[]>(
    defaultValues?.sequence?.map((s) => ({
      id: crypto.randomUUID(),
      poseId: s.poseId,
      name: s.name,
      imageUrl: s.imageUrl,
    })) ?? []
  );
  const [pickerOpen, setPickerOpen] = useState(false);
  const [sequencePickerOpen, setSequencePickerOpen] = useState(false);
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date>(() => {
    const dateStr =
      mode === "edit" && defaultValues?.date
        ? storedDateKey(defaultValues.date)
        : (initialDate ?? localDateKey(new Date()));
    return new Date(dateStr + "T00:00:00");
  });

  useEffect(() => {
    if (state.success) onSuccess();
  }, [state.success, onSuccess]);

  function toggleProp(prop: Prop) {
    setSelectedProps((prev) =>
      prev.includes(prop) ? prev.filter((p) => p !== prop) : [...prev, prop]
    );
  }

  return (
    <>
      <PosePicker
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        poses={poses}
        onSelect={(pose) => {
          setSelectedPose(pose);
          setPickerOpen(false);
        }}
      />
      <SequencePicker
        open={sequencePickerOpen}
        onOpenChange={setSequencePickerOpen}
        poses={poses}
        initialSequence={sequence}
        onSave={setSequence}
      />

      <form action={formAction} className="flex flex-col h-full">
        {/* Panel header */}
        <PanelHeader
          left={
            <span className="inline-flex items-center px-3 py-1 border border-transparent text-xs text-muted-foreground">
              {mode === "create" ? "New Log" : "Edit Log"}
            </span>
          }
          right={
            <button
              type="button"
              onClick={onCancel}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              ✕
            </button>
          }
        />

        {/* Form body — scrollable */}
        <div className="flex-1 overflow-y-auto scrollbar-none px-4 py-6 sm:px-8">
          {/* Hidden inputs */}
          {mode === "edit" && defaultValues?.id && (
            <input type="hidden" name="id" value={defaultValues.id} />
          )}
          {conditionBefore !== null && (
            <input type="hidden" name="conditionBefore" value={conditionBefore} />
          )}
          {conditionAfter !== null && (
            <input type="hidden" name="conditionAfter" value={conditionAfter} />
          )}
          {selectedProps.map((prop) => (
            <input key={prop} type="hidden" name="props" value={prop} />
          ))}
          {selectedPose && (
            <input type="hidden" name="peakPoseId" value={selectedPose.id} />
          )}
          {sequence.length > 0 && (
            <input
              type="hidden"
              name="sequence"
              value={JSON.stringify(
                sequence.map((s, i) => ({ poseId: s.poseId, order: i + 1 }))
              )}
            />
          )}

          <div className="flex flex-col gap-6">
            {/* Date */}
            <div className="flex flex-col gap-1">
              <label className={journalLabelClass}>
                Date
              </label>
              <input type="hidden" name="date" value={localDateKey(selectedDate)} />
              <Popover open={datePickerOpen} onOpenChange={setDatePickerOpen}>
                <PopoverTrigger asChild>
                  <button
                    type="button"
                    className={cn(journalFieldClass, "min-h-10 text-left")}
                  >
                    {selectedDate.toLocaleDateString("en-US", {
                      month: "long",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={(date) => {
                      if (date) {
                        setSelectedDate(date);
                        setDatePickerOpen(false);
                      }
                    }}
                    autoFocus
                  />
                </PopoverContent>
              </Popover>
              {state.errors?.date && (
                <p className="text-xs text-destructive">{state.errors.date[0]}</p>
              )}
            </div>

            {/* Theme */}
            <div className="flex flex-col gap-1">
              <label className={journalLabelClass}>
                Class Theme
              </label>
              <input
                type="text"
                name="theme"
                placeholder="e.g. Deepening Backbends"
                defaultValue={defaultValues?.theme ?? ""}
                className={cn(journalFieldClass, "h-10 placeholder:text-muted-foreground")}
              />
            </div>

            <div className="flex flex-col gap-1">
              <span className={journalLabelClass}>Peak Pose</span>
              <PoseCardSlot pose={selectedPose} onClick={() => setPickerOpen(true)} />
            </div>

            {/* Props */}
            <div className="flex flex-col gap-3">
              <label className={journalLabelClass}>
                Props
              </label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {PROP_ORDER.map((prop) => {
                  const isSelected = selectedProps.includes(prop);
                  return (
                    <button
                      key={prop}
                      type="button"
                      onClick={() => toggleProp(prop)}
                      aria-label={PROP_LABELS[prop]}
                      aria-pressed={isSelected}
                      className={cn(
                        "flex min-w-0 flex-col items-center gap-1 rounded-lg border px-2 py-1.5 text-[#60391d] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                        isSelected ? "border-primary bg-[#ffe6ba]" : "border-border bg-[#fff7e9] hover:border-primary/60"
                      )}
                    >
                      <PropSvg prop={prop} />
                      <span className="text-center text-xs font-medium">
                        {PROP_LABELS[prop]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Condition Before */}
            <div className="flex flex-col gap-2">
              <label className={journalLabelClass}>
                Condition Before
              </label>
              <StarRating value={conditionBefore} onChange={setConditionBefore} />
            </div>

            {/* Condition After */}
            <div className="flex flex-col gap-2">
              <label className={journalLabelClass}>
                Condition After
              </label>
              <StarRating value={conditionAfter} onChange={setConditionAfter} />
            </div>

            {/* Notes */}
            <div className="flex flex-col gap-1">
              <label className={journalLabelClass}>
                Notes
              </label>
              <textarea
                name="notes"
                rows={4}
                placeholder="Reflections on today's practice..."
                defaultValue={defaultValues?.notes ?? ""}
                className={cn(journalFieldClass, "resize-y py-2 placeholder:text-muted-foreground")}
              />
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-1">
            <span className={journalLabelClass}>Practice Sequence</span>
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={() => setSequencePickerOpen(true)}
              className={cn(
                journalFieldClass,
                "flex w-full items-center gap-3 py-2.5 text-left transition-colors hover:border-primary"
              )}
            >
              <ListOrdered aria-hidden="true" className="size-5 shrink-0 text-primary" />
              <span className="min-w-0">
                <span className="block font-semibold">
                  {sequence.length > 0 ? "Edit sequence" : "Add poses"}
                </span>
                <span className="block text-sm text-muted-foreground">
                  {sequence.length > 0
                    ? `${sequence.length} ${sequence.length === 1 ? "pose" : "poses"} · Add or reorder poses`
                    : "Record the poses you practiced, in order"}
                </span>
              </span>
            </button>
          </div>

          {state.message && (
            <p className="mt-4 text-sm text-destructive">{state.message}</p>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 px-4 py-5 sm:px-8 border-t border-foreground/10">
          <ForrestButton type="submit" disabled={isPending} className="rounded-lg font-semibold">
            {isPending
              ? mode === "create"
                ? "Saving..."
                : "Updating..."
              : mode === "create"
                ? "Save Log"
                : "Update Log"}
          </ForrestButton>
        </div>
      </form>
    </>
  );
}
