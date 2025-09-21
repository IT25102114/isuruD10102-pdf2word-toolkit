import React from 'react';
import { ArrowRight } from 'lucide-react';
import { PDFTool } from '../types';

interface ToolCardProps {
  tool: PDFTool;
  icon: React.ElementType;
  onClick: () => void;
}

export default function ToolCard({ tool, icon: Icon, onClick }: ToolCardProps) {
  return (
    <div 
      onClick={onClick}
      className="group relative overflow-hidden rounded-2xl bg-gray-800/50 border border-gray-700/50 p-6 hover:bg-gray-800/70 transition-all duration-300 cursor-pointer hover:scale-[1.02] hover:border-gray-600/50"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-transparent to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      
      <div className="relative">
        <div className="flex items-center justify-between mb-4">
          <div className="p-3 rounded-xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 border border-blue-500/20">
            <Icon className="h-6 w-6 text-blue-400" />
          </div>
          <ArrowRight className="h-5 w-5 text-gray-400 group-hover:text-blue-400 group-hover:translate-x-1 transition-all duration-200" />
        </div>
        
        <h3 className="text-lg font-semibold text-white mb-2 group-hover:text-blue-400 transition-colors">
          {tool.name}
        </h3>
        
        <p className="text-gray-400 text-sm mb-4 leading-relaxed">
          {tool.description}
        </p>
        
        <div className="flex flex-wrap gap-2">
          {tool.features.slice(0, 2).map((feature, index) => (
            <span
              key={index}
              className="inline-flex items-center rounded-full bg-gray-700/50 px-3 py-1 text-xs font-medium text-gray-300 border border-gray-600/50"
            >
              {feature}
            </span>
          ))}
          {tool.features.length > 2 && (
            <span className="inline-flex items-center rounded-full bg-blue-500/20 px-3 py-1 text-xs font-medium text-blue-400 border border-blue-500/30">
              +{tool.features.length - 2} more
            </span>
          )}
        </div>
      </div>
    </div>
  );
}