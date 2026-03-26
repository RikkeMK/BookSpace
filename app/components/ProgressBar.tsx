type ProgressBarProps = {
  currentStep: number;
  totalSteps: number;
};

export default function ProgressBar({
  currentStep,
  totalSteps,
}: ProgressBarProps) {
  return (
    <div
      className="grid gap-6"
      style={{ gridTemplateColumns: `repeat(${totalSteps}, minmax(0, 1fr))` }}
    >
      {Array.from({ length: totalSteps }, (_, i) => {
        const index = i + 1;
        const isActive = index === currentStep;
        return (
          <div
            key={index}
            className={`h-1  ${isActive ? "bg-primary-brown" : "bg-secondary-gray"}`}
          />
        );
      })}
    </div>
  );
}
