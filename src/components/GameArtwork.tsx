import { useState } from 'react';
import { BookOpen, Brain, Calculator, Code2, FlaskConical, Puzzle } from 'lucide-react';
import { GameId } from '../lib/types';

interface GameArtworkProps {
  gameId: GameId;
  src: string;
  alt: string;
  className?: string;
}

const FALLBACK_STYLES: Record<GameId, { bg: string; icon: typeof Calculator }> = {
  'math-master': { bg: 'from-blue-500 to-cyan-400', icon: Calculator },
  'memory-match': { bg: 'from-purple-500 to-indigo-500', icon: Brain },
  'logic-quest': { bg: 'from-emerald-500 to-teal-400', icon: Puzzle },
  'word-wizard': { bg: 'from-pink-500 to-orange-400', icon: BookOpen },
  'code-breaker': { bg: 'from-cyan-600 to-blue-600', icon: Code2 },
  'science-explorer': { bg: 'from-orange-500 to-amber-400', icon: FlaskConical },
};

export default function GameArtwork({ gameId, src, alt, className = '' }: GameArtworkProps) {
  const [failed, setFailed] = useState(false);
  const fallback = FALLBACK_STYLES[gameId];
  const Icon = fallback.icon;

  if (failed) {
    return (
      <div
        className={`flex items-center justify-center bg-gradient-to-br ${fallback.bg} text-white ${className}`}
        role="img"
        aria-label={alt}
      >
        <Icon className="h-14 w-14 opacity-90" strokeWidth={2.2} />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}
