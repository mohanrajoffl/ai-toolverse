import React, { useState } from 'react';
import { Bookmark, Check, ExternalLink } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import type { AiTool } from '../types/index.ts';
import { Button } from './ui/primitives.tsx';

export function ToolLogo({
  tool,
  size = 'md',
}: {
  tool: Pick<AiTool, 'name' | 'logoUrl' | 'logoGlyph' | 'accentColor'>;
  size?: 'sm' | 'md' | 'lg';
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const sizeClass =
    size === 'lg'
      ? 'h-14 w-14 text-lg rounded-xl'
      : size === 'sm'
        ? 'h-9 w-9 text-xs rounded-lg'
        : 'h-11 w-11 text-sm rounded-xl';

  if (tool.logoUrl && !imgFailed) {
    return (
      <img
        src={tool.logoUrl}
        alt={`${tool.name} logo`}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`${sizeClass} object-cover border border-slate-200 dark:border-slate-800 shrink-0 bg-white dark:bg-slate-900`}
      />
    );
  }

  return (
    <div
      className={`${sizeClass} flex items-center justify-center font-display font-bold tracking-tight shrink-0 border border-slate-200/80 dark:border-slate-700/70`}
      style={{
        backgroundColor: `${tool.accentColor}1A`,
        color: tool.accentColor,
      }}
      aria-hidden="true"
    >
      {tool.logoGlyph}
    </div>
  );
}

export function ToolCard({ tool }: { tool: AiTool }) {
  const { navigate, dashboard, toggleFavouriteItem } = useApp();
  const isFavourited = dashboard?.favouriteToolSlugs.includes(tool.slug) ?? false;
  const isCompleted = dashboard?.completedToolSlugs.includes(tool.slug) ?? false;

  return (
    <article className="group flex flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#10131C] p-5 transition-colors hover:border-slate-300 dark:hover:border-slate-700">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <ToolLogo tool={tool} />
            <div className="min-w-0">
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white truncate">
                {tool.name}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {tool.developer}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => toggleFavouriteItem('tool', tool.slug)}
            aria-label={isFavourited ? `Remove ${tool.name} from favourites` : `Save ${tool.name} to favourites`}
            className={
              isFavourited
                ? 'inline-flex h-9 w-9 items-center justify-center rounded-lg border border-sky-500/40 bg-sky-500/10 text-sky-600 dark:text-sky-400 shrink-0 cursor-pointer transition-colors'
                : 'inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white shrink-0 cursor-pointer transition-colors'
            }
          >
            <Bookmark className="h-4 w-4" fill={isFavourited ? 'currentColor' : 'none'} />
          </button>
        </div>

        {/* Clean unboxed metadata per Zero-Pill Discipline */}
        <div className="mt-3.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
          <span>{tool.categoryName}</span>
          <span aria-hidden="true">·</span>
          <span>{tool.difficulty}</span>
          <span aria-hidden="true">·</span>
          <span>{tool.pricing}</span>
          {isCompleted && (
            <>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
                <Check className="h-3 w-3" /> Completed
              </span>
            </>
          )}
        </div>

        <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300 line-clamp-2">
          {tool.shortDescription}
        </p>

        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
          <span className="font-medium text-slate-700 dark:text-slate-300">Main use:</span> {tool.mainUseCase}
        </p>
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 pt-4 border-t border-slate-100 dark:border-slate-800/80">
        <a
          href={tool.websiteUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
        >
          <span>Official Site</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => navigate(`/tools/${tool.slug}`)}
        >
          Learn More
        </Button>
      </div>
    </article>
  );
}
