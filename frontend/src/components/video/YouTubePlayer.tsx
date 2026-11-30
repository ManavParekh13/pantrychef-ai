'use client';

import React, { useState } from 'react';
import { Youtube, Play, ExternalLink, Clock, Eye } from 'lucide-react';
import { YouTubeVideo } from '../../types';

interface YouTubePlayerProps {
  videos: YouTubeVideo[];
  recipeTitle: string;
}

export const YouTubePlayer: React.FC<YouTubePlayerProps> = ({ videos, recipeTitle }) => {
  const [selectedVideo, setSelectedVideo] = useState<YouTubeVideo | null>(videos[0] || null);

  if (!videos || videos.length === 0) return null;

  return (
    <div className="rounded-3xl bg-white border border-slate-200/80 p-6 shadow-sm">
      {/* Section Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-600 flex items-center justify-center">
            <Youtube className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-base text-slate-900">Watch & Learn</h3>
            <p className="text-xs text-slate-500">Curated cooking video tutorials for {recipeTitle}</p>
          </div>
        </div>

        <a
          href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`${recipeTitle} recipe tutorial`)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-bold text-rose-600 hover:text-rose-700 flex items-center gap-1 hover:underline"
        >
          <span>More on YouTube</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>

      {/* Video Cards Grid */}
      <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
        {videos.map((vid) => {
          const isCurrent = selectedVideo?.id === vid.id;

          return (
            <div
              key={vid.id}
              onClick={() => setSelectedVideo(vid)}
              className={`group cursor-pointer rounded-2xl border transition-all overflow-hidden bg-slate-50 hover:shadow-md ${
                isCurrent ? 'ring-2 ring-rose-500 border-rose-300' : 'border-slate-200/70 hover:border-slate-300'
              }`}
            >
              {/* Thumbnail Container */}
              <div className="relative aspect-video w-full bg-slate-900 overflow-hidden">
                <img
                  src={vid.thumbnailUrl}
                  alt={vid.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-90 group-hover:opacity-100"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex items-center justify-center">
                  <div className="w-12 h-12 rounded-full bg-rose-600/90 text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                    <Play className="w-5 h-5 fill-current ml-0.5" />
                  </div>
                </div>

                {/* Duration Badge */}
                <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-black/80 text-white text-[10px] font-bold font-mono">
                  {vid.duration}
                </div>
              </div>

              {/* Video Info */}
              <div className="p-3.5">
                <h4 className="font-bold text-xs text-slate-900 line-clamp-2 leading-snug group-hover:text-rose-600 transition-colors">
                  {vid.title}
                </h4>
                <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
                  <span className="font-semibold text-slate-700">{vid.channelTitle}</span>
                  {vid.views && (
                    <span className="flex items-center gap-1 text-[10px]">
                      <Eye className="w-3 h-3" />
                      {vid.views}
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
