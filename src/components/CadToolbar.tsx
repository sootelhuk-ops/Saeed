import React, { useState, useEffect, useRef } from 'react';
import {
  MousePointer,
  Minus,
  Square,
  Circle as CircleIcon,
  Ruler,
  Type,
  Stamp,
  PenTool,
  Image as ImageIcon,
  RotateCcw,
  RotateCw,
  Trash2,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Grid,
  Magnet,
  PlusCircle,
  FileSpreadsheet,
  Download,
  Printer,
  Compass,
  Zap,
  ChevronDown,
  Layers,
  Sparkles,
  Eye,
  Check,
  X,
  Wrench,
  Cable,
  Shapes,
  Plus,
} from 'lucide-react';
import { CadTool, CustomTool, WorkOrderData, CanvasElement } from '../types';

interface CadToolbarProps {
  activeTool: CadTool;
  setActiveTool: (tool: CadTool) => void;
  orthoMode: boolean;
  setOrthoMode: (enabled: boolean | ((prev: boolean) => boolean)) => void;
  snapToGrid: boolean;
  setSnapToGrid: (enabled: boolean | ((prev: boolean) => boolean)) => void;
  showGrid: boolean;
  setShowGrid: (enabled: boolean | ((prev: boolean) => boolean)) => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onDeleteSelected: () => void;
  selectedElementId: string | null;
  selectedElement?: CanvasElement | null;
  onQuickLengthen?: (delta: number) => void;
  zoom: number;
  setZoom: (zoom: number | ((prev: number) => number)) => void;
  customTools: CustomTool[];
  onOpenCustomToolModal: () => void;
  onOpenSignatureModal: () => void;
  onOpenImageUpload: () => void;
  onOpenWorkOrderModal: () => void;
  onExportPdf: () => void;
  onExportPng: () => void;
  onPrint: () => void;
  onLoadTemplate1?: () => void;
  onLoadTemplate2?: () => void;
  onAutoCalculateLengths?: () => void;
  onOpenReferenceModal?: () => void;
}

