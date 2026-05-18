import React from 'react';
import { Loader2 } from 'lucide-react';

interface SpinnerProps {
  text?: string;
}

const Spinner: React.FC<SpinnerProps> = ({ text = 'Loading...' }) => (
  <div className="flex flex-col items-center justify-center gap-3 py-16 text-gray-400">
    <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
    <p className="text-sm">{text}</p>
  </div>
);

export default Spinner;
