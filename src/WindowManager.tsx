import { useState, useRef, useCallback, useEffect } from 'react';
import { ThemeConfig } from './types';

export interface WindowState {
  id: string;
  title: string;
  x: number;
  y: number;
  width: number;
  height: number;
  zIndex: number;
  isMinimized: boolean;
  isMaximized: boolean;
  icon: string;
}

interface WindowFrameProps {
  win: WindowState;
  t: ThemeConfig;
  children: React.ReactNode;
  onClose: (id: string) => void;
  onMinimize: (id: string) => void;
  onMaximize: (id: string) => void;
  onFocus: (id: string) => void;
  onMove: (id: string, x: number, y: number) => void;
  onResize: (id: string, w: number, h: number) => void;
}

export function WindowFrame({ win, t, children, onClose, onMinimize, onMaximize, onFocus, onMove, onResize }: WindowFrameProps) {
  const dragRef = useRef<{ startX: number; startY: number; winX: number; winY: number } | null>(null);
  const resizeRef = useRef<{ startX: number; startY: number; startW: number; startH: number } | null>(null);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    onFocus(win.id);
    dragRef.current = { startX: e.clientX, startY: e.clientY, winX: win.x, winY: win.y };

    const handleMouseMove = (e: MouseEvent) => {
      if (!dragRef.current) return;
      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragRef.current.startY;
      onMove(win.id, dragRef.current.winX + dx, dragRef.current.winY + dy);
    };

    const handleMouseUp = () => {
      dragRef.current = null;
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  }, [win.id, win.x, win.y, onFocus, onMove]);

  const handleResizeMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onFocus(win.id);
    resizeRef.current = { startX: e.clientX, startY: e.clientY, startW: win.width, startH: win.height };

    const handleMouseMove = (e: MouseEvent) => {
      if (!resizeRef.current) return;
      const dw = e.clientX - resizeRef.current.startX;
      const dh = e.clientY - resizeRef.current.startY;
      onResize(win.id, Math.max(350, resizeRef.current.startW + dw), Math.max(200, resizeRef.current.startH + dh));
    };

    const handleMouseUp = () => {
      resizeRef.current = null;
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  }, [win.id, win.width, win.height, onFocus, onResize]);

  if (win.isMinimized) return null;

  const style: React.CSSProperties = win.isMaximized
    ? { position: 'absolute', top: 0, left: 0, width: '100%', height: 'calc(100% - 44px)', zIndex: win.zIndex }
    : { position: 'absolute', top: win.y, left: win.x, width: win.width, height: win.height, zIndex: win.zIndex };

  return (
    <div
      style={style}
      className={`flex flex-col rounded-lg overflow-hidden border ${t.border} shadow-2xl`}
      onClick={() => onFocus(win.id)}
    >
      {/* Titlebar */}
      <div
        className={`window-titlebar flex items-center justify-between px-3 py-1.5 ${t.bgHeader} border-b ${t.border} select-none shrink-0`}
        onMouseDown={handleMouseDown}
      >
        <div className="flex items-center gap-2">
          <span className="text-sm">{win.icon}</span>
          <span className={`text-xs font-bold ${t.primaryDim} truncate`}>{win.title}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <button onClick={(e) => { e.stopPropagation(); onMinimize(win.id); }} className="w-3 h-3 rounded-full bg-yellow-500 hover:bg-yellow-400 cursor-pointer transition-colors" title="Minimizza" />
          <button onClick={(e) => { e.stopPropagation(); onMaximize(win.id); }} className="w-3 h-3 rounded-full bg-green-500 hover:bg-green-400 cursor-pointer transition-colors" title="Massimizza" />
          <button onClick={(e) => { e.stopPropagation(); onClose(win.id); }} className="w-3 h-3 rounded-full bg-red-500 hover:bg-red-400 cursor-pointer transition-colors" title="Chiudi" />
        </div>
      </div>
      {/* Content */}
      <div className={`flex-1 overflow-auto ${t.bgApp} min-h-0`}>
        {children}
      </div>
      {/* Resize Handle */}
      {!win.isMaximized && (
        <div
          className="absolute bottom-0 right-0 w-4 h-4 cursor-se-resize"
          onMouseDown={handleResizeMouseDown}
        />
      )}
    </div>
  );
}

export function useWindowManager() {
  const [windows, setWindows] = useState<WindowState[]>([]);
  const maxZ = useRef(10);

  const openWindow = useCallback((id: string, title: string, icon: string, opts?: Partial<WindowState>) => {
    setWindows(prev => {
      const existing = prev.find(w => w.id === id);
      if (existing) {
        // Unminimize and focus
        return prev.map(w => w.id === id ? { ...w, isMinimized: false, zIndex: ++maxZ.current } : w);
      }
      const offset = prev.length * 30;
      return [...prev, {
        id, title, icon,
        x: 60 + offset, y: 30 + offset,
        width: opts?.width || 700, height: opts?.height || 450,
        zIndex: ++maxZ.current,
        isMinimized: false, isMaximized: false,
        ...opts
      }];
    });
  }, []);

  const closeWindow = useCallback((id: string) => {
    setWindows(prev => prev.filter(w => w.id !== id));
  }, []);

  const minimizeWindow = useCallback((id: string) => {
    setWindows(prev => prev.map(w => w.id === id ? { ...w, isMinimized: true } : w));
  }, []);

  const maximizeWindow = useCallback((id: string) => {
    setWindows(prev => prev.map(w => w.id === id ? { ...w, isMaximized: !w.isMaximized } : w));
  }, []);

  const focusWindow = useCallback((id: string) => {
    setWindows(prev => prev.map(w => w.id === id ? { ...w, zIndex: ++maxZ.current } : w));
  }, []);

  const moveWindow = useCallback((id: string, x: number, y: number) => {
    setWindows(prev => prev.map(w => w.id === id ? { ...w, x, y } : w));
  }, []);

  const resizeWindow = useCallback((id: string, width: number, height: number) => {
    setWindows(prev => prev.map(w => w.id === id ? { ...w, width, height } : w));
  }, []);

  return { windows, openWindow, closeWindow, minimizeWindow, maximizeWindow, focusWindow, moveWindow, resizeWindow };
}