export const CadToolbar: React.FC<CadToolbarProps> = ({
  activeTool,
  setActiveTool,
  orthoMode,
  setOrthoMode,
  snapToGrid,
  setSnapToGrid,
  showGrid,
  setShowGrid,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onDeleteSelected,
  selectedElementId,
  selectedElement,
  onQuickLengthen,
  zoom,
  setZoom,
  customTools,
  onOpenCustomToolModal,
  onOpenSignatureModal,
  onOpenImageUpload,
  onOpenWorkOrderModal,
  onExportPdf,
  onExportPng,
  onPrint,
  onLoadTemplate1,
  onLoadTemplate2,
  onAutoCalculateLengths,
  onOpenReferenceModal,
}) => {
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const toolbarRef = useRef<HTMLDivElement | null>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (toolbarRef.current && !toolbarRef.current.contains(event.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleMenu = (menuKey: string) => {
    setOpenMenu((prev) => (prev === menuKey ? null : menuKey));
  };

  const handleSelectTool = (tool: CadTool) => {
    setActiveTool(tool);
    setOpenMenu(null);
  };

  // Helper to get active tool display name
  const getToolDisplayName = (tool: CadTool) => {
    switch (tool) {
      case 'select':
        return 'اختيار وتحريك';
      case 'cable_as':
        return 'كيبل أسفلت {AS}';
      case 'cable_ng':
        return 'كيبل ترابي {NG}';
      case 'cable_t':
        return 'كيبل بلاط {T}';
      case 'line':
        return 'خط عادي';
      case 'rect':
        return 'مستطيل / غرفة';
      case 'circle':
        return 'دائرة / منهل';
      case 'dimension':
        return 'أداة قياس بُعد';
      case 'text':
        return 'نص حر';
      case 'sp':
        return 'نقطة خدمة SP';
      case 'substation':
        return 'محطة تحويل C (مثلثية)';
      case 'substation_cross':
        return 'محطة كابينة (بخطين عكسيين ⤫)';
      case 'joint':
        return 'لحام / مفصل';
      case 'north':
        return 'سهم الشمال';
      default: {
        const ct = customTools.find((t) => t.id === tool);
        return ct ? ct.name : 'أداة مخصصة';
      }
    }
  };

  return (
    <header
      ref={toolbarRef}
      className="sticky top-0 z-50 w-full flex-shrink-0 bg-slate-900 text-slate-100 border-b border-slate-800 shadow-md flex items-center justify-between px-3 h-11 text-xs select-none gap-2 font-['Cairo',sans-serif] flex-nowrap overflow-x-auto"
      style={{ scrollbarWidth: 'none' }}
    >
      {/* Right side: Excel-like Single Row Categorized Menus */}
      <div className="flex items-center gap-1.5 flex-nowrap shrink-0">
        {/* Brand / Logo Mini */}
        <div className="flex items-center gap-2 pl-2 border-l border-slate-700 ml-1 shrink-0">
          <div className="w-6 h-6 rounded bg-[#107c41] flex items-center justify-center font-black text-white text-xs shadow-xs font-mono">
            X
          </div>
          <span className="font-bold text-slate-200 hidden lg:inline text-xs">كروكي CAD</span>
        </div>

        {/* Quick Undo / Redo in Excel style */}
        <div className="flex items-center gap-0.5 pl-1.5 border-l border-slate-700 shrink-0">
          <button
            onClick={onUndo}
            disabled={!canUndo}
            className={`p-1.5 rounded hover:bg-slate-800 transition-colors ${
              canUndo ? 'text-slate-300 hover:text-white' : 'text-slate-600 cursor-not-allowed'
            }`}
            title="تراجع (Ctrl+Z)"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onRedo}
            disabled={!canRedo}
            className={`p-1.5 rounded hover:bg-slate-800 transition-colors ${
              canRedo ? 'text-slate-300 hover:text-white' : 'text-slate-600 cursor-not-allowed'
            }`}
            title="إعادة (Ctrl+Y)"
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* 1. قائمة أمر العمل والبيانات */}
        <div className="relative">
          <button
            onClick={() => toggleMenu('work_order')}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg font-bold transition-all ${
              openMenu === 'work_order'
                ? 'bg-orange-600 text-white shadow-xs'
                : 'bg-slate-800 hover:bg-slate-700 text-orange-400 border border-slate-700'
            }`}
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>أمر العمل والبيانات</span>
            <ChevronDown className="w-3 h-3 text-slate-400" />
          </button>

          {openMenu === 'work_order' && (
            <div className="absolute top-full right-0 mt-1.5 w-60 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl py-1 z-50 animate-in fade-in slide-in-from-top-1 duration-150">
              <button
                onClick={() => {
                  setOpenMenu(null);
                  onOpenWorkOrderModal();
                }}
                className="w-full text-right px-3 py-2 flex items-center gap-2 hover:bg-slate-700 text-white font-bold border-b border-slate-700/60"
              >
                <FileSpreadsheet className="w-4 h-4 text-orange-400" />
                <div>
                  <div className="text-xs">تعديل بيانات أمر العمل</div>
                  <div className="text-[10px] text-slate-400">الحي، المحطة، الأطوال، الكيابل...</div>
                </div>
              </button>

              {onAutoCalculateLengths && (
                <button
                  onClick={() => {
                    setOpenMenu(null);
                    onAutoCalculateLengths();
                  }}
                  className="w-full text-right px-3 py-2 flex items-center gap-2 hover:bg-slate-700 text-emerald-400 font-bold"
                >
                  <Sparkles className="w-4 h-4" />
                  <div>
                    <div className="text-xs">حساب الأطوال تلقائياً من الرسم</div>
                    <div className="text-[10px] text-slate-400">جمع أطوال مسارات AS و NG و T</div>
                  </div>
                </button>
              )}

              <div className="px-3 py-1 text-[10px] font-bold text-slate-400 bg-slate-900/60 mt-1">
                النماذج السريعة الجاهزة:
              </div>

              {onLoadTemplate1 && (
                <button
                  onClick={() => {
                    setOpenMenu(null);
                    onLoadTemplate1();
                  }}
                  className="w-full text-right px-3 py-1.5 flex items-center gap-2 hover:bg-slate-700 text-slate-200"
                >
                  <span className="w-2 h-2 rounded-full bg-blue-500" />
                  <span>نموذج 1: بلاغ 39572523 (أسفلت 10م)</span>
                </button>
              )}

              {onLoadTemplate2 && (
                <button
                  onClick={() => {
                    setOpenMenu(null);
                    onLoadTemplate2();
                  }}
                  className="w-full text-right px-3 py-1.5 flex items-center gap-2 hover:bg-slate-700 text-slate-200"
                >
                  <span className="w-2 h-2 rounded-full bg-amber-500" />
                  <span>نموذج 2: بلاغ 39421150 (ترابية 15م مع محطة)</span>
                </button>
              )}

              {onOpenReferenceModal && (
                <button
                  onClick={() => {
                    setOpenMenu(null);
                    onOpenReferenceModal();
                  }}
                  className="w-full text-right px-3 py-2 flex items-center gap-2 hover:bg-slate-700 text-cyan-400 border-t border-slate-700/60 mt-1"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>عرض الصور الأصلية للمقارنة</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* 2. قائمة مسارات الكيابل والحفر */}
        <div className="relative">
          <button
            onClick={() => toggleMenu('cables')}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg font-medium transition-all ${
              ['cable_as', 'cable_ng', 'cable_t'].includes(activeTool)
                ? 'bg-blue-600 text-white shadow-xs'
                : openMenu === 'cables'
                ? 'bg-slate-700 text-white'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
            }`}
          >
            <Cable className="w-3.5 h-3.5 text-blue-400" />
            <span>مسارات الكيابل</span>
            <ChevronDown className="w-3 h-3 text-slate-400" />
          </button>

          {openMenu === 'cables' && (
            <div className="absolute top-full right-0 mt-1.5 w-56 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl py-1 z-50">
              <button
                onClick={() => handleSelectTool('cable_as')}
                className={`w-full text-right px-3 py-2 flex items-center justify-between hover:bg-slate-700 ${
                  activeTool === 'cable_as' ? 'bg-blue-600/30 text-blue-300 font-bold' : 'text-slate-200'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="w-3 h-1 bg-blue-500 rounded-full" />
                  <span>كيبل أسفلت {'{AS}'} (خط أزرق)</span>
                </div>
                {activeTool === 'cable_as' && <Check className="w-3.5 h-3.5 text-blue-400" />}
              </button>

              <button
                onClick={() => handleSelectTool('cable_ng')}
                className={`w-full text-right px-3 py-2 flex items-center justify-between hover:bg-slate-700 ${
                  activeTool === 'cable_ng' ? 'bg-amber-600/30 text-amber-300 font-bold' : 'text-slate-200'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="w-3 h-1 bg-amber-500 rounded-full" />
                  <span>كيبل ترابي {'{NG}'} (خط أزرق)</span>
                </div>
                {activeTool === 'cable_ng' && <Check className="w-3.5 h-3.5 text-amber-400" />}
              </button>

              <button
                onClick={() => handleSelectTool('cable_t')}
                className={`w-full text-right px-3 py-2 flex items-center justify-between hover:bg-slate-700 ${
                  activeTool === 'cable_t' ? 'bg-emerald-600/30 text-emerald-300 font-bold' : 'text-slate-200'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="w-3 h-1 bg-emerald-500 rounded-full" />
                  <span>كيبل بلاط {'{T}'} (خط أخضر)</span>
                </div>
                {activeTool === 'cable_t' && <Check className="w-3.5 h-3.5 text-emerald-400" />}
              </button>
            </div>
          )}
        </div>

        {/* 3. قائمة أدوات الرسم والأشكال الهندسية */}
        <div className="relative">
          <button
            onClick={() => toggleMenu('shapes')}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg font-medium transition-all ${
              ['select', 'line', 'rect', 'circle', 'dimension', 'text'].includes(activeTool)
                ? 'bg-blue-600 text-white shadow-xs'
                : openMenu === 'shapes'
                ? 'bg-slate-700 text-white'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
            }`}
          >
            <Shapes className="w-3.5 h-3.5 text-emerald-400" />
            <span>الرسم والأشكال</span>
            <ChevronDown className="w-3 h-3 text-slate-400" />
          </button>

          {openMenu === 'shapes' && (
            <div className="absolute top-full right-0 mt-1.5 w-52 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl py-1 z-50">
              <button
                onClick={() => handleSelectTool('select')}
                className={`w-full text-right px-3 py-2 flex items-center justify-between hover:bg-slate-700 ${
                  activeTool === 'select' ? 'bg-blue-600/30 text-blue-300 font-bold' : 'text-slate-200'
                }`}
              >
                <div className="flex items-center gap-2">
                  <MousePointer className="w-4 h-4 text-blue-400" />
                  <span>اختيار وتحريك (V)</span>
                </div>
                {activeTool === 'select' && <Check className="w-3.5 h-3.5 text-blue-400" />}
              </button>

              <button
                onClick={() => handleSelectTool('line')}
                className={`w-full text-right px-3 py-2 flex items-center justify-between hover:bg-slate-700 ${
                  activeTool === 'line' ? 'bg-blue-600/30 text-blue-300 font-bold' : 'text-slate-200'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Minus className="w-4 h-4 text-slate-300" />
                  <span>خط مستقيم / شارع (L)</span>
                </div>
                {activeTool === 'line' && <Check className="w-3.5 h-3.5 text-blue-400" />}
              </button>

              <button
                onClick={() => handleSelectTool('rect')}
                className={`w-full text-right px-3 py-2 flex items-center justify-between hover:bg-slate-700 ${
                  activeTool === 'rect' ? 'bg-blue-600/30 text-blue-300 font-bold' : 'text-slate-200'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Square className="w-4 h-4 text-amber-400" />
                  <span>مستطيل / غرفة / عقار (R)</span>
                </div>
                {activeTool === 'rect' && <Check className="w-3.5 h-3.5 text-blue-400" />}
              </button>

              <button
                onClick={() => handleSelectTool('circle')}
                className={`w-full text-right px-3 py-2 flex items-center justify-between hover:bg-slate-700 ${
                  activeTool === 'circle' ? 'bg-blue-600/30 text-blue-300 font-bold' : 'text-slate-200'
                }`}
              >
                <div className="flex items-center gap-2">
                  <CircleIcon className="w-4 h-4 text-teal-400" />
                  <span>دائرة / منهل (C)</span>
                </div>
                {activeTool === 'circle' && <Check className="w-3.5 h-3.5 text-blue-400" />}
              </button>

              <button
                onClick={() => handleSelectTool('dimension')}
                className={`w-full text-right px-3 py-2 flex items-center justify-between hover:bg-slate-700 ${
                  activeTool === 'dimension' ? 'bg-blue-600/30 text-blue-300 font-bold' : 'text-slate-200'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Ruler className="w-4 h-4 text-rose-400" />
                  <span>قياس مسافة وأبعاد (D)</span>
                </div>
                {activeTool === 'dimension' && <Check className="w-3.5 h-3.5 text-blue-400" />}
              </button>

              <button
                onClick={() => handleSelectTool('text')}
                className={`w-full text-right px-3 py-2 flex items-center justify-between hover:bg-slate-700 border-t border-slate-700/60 ${
                  activeTool === 'text' ? 'bg-blue-600/30 text-blue-300 font-bold' : 'text-slate-200'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Type className="w-4 h-4 text-indigo-400" />
                  <span>كتابة نص على المخطط (T)</span>
                </div>
                {activeTool === 'text' && <Check className="w-3.5 h-3.5 text-blue-400" />}
              </button>
            </div>
          )}
        </div>

        {/* 4. قائمة رموز الكهرباء والمساحة */}
        <div className="relative">
          <button
            onClick={() => toggleMenu('symbols')}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg font-medium transition-all ${
              ['sp', 'substation', 'joint', 'north'].includes(activeTool) ||
              customTools.some((t) => t.id === activeTool)
                ? 'bg-blue-600 text-white shadow-xs'
                : openMenu === 'symbols'
                ? 'bg-slate-700 text-white'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
            }`}
          >
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            <span>رموز الكهرباء والمساحة</span>
            <ChevronDown className="w-3 h-3 text-slate-400" />
          </button>

          {openMenu === 'symbols' && (
            <div className="absolute top-full right-0 mt-1.5 w-64 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl py-1 z-50">
              <button
                onClick={() => handleSelectTool('sp')}
                className={`w-full text-right px-3 py-2 flex items-center justify-between hover:bg-slate-700 ${
                  activeTool === 'sp' ? 'bg-teal-600/30 text-teal-300 font-bold' : 'text-slate-200'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-4 h-4 rounded-full border border-blue-600 bg-gradient-to-r from-yellow-300 to-green-400 shadow-xs" />
                  <div>
                    <div className="font-bold text-xs">نقطة خدمة SP (Service Point)</div>
                    <div className="text-[10px] text-slate-400">نفس الرمز المعتمد في الصورة</div>
                  </div>
                </div>
                {activeTool === 'sp' && <Check className="w-3.5 h-3.5 text-teal-400" />}
              </button>

              <button
                onClick={() => handleSelectTool('substation')}
                className={`w-full text-right px-3 py-2 flex items-center justify-between hover:bg-slate-700 ${
                  activeTool === 'substation' ? 'bg-indigo-600/30 text-indigo-300 font-bold' : 'text-slate-200'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-4 h-3 border border-black relative overflow-hidden bg-yellow-400 shadow-xs">
                    <div
                      className="absolute inset-0 bg-blue-700"
                      style={{ clipPath: 'polygon(0 0, 100% 0, 0 100%)' }}
                    />
                  </div>
                  <div>
                    <div className="font-bold text-xs">محطة تحويل / كابينة C (مثلثية)</div>
                    <div className="text-[10px] text-slate-400">مثل رمز محطة C973018/5</div>
                  </div>
                </div>
                {activeTool === 'substation' && <Check className="w-3.5 h-3.5 text-indigo-400" />}
              </button>

              {/* المحطة الجديدة: كابينة بخطين عكسيين متقاطعين من الداخل */}
              <button
                onClick={() => handleSelectTool('substation_cross')}
                className={`w-full text-right px-3 py-2 flex items-center justify-between hover:bg-slate-700 ${
                  activeTool === 'substation_cross' ? 'bg-amber-600/30 text-amber-300 font-bold' : 'text-slate-200'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-5 h-3.5 border border-black relative bg-yellow-200 shadow-xs flex items-center justify-center">
                    <svg viewBox="0 0 20 14" className="w-full h-full">
                      <rect width="20" height="14" fill="#fef08a" stroke="#000" strokeWidth="1.2" />
                      <line x1="0" y1="0" x2="20" y2="14" stroke="#000" strokeWidth="1.2" />
                      <line x1="20" y1="0" x2="0" y2="14" stroke="#000" strokeWidth="1.2" />
                    </svg>
                  </div>
                  <div>
                    <div className="font-bold text-xs text-amber-300">محطة كابينة (بخطين عكسيين ⤫)</div>
                    <div className="text-[10px] text-slate-400">كابينة محطة مع خطين قطريين متقاطعين بالداخل</div>
                  </div>
                </div>
                {activeTool === 'substation_cross' && <Check className="w-3.5 h-3.5 text-amber-400" />}
              </button>

              <button
                onClick={() => handleSelectTool('joint')}
                className={`w-full text-right px-3 py-2 flex items-center justify-between hover:bg-slate-700 ${
                  activeTool === 'joint' ? 'bg-rose-600/30 text-rose-300 font-bold' : 'text-slate-200'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Zap className="w-4 h-4 text-rose-400" />
                  <span>مفصل / لحام كيبل</span>
                </div>
                {activeTool === 'joint' && <Check className="w-3.5 h-3.5 text-rose-400" />}
              </button>

              <button
                onClick={() => handleSelectTool('north')}
                className={`w-full text-right px-3 py-2 flex items-center justify-between hover:bg-slate-700 ${
                  activeTool === 'north' ? 'bg-slate-600/40 text-white font-bold' : 'text-slate-200'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Compass className="w-4 h-4 text-rose-400" />
                  <span>سهم اتجاه الشمال (N)</span>
                </div>
                {activeTool === 'north' && <Check className="w-3.5 h-3.5 text-white" />}
              </button>

              {/* Pinned Custom Tools */}
              {customTools.length > 0 && (
                <>
                  <div className="px-3 py-1 text-[10px] font-bold text-slate-400 bg-slate-900/60 mt-1 border-t border-slate-700/60">
                    الرموز المخصصة المثبتة:
                  </div>
                  {customTools.map((tool) => (
                    <button
                      key={tool.id}
                      onClick={() => handleSelectTool(tool.id)}
                      className={`w-full text-right px-3 py-1.5 flex items-center justify-between hover:bg-slate-700 ${
                        activeTool === tool.id ? 'bg-amber-600/30 text-amber-300 font-bold' : 'text-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="w-3 h-3 rounded-full inline-block"
                          style={{ backgroundColor: tool.color }}
                        />
                        <span>{tool.name}</span>
                        <span className="text-[10px] font-mono text-slate-400">({tool.defaultLabel})</span>
                      </div>
                      {activeTool === tool.id && <Check className="w-3.5 h-3.5 text-amber-400" />}
                    </button>
                  ))}
                </>
              )}

              {/* Add Custom Tool button */}
              <button
                onClick={() => {
                  setOpenMenu(null);
                  onOpenCustomToolModal();
                }}
                className="w-full text-right px-3 py-2 flex items-center gap-2 hover:bg-slate-700 text-emerald-400 font-bold border-t border-slate-700/60 mt-1"
              >
                <PlusCircle className="w-4 h-4" />
                <span>+ إنشاء أداة مخصصة وتثبيتها</span>
              </button>
            </div>
          )}
        </div>

        {/* 5. قائمة الأختام والتواقيع والصور */}
        <div className="relative">
          <button
            onClick={() => toggleMenu('stamps')}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg font-medium transition-all ${
              openMenu === 'stamps'
                ? 'bg-slate-700 text-white'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
            }`}
          >
            <Stamp className="w-3.5 h-3.5 text-orange-400" />
            <span>أختام وتواقيع</span>
            <ChevronDown className="w-3 h-3 text-slate-400" />
          </button>

          {openMenu === 'stamps' && (
            <div className="absolute top-full right-0 mt-1.5 w-56 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl py-1 z-50">
              <button
                onClick={() => {
                  setOpenMenu(null);
                  onOpenSignatureModal();
                }}
                className="w-full text-right px-3 py-2 flex items-center gap-2 hover:bg-slate-700 text-slate-200"
              >
                <PenTool className="w-4 h-4 text-blue-400" />
                <div>
                  <div className="text-xs font-bold">توقيع إلكتروني باليد</div>
                  <div className="text-[10px] text-slate-400">رسم باللمس أو الفأرة</div>
                </div>
              </button>

              <button
                onClick={() => {
                  setOpenMenu(null);
                  onOpenSignatureModal();
                }}
                className="w-full text-right px-3 py-2 flex items-center gap-2 hover:bg-slate-700 text-slate-200"
              >
                <Stamp className="w-4 h-4 text-orange-400" />
                <div>
                  <div className="text-xs font-bold">ختم رسمي معتمد</div>
                  <div className="text-[10px] text-slate-400">توليد ختم دائري مع النجوم والتاريخ</div>
                </div>
              </button>

              <button
                onClick={() => {
                  setOpenMenu(null);
                  onOpenImageUpload();
                }}
                className="w-full text-right px-3 py-2 flex items-center gap-2 hover:bg-slate-700 text-cyan-400 border-t border-slate-700/60"
              >
                <ImageIcon className="w-4 h-4" />
                <div>
                  <div className="text-xs font-bold">إدراج صورة أو كروكي</div>
                  <div className="text-[10px] text-slate-400">رفع صورة من جهازك للوحة</div>
                </div>
              </button>
            </div>
          )}
        </div>

        {/* 6. قائمة خيارات العرض والدقة CAD */}
        <div className="relative">
          <button
            onClick={() => toggleMenu('view_cad')}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg font-medium transition-all ${
              openMenu === 'view_cad'
                ? 'bg-slate-700 text-white'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
            }`}
          >
            <Grid className="w-3.5 h-3.5 text-slate-400" />
            <span>عرض وتحكم CAD</span>
            <ChevronDown className="w-3 h-3 text-slate-400" />
          </button>

          {openMenu === 'view_cad' && (
            <div className="absolute top-full right-0 mt-1.5 w-60 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl p-2 z-50 space-y-1">
              <button
                onClick={() => setOrthoMode((prev) => !prev)}
                className={`w-full text-right px-2.5 py-1.5 rounded-lg flex items-center justify-between text-xs transition-colors ${
                  orthoMode ? 'bg-blue-600/30 text-blue-300 font-bold' : 'hover:bg-slate-700 text-slate-200'
                }`}
              >
                <span>وضع التعامد الأوتوكادي ORTHO 90°</span>
                <span className={`w-2.5 h-2.5 rounded-full ${orthoMode ? 'bg-green-400 animate-pulse' : 'bg-slate-600'}`} />
              </button>

              <button
                onClick={() => setShowGrid((prev) => !prev)}
                className={`w-full text-right px-2.5 py-1.5 rounded-lg flex items-center justify-between text-xs transition-colors ${
                  showGrid ? 'bg-blue-600/30 text-blue-300 font-bold' : 'hover:bg-slate-700 text-slate-200'
                }`}
              >
                <span>إظهار شبكة الرسم Grid</span>
                <Grid className="w-3.5 h-3.5 text-slate-400" />
              </button>

              <button
                onClick={() => setSnapToGrid((prev) => !prev)}
                className={`w-full text-right px-2.5 py-1.5 rounded-lg flex items-center justify-between text-xs transition-colors ${
                  snapToGrid ? 'bg-green-600/30 text-green-300 font-bold' : 'hover:bg-slate-700 text-slate-200'
                }`}
              >
                <span>محاذاة النقاط للشبكة Snap</span>
                <Magnet className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {/* Undo / Redo in menu */}
              <div className="flex items-center justify-between border-t border-slate-700 pt-2 mt-1">
                <button
                  onClick={onUndo}
                  disabled={!canUndo}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded text-xs ${
                    canUndo ? 'bg-slate-700 hover:bg-slate-600 text-white' : 'text-slate-500 cursor-not-allowed'
                  }`}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>تراجع</span>
                </button>
                <button
                  onClick={onRedo}
                  disabled={!canRedo}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded text-xs ${
                    canRedo ? 'bg-slate-700 hover:bg-slate-600 text-white' : 'text-slate-500 cursor-not-allowed'
                  }`}
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  <span>إعادة</span>
                </button>
              </div>

              {/* Zoom controls */}
              <div className="flex items-center justify-between border-t border-slate-700 pt-2 mt-1 text-xs">
                <span className="text-slate-400">التكبير:</span>
                <div className="flex items-center gap-1 bg-slate-900 rounded p-0.5">
                  <button
                    onClick={() => setZoom((z) => Math.max(0.4, Number((z - 0.1).toFixed(1))))}
                    className="p-1 hover:text-white text-slate-400"
                  >
                    <ZoomOut className="w-3.5 h-3.5" />
                  </button>
                  <span className="font-mono text-[11px] px-1 text-slate-200">{Math.round(zoom * 100)}%</span>
                  <button
                    onClick={() => setZoom((z) => Math.min(2.5, Number((z + 0.1).toFixed(1))))}
                    className="p-1 hover:text-white text-slate-400"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setZoom(1)}
                    className="p-1 hover:text-white text-slate-500"
                    title="100%"
                  >
                    <Maximize2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Direct PDF Save Button & Export Options */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={onExportPdf}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 active:scale-95 text-white font-bold transition-all shadow-sm shrink-0"
            title="حفظ ملف PDF معتمد مباشرة على جهازك"
          >
            <Download className="w-4 h-4" />
            <span className="font-bold">حفظ PDF على الجهاز</span>
          </button>

          <button
            onClick={() => toggleMenu('export')}
            className={`p-1.5 rounded-lg border transition-all ${
              openMenu === 'export'
                ? 'bg-slate-700 text-white border-slate-600'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
            }`}
            title="خيارات تصدير أخرى (PNG، طباعة)"
          >
            <ChevronDown className="w-3.5 h-3.5" />
          </button>

          {openMenu === 'export' && (
            <div className="absolute top-full right-0 mt-1.5 w-52 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl py-1 z-50">
              <button
                onClick={() => {
                  setOpenMenu(null);
                  onExportPdf();
                }}
                className="w-full text-right px-3 py-2 flex items-center gap-2 hover:bg-slate-700 text-red-400 font-bold border-b border-slate-700/60"
              >
                <Download className="w-4 h-4" />
                <div>
                  <div className="text-xs">تنزيل ملف PDF الآن</div>
                  <div className="text-[10px] text-slate-400">حفظ ملف A4 على الجهاز</div>
                </div>
              </button>

              <button
                onClick={() => {
                  setOpenMenu(null);
                  onExportPng();
                }}
                className="w-full text-right px-3 py-2 flex items-center gap-2 hover:bg-slate-700 text-slate-200"
              >
                <ImageIcon className="w-4 h-4 text-cyan-400" />
                <div>
                  <div className="text-xs font-medium">تصدير صورة PNG</div>
                  <div className="text-[10px] text-slate-400">صورة نقطية واضحة للمشاركة</div>
                </div>
              </button>

              <button
                onClick={() => {
                  setOpenMenu(null);
                  onPrint();
                }}
                className="w-full text-right px-3 py-2 flex items-center gap-2 hover:bg-slate-700 text-slate-200 border-t border-slate-700/60"
              >
                <Printer className="w-4 h-4 text-slate-300" />
                <div>
                  <div className="text-xs font-medium">طباعة مباشرة</div>
                  <div className="text-[10px] text-slate-400">إرسال للطابعة فوراً</div>
                </div>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Left side: Quick Status & Primary CAD Quick Actions */}
      <div className="flex items-center gap-2">
        {/* Active Tool Badge with quick reset */}
        <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-800 border border-slate-700 text-[11px]">
          <span className="text-slate-400">الأداة:</span>
          <span className="font-bold text-amber-400">{getToolDisplayName(activeTool)}</span>
          {activeTool !== 'select' && (
            <button
              onClick={() => setActiveTool('select')}
              className="p-0.5 rounded-full hover:bg-slate-700 text-slate-400 hover:text-white"
              title="إلغاء والعودة لأداة الاختيار"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>

        {/* Quick Line Length controls in Top Bar */}
        {selectedElement &&
          (selectedElement.type === 'line' || selectedElement.type === 'dimension') &&
          onQuickLengthen && (
            <div className="flex items-center gap-1.5 bg-slate-800/90 border border-blue-500/50 rounded-lg px-2 py-0.5 animate-in fade-in">
              <Ruler className="w-3.5 h-3.5 text-blue-400" />
              <span className="font-mono font-bold text-amber-300 text-xs">
                {selectedElement.label || ''}
              </span>
              <div className="flex items-center gap-0.5 mr-1 border-r border-slate-700 pr-1">
                <button
                  onClick={() => onQuickLengthen(1)}
                  className="px-1.5 py-0.5 bg-blue-600 hover:bg-blue-500 active:scale-95 text-white font-bold rounded text-[11px] shadow-2xs"
                  title="زيادة طول الخط متر واحد (+1M)"
                >
                  +1م
                </button>
                <button
                  onClick={() => onQuickLengthen(5)}
                  className="px-1.5 py-0.5 bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-white font-bold rounded text-[11px] shadow-2xs"
                  title="زيادة طول الخط 5 أمتار (+5M)"
                >
                  +5م
                </button>
                <button
                  onClick={() => onQuickLengthen(-1)}
                  className="px-1.5 py-0.5 bg-slate-700 hover:bg-slate-600 active:scale-95 text-slate-300 font-bold rounded text-[11px]"
                  title="إنقاص متر واحد (-1M)"
                >
                  -1م
                </button>
              </div>
            </div>
          )}

        {/* Quick Ortho 90° button (AutoCAD F8 style) */}
        <button
          onClick={() => setOrthoMode((prev) => !prev)}
          className={`flex items-center gap-1 px-2 py-1 rounded text-xs font-mono font-bold transition-all border ${
            orthoMode
              ? 'bg-blue-600 text-white border-blue-400 ring-2 ring-blue-500/30'
              : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
          }`}
          title="وضع التعامد الأوتوكادي Ortho 90°"
        >
          <span>ORTHO</span>
          <span className={`w-2 h-2 rounded-full ${orthoMode ? 'bg-green-400 animate-pulse' : 'bg-slate-600'}`} />
        </button>

        {/* Delete button if element selected */}
        {selectedElementId && (
          <button
            onClick={onDeleteSelected}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-sm transition-colors animate-in fade-in"
            title="حذف العنصر المحدد (Delete)"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>حذف</span>
          </button>
        )}
      </div>
    </header>
  );
};
