import { CodeBracketIcon } from "@heroicons/react/24/outline";

export default function TechyWorkerIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <div className={`${className} bg-gradient-to-br from-primary via-blue-500 to-secondary rounded-lg p-1 flex items-center justify-center`}>
      <CodeBracketIcon className="h-full w-full text-white" strokeWidth={2.5} />
    </div>
  );
}
