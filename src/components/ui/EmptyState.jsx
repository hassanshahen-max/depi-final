import { SearchX } from 'lucide-react';

export default function EmptyState({ icon: Icon = SearchX, title = 'No results found', description = 'Try adjusting your search or filters', action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
        <Icon className="w-8 h-8 text-gray-400" />
      </div>
      <h3 className="text-lg font-semibold text-gray-900 mb-1">{title}</h3>
      <p className="text-sm text-gray-500 text-center max-w-md">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
