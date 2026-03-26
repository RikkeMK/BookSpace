type ProgressBarProps = {
  currentStep: number;
  totalSteps: number;
};

export default function ProgressBar({
  currentStep,
  totalSteps,
}: ProgressBarProps) {
  return (
    <div className="grid grid-cols-5 gap-6">
      {Array.from({ length: totalSteps }, (_, i) => {
        const index = i + 1;
        const isActive = index === currentStep;
        return (
          <div
            key={index}
            className={`h-1  ${isActive ? "bg-black" : "bg-gray-200"}`}
          />
        );
      })}
    </div>
  );
}
