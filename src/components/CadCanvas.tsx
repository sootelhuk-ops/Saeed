import React, { useState, useRef, useEffect } from 'react';
import { CanvasElement, CadTool, Point, SoilType, CustomTool } from '../types';
import {
  getLineLengthInfo,
  formatLineLabel,
  resizeLineElement,
  PIXELS_PER_METER,
} from '../utils/lineLengthUtils';
import { Ruler, Plus, Minus, ArrowRight, ArrowLeft, Sparkles, Check } from 'lucide-react';

interface CadCanvasProps {
  elements: CanvasElement[];
  setElements: React.Dispatch<React.SetStateAction<CanvasElement[]>>;
  activeTool: CadTool;
  setActiveTool: (tool: CadTool) => void;
  orthoMode: boolean;
  snapToGrid: boolean;
  showGrid: boolean;
  selectedElementId: string | null;
  setSelectedElementId: (id: string | null) => void;
  customTools: CustomTool[];
  onElementsChange?: (newElements: CanvasElement[]) => void;
  width?: number;
  height?: number;
  onAutoCalculateLengths?: () => void;
}

export const CadCanvas: React.FC<CadCanvasProps> = ({
  elements,
  setElements,
  activeTool,
  setActiveTool,
  orthoMode,
  snapToGrid,
  showGrid,
  selectedElementId,
  setSelectedElementId,
  customTools,
  onElementsChange,
  width = 750,
  height = 700,
  onAutoCalculateLengths,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [drawingStart, setDrawingStart] = useState<Point | null>(null);
  const [currentMouse, setCurrentMouse] = useState<Point | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState<Point>({ x: 0, y: 0 });
  const [editingLabelId, setEditingLabelId] = useState<string | null>(null);
  const [tempLabelText, setTempLabelText] = useState('');

  // Grip stretching states (AutoCAD vertex grips)
  const [activeGrip, setActiveGrip] = useState<'start' | 'end' | null>(null);
  const [gripElementId, setGripElementId] = useState<string | null>(null);
  const [liveGripLength, setLiveGripLength] = useState<number | null>(null);
  const [liveGripCoord, setLiveGripCoord] = useState<Point | null>(null);
  const [initialSymbolPositions, setInitialSymbolPositions] = useState<
    { id: string; x: number; y: number }[]
  >([]);
  const [anchorMode, setAnchorMode] = useState<'start' | 'end' | 'center'>('start');
  const [quickLengthInput, setQuickLengthInput] = useState<string>('');

  // Selected line helper
  const selectedLine = elements.find(
    (el) =>
      el.id === selectedElementId &&
      (el.type === 'line' || el.type === 'dimension')
  );

  const selectedLineInfo = selectedLine ? getLineLengthInfo(selectedLine) : null;

  const handleQuickLengthen = (deltaMeters: number) => {
    if (!selectedLine) return;
    const info = getLineLengthInfo(selectedLine);
    if (!info) return;
    const newMeters = Math.max(
      0.5,
      Math.round((info.lengthMeters + deltaMeters) * 10) / 10
    );
    const updated = resizeLineElement(elements, selectedLine.id, newMeters, {
      anchor: anchorMode,
      updateLabel: true,
      moveConnectedSymbols: true,
    });
    setElements(updated);
    onElementsChange?.(updated);
    onAutoCalculateLengths?.();
  };

  const handleApplyCustomLength = () => {
    if (!selectedLine) return;
    const val = parseFloat(quickLengthInput);
    if (isNaN(val) || val <= 0) return;
    const updated = resizeLineElement(elements, selectedLine.id, val, {
      anchor: anchorMode,
      updateLabel: true,
      moveConnectedSymbols: true,
    });
    setElements(updated);
    onElementsChange?.(updated);
    onAutoCalculateLengths?.();
    setQuickLengthInput('');
  };

  const snapCoord = (val: number, step = 10): number => {
    return snapToGrid ? Math.round(val / step) * step : val;
  };

  const getCanvasCoords = (e: React.MouseEvent<SVGSVGElement>): Point => {
    if (!svgRef.current) return { x: 0, y: 0 };
    const rect = svgRef.current.getBoundingClientRect();
    const rawX = e.clientX - rect.left;
    const rawY = e.clientY - rect.top;
    return {
      x: snapCoord(rawX),
      y: snapCoord(rawY),
    };
  };

  const applyOrtho = (start: Point, current: Point): Point => {
    if (!orthoMode) return current;
    const dx = Math.abs(current.x - start.x);
    const dy = Math.abs(current.y - start.y);
    if (dx >= dy) {
      return { x: current.x, y: start.y };
    } else {
      return { x: start.x, y: current.y };
    }
  };

  const handleMouseDown = (e: React.MouseEvent<SVGSVGElement>) => {
    if (editingLabelId) {
      setEditingLabelId(null);
    }
    const coords = getCanvasCoords(e);

    // If in select mode
    if (activeTool === 'select') {
      const target = e.target as SVGElement;
      const gripType = target.getAttribute('data-grip-type') as 'start' | 'end' | null;
      const gripElemId = target.getAttribute('data-grip-element-id');

      if (gripType && gripElemId) {
        // User clicked directly on an endpoint grip to stretch/lengthen the line!
        setActiveGrip(gripType);
        setGripElementId(gripElemId);
        setSelectedElementId(gripElemId);

        // Record any connected symbols at this endpoint (e.g. SP or Substation)
        const targetLine = elements.find((x) => x.id === gripElemId);
        if (targetLine) {
          const gripPoint =
            gripType === 'start'
              ? { x: targetLine.x, y: targetLine.y }
              : { x: targetLine.x2 ?? targetLine.x, y: targetLine.y2 ?? targetLine.y };

          const connected = elements
            .filter(
              (item) =>
                item.id !== gripElemId &&
                (item.type === 'symbol' || item.type === 'custom_symbol') &&
                Math.hypot(item.x - gripPoint.x, item.y - gripPoint.y) <= 26
            )
            .map((item) => ({ id: item.id, x: item.x, y: item.y }));

          setInitialSymbolPositions(connected);
        }
        return;
      }

      const elementId = target.getAttribute('data-element-id');
      if (elementId) {
        setSelectedElementId(elementId);
        setIsDragging(true);
        const el = elements.find((x) => x.id === elementId);
        if (el) {
          setDragOffset({ x: coords.x - el.x, y: coords.y - el.y });
        }
      } else {
        setSelectedElementId(null);
      }
      return;
    }

    // Direct symbol insertion tools (SP, Substation, Joint, North, Pinned Tools)
    if (activeTool === 'sp') {
      const newEl: CanvasElement = {
        id: `sp-${Date.now()}`,
        type: 'symbol',
        symbolKind: 'sp',
        x: coords.x,
        y: coords.y,
        width: 26,
        height: 26,
        strokeColor: '#0022cc',
        strokeWidth: 2,
        label: 'SP',
        labelPosition: 'top',
      };
      const updated = [...elements, newEl];
      setElements(updated);
      onElementsChange?.(updated);
      setSelectedElementId(newEl.id);
      setActiveTool('select');
      return;
    }

    if (activeTool === 'substation') {
      const newEl: CanvasElement = {
        id: `substation-${Date.now()}`,
        type: 'symbol',
        symbolKind: 'substation',
        x: coords.x,
        y: coords.y,
        width: 44,
        height: 24,
        strokeColor: '#000000',
        strokeWidth: 1.5,
        label: 'C973018/5',
        labelPosition: 'bottom',
      };
      const updated = [...elements, newEl];
      setElements(updated);
      onElementsChange?.(updated);
      setSelectedElementId(newEl.id);
      setActiveTool('select');
      return;
    }

    if (activeTool === 'joint') {
      const newEl: CanvasElement = {
        id: `joint-${Date.now()}`,
        type: 'symbol',
        symbolKind: 'joint',
        x: coords.x,
        y: coords.y,
        width: 20,
        height: 20,
        strokeColor: '#dc2626',
        strokeWidth: 2,
        label: 'لحام 70',
        labelPosition: 'bottom',
      };
      const updated = [...elements, newEl];
      setElements(updated);
      onElementsChange?.(updated);
      setSelectedElementId(newEl.id);
      setActiveTool('select');
      return;
    }

    if (activeTool === 'north') {
      const newEl: CanvasElement = {
        id: `north-${Date.now()}`,
        type: 'symbol',
        symbolKind: 'north_arrow',
        x: coords.x,
        y: coords.y,
        width: 36,
        height: 48,
        strokeColor: '#000000',
        strokeWidth: 2,
        label: 'N',
        labelPosition: 'bottom',
      };
      const updated = [...elements, newEl];
      setElements(updated);
      onElementsChange?.(updated);
      setSelectedElementId(newEl.id);
      setActiveTool('select');
      return;
    }

    if (activeTool === 'text') {
      const newEl: CanvasElement = {
        id: `text-${Date.now()}`,
        type: 'text',
        x: coords.x,
        y: coords.y,
        text: 'شارع عرض 15م',
        strokeColor: '#1e293b',
        strokeWidth: 1,
        fontSize: 13,
      };
      const updated = [...elements, newEl];
      setElements(updated);
      onElementsChange?.(updated);
      setSelectedElementId(newEl.id);
      setEditingLabelId(newEl.id);
      setTempLabelText(newEl.text || '');
      setActiveTool('select');
      return;
    }

    // Check if tool is custom tool
    const customTool = customTools.find((t) => t.id === activeTool);
    if (customTool) {
      const newEl: CanvasElement = {
        id: `custom-${Date.now()}`,
        type: 'custom_symbol',
        symbolKind: customTool.symbolKind,
        x: coords.x,
        y: coords.y,
        width: 30,
        height: 30,
        strokeColor: customTool.color,
        strokeWidth: 2,
        fillColor: customTool.color,
        label: customTool.defaultLabel,
        text: customTool.name,
        customToolId: customTool.id,
      };
      const updated = [...elements, newEl];
      setElements(updated);
      onElementsChange?.(updated);
      setSelectedElementId(newEl.id);
      setActiveTool('select');
      return;
    }

    // Geometry tools with drag: line, cable_as, cable_ng, cable_t, rect, circle, dimension
    setDrawingStart(coords);
    setCurrentMouse(coords);
  };

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const rawCoords = getCanvasCoords(e);

    // If dragging a line endpoint grip (lengthening / stretching line)
    if (activeGrip && gripElementId) {
      const targetLine = elements.find((x) => x.id === gripElementId);
      if (
        targetLine &&
        targetLine.x2 !== undefined &&
        targetLine.y2 !== undefined
      ) {
        const fixedPoint =
          activeGrip === 'start'
            ? { x: targetLine.x2, y: targetLine.y2 }
            : { x: targetLine.x, y: targetLine.y };

        const movedPoint = applyOrtho(fixedPoint, rawCoords);
        const newDistPixels = Math.hypot(
          movedPoint.x - fixedPoint.x,
          movedPoint.y - fixedPoint.y
        );
        const newDistMeters = Math.max(0.5, newDistPixels / PIXELS_PER_METER);

        setLiveGripLength(newDistMeters);
        setLiveGripCoord(movedPoint);

        const prevMovingX = activeGrip === 'start' ? targetLine.x : targetLine.x2;
        const prevMovingY = activeGrip === 'start' ? targetLine.y : targetLine.y2;
        const dx = movedPoint.x - prevMovingX;
        const dy = movedPoint.y - prevMovingY;

        const updated = elements.map((item) => {
          if (item.id === gripElementId) {
            return {
              ...item,
              x: activeGrip === 'start' ? movedPoint.x : item.x,
              y: activeGrip === 'start' ? movedPoint.y : item.y,
              x2: activeGrip === 'end' ? movedPoint.x : item.x2,
              y2: activeGrip === 'end' ? movedPoint.y : item.y2,
              label: formatLineLabel(
                newDistMeters,
                item.soilType,
                getLineLengthInfo(item)?.prefix
              ),
            };
          }

          // Shift connected symbols (e.g. SP point, substation box) along with moving endpoint
          const connectedInitial = initialSymbolPositions.find(
            (s) => s.id === item.id
          );
          if (connectedInitial) {
            return {
              ...item,
              x: connectedInitial.x + dx,
              y: connectedInitial.y + dy,
            };
          }

          return item;
        });

        setElements(updated);
      }
      return;
    }

    // If dragging an element in select mode
    if (isDragging && selectedElementId) {
      const el = elements.find((x) => x.id === selectedElementId);
      if (el) {
        const newX = snapCoord(rawCoords.x - dragOffset.x);
        const newY = snapCoord(rawCoords.y - dragOffset.y);
        const dx = newX - el.x;
        const dy = newY - el.y;

        const updated = elements.map((item) => {
          if (item.id === selectedElementId) {
            return {
              ...item,
              x: newX,
              y: newY,
              x2: item.x2 !== undefined ? item.x2 + dx : undefined,
              y2: item.y2 !== undefined ? item.y2 + dy : undefined,
            };
          }
          return item;
        });
        setElements(updated);
      }
      return;
    }

    if (!drawingStart) return;

    const orthoPoint = applyOrtho(drawingStart, rawCoords);
    setCurrentMouse(orthoPoint);
  };

  const handleMouseUp = () => {
    if (activeGrip && gripElementId) {
      setActiveGrip(null);
      setGripElementId(null);
      setLiveGripLength(null);
      setLiveGripCoord(null);
      setInitialSymbolPositions([]);
      onElementsChange?.(elements);
      onAutoCalculateLengths?.();
      return;
    }

    if (isDragging) {
      setIsDragging(false);
      onElementsChange?.(elements);
      return;
    }

    if (!drawingStart || !currentMouse) {
      setDrawingStart(null);
      setCurrentMouse(null);
      return;
    }

    const dist = Math.hypot(
      currentMouse.x - drawingStart.x,
      currentMouse.y - drawingStart.y
    );

    // If just clicked without dragging
    if (dist < 4) {
      setDrawingStart(null);
      setCurrentMouse(null);
      return;
    }

    const meters = (dist / PIXELS_PER_METER).toFixed(2);
    let newElement: CanvasElement | null = null;

    if (activeTool === 'cable_as') {
      newElement = {
        id: `cable-as-${Date.now()}`,
        type: 'line',
        x: drawingStart.x,
        y: drawingStart.y,
        x2: currentMouse.x,
        y2: currentMouse.y,
        strokeColor: '#0022cc',
        strokeWidth: 2.5,
        soilType: 'AS',
        label: `AS ${parseFloat(meters)}M`,
        labelPosition:
          Math.abs(currentMouse.x - drawingStart.x) >
          Math.abs(currentMouse.y - drawingStart.y)
            ? 'top'
            : 'left',
      };
    } else if (activeTool === 'cable_ng') {
      newElement = {
        id: `cable-ng-${Date.now()}`,
        type: 'line',
        x: drawingStart.x,
        y: drawingStart.y,
        x2: currentMouse.x,
        y2: currentMouse.y,
        strokeColor: '#0022cc', // standard SEC cable blue with NG tag
        strokeWidth: 2.5,
        soilType: 'NG',
        label: `NG${parseFloat(meters)}M`,
        labelPosition: 'left',
      };
    } else if (activeTool === 'cable_t') {
      newElement = {
        id: `cable-t-${Date.now()}`,
        type: 'line',
        x: drawingStart.x,
        y: drawingStart.y,
        x2: currentMouse.x,
        y2: currentMouse.y,
        strokeColor: '#059669',
        strokeWidth: 2.5,
        soilType: 'T',
        label: `T ${parseFloat(meters)}M`,
        labelPosition: 'top',
      };
    } else if (activeTool === 'line') {
      newElement = {
        id: `line-${Date.now()}`,
        type: 'line',
        x: drawingStart.x,
        y: drawingStart.y,
        x2: currentMouse.x,
        y2: currentMouse.y,
        strokeColor: '#334155',
        strokeWidth: 2,
        label: `${parseFloat(meters)}M`,
        labelPosition: 'top',
      };
    } else if (activeTool === 'dimension') {
      newElement = {
        id: `dim-${Date.now()}`,
        type: 'dimension',
        x: drawingStart.x,
        y: drawingStart.y,
        x2: currentMouse.x,
        y2: currentMouse.y,
        strokeColor: '#dc2626',
        strokeWidth: 1.5,
        label: `${parseFloat(meters)}M`,
        labelPosition: 'top',
      };
    } else if (activeTool === 'rect') {
      const rx = Math.min(drawingStart.x, currentMouse.x);
      const ry = Math.min(drawingStart.y, currentMouse.y);
      const rw = Math.abs(currentMouse.x - drawingStart.x);
      const rh = Math.abs(currentMouse.y - drawingStart.y);
      newElement = {
        id: `rect-${Date.now()}`,
        type: 'rect',
        x: rx,
        y: ry,
        width: rw,
        height: rh,
        strokeColor: '#0f172a',
        strokeWidth: 2,
        fillColor: 'transparent',
      };
    } else if (activeTool === 'circle') {
      const radius = Math.hypot(
        currentMouse.x - drawingStart.x,
        currentMouse.y - drawingStart.y
      );
      newElement = {
        id: `circle-${Date.now()}`,
        type: 'circle',
        x: drawingStart.x,
        y: drawingStart.y,
        width: radius * 2,
        height: radius * 2,
        strokeColor: '#0f172a',
        strokeWidth: 2,
        fillColor: 'transparent',
      };
    }

    if (newElement) {
      const updated = [...elements, newElement];
      setElements(updated);
      onElementsChange?.(updated);
      setSelectedElementId(newElement.id);
    }

    setDrawingStart(null);
    setCurrentMouse(null);
    setActiveTool('select');
  };

  const handleDoubleClick = (el: CanvasElement) => {
    setEditingLabelId(el.id);
    setTempLabelText(el.label || el.text || '');
  };

  const handleSaveLabel = (id: string) => {
    const updated = elements.map((item) => {
      if (item.id === id) {
        if (item.type === 'text') {
          return { ...item, text: tempLabelText };
        } else {
          return { ...item, label: tempLabelText };
        }
      }
      return item;
    });
    setElements(updated);
    onElementsChange?.(updated);
    setEditingLabelId(null);
  };

  return (
    <div className="relative w-full h-full flex items-center justify-center bg-white overflow-hidden select-none">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-full touch-none"
        style={{ cursor: activeTool === 'select' ? 'default' : 'crosshair' }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
      >
        <defs>
          {/* Dimension arrow markers */}
          <marker
            id="arrow-start"
            viewBox="0 0 10 10"
            refX="0"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto"
          >
            <path d="M 10 0 L 0 5 L 10 10 z" fill="#dc2626" />
          </marker>
          <marker
            id="arrow-end"
            viewBox="0 0 10 10"
            refX="10"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#dc2626" />
          </marker>

          {/* Grid pattern */}
          {showGrid && (
            <pattern
              id="cad-grid"
              width="20"
              height="20"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="2" cy="2" r="0.8" fill="#cbd5e1" />
            </pattern>
          )}

          {/* SP Radial Glow gradient matching image */}
          <radialGradient id="spGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="45%" stopColor="#84cc16" />
            <stop offset="90%" stopColor="#15803d" />
            <stop offset="100%" stopColor="#1e3a8a" />
          </radialGradient>
        </defs>

        {/* Background & Grid */}
        <rect width={width} height={height} fill="#ffffff" />
        {showGrid && (
          <rect width={width} height={height} fill="url(#cad-grid)" />
        )}

        {/* Render Saved Elements */}
        {elements.map((el) => {
          const isSelected = el.id === selectedElementId;

          // Lines and Cables
          if (el.type === 'line' && el.x2 !== undefined && el.y2 !== undefined) {
            const midX = (el.x + el.x2) / 2;
            const midY = (el.y + el.y2) / 2;
            const isHoriz = Math.abs(el.x2 - el.x) >= Math.abs(el.y2 - el.y);
            const labelOffset = isHoriz
              ? { x: midX, y: midY - 9 }
              : { x: midX - 12, y: midY, rotate: -90 };

            return (
              <g
                key={el.id}
                data-element-id={el.id}
                onDoubleClick={() => handleDoubleClick(el)}
                className="group cursor-pointer"
              >
                {/* Thick invisible click boundary */}
                <line
                  x1={el.x}
                  y1={el.y}
                  x2={el.x2}
                  y2={el.y2}
                  stroke="transparent"
                  strokeWidth={14}
                  data-element-id={el.id}
                />
                {/* Selection outline */}
                {isSelected && (
                  <line
                    x1={el.x}
                    y1={el.y}
                    x2={el.x2}
                    y2={el.y2}
                    stroke="#3b82f6"
                    strokeWidth={el.strokeWidth + 4}
                    strokeOpacity={0.4}
                  />
                )}
                {/* Visible Line */}
                <line
                  x1={el.x}
                  y1={el.y}
                  x2={el.x2}
                  y2={el.y2}
                  stroke={el.strokeColor}
                  strokeWidth={el.strokeWidth}
                  data-element-id={el.id}
                />
                {/* Dimension / Trench Label */}
                {el.label && (
                  <text
                    x={labelOffset.x}
                    y={labelOffset.y}
                    transform={
                      labelOffset.rotate
                        ? `rotate(${labelOffset.rotate}, ${labelOffset.x}, ${labelOffset.y})`
                        : undefined
                    }
                    textAnchor="middle"
                    data-element-id={el.id}
                    className="font-['Cairo',sans-serif] font-bold text-[12px] fill-black select-none pointer-events-none"
                  >
                    {el.label}
                  </text>
                )}
                {/* Interactive AutoCAD Grips for stretching / lengthening */}
                {isSelected && (
                  <>
                    {/* Grip 1: Start Point (x, y) */}
                    <g className="cursor-crosshair">
                      <circle
                        cx={el.x}
                        cy={el.y}
                        r={13}
                        fill="transparent"
                        data-grip-type="start"
                        data-grip-element-id={el.id}
                      />
                      <rect
                        x={el.x - 5}
                        y={el.y - 5}
                        width={10}
                        height={10}
                        rx={2}
                        fill="#2563eb"
                        stroke="#ffffff"
                        strokeWidth={1.5}
                        className="pointer-events-none"
                      />
                    </g>

                    {/* Grip 2: End Point (x2, y2) */}
                    <g className="cursor-crosshair">
                      <circle
                        cx={el.x2}
                        cy={el.y2}
                        r={13}
                        fill="transparent"
                        data-grip-type="end"
                        data-grip-element-id={el.id}
                      />
                      <rect
                        x={el.x2 - 5}
                        y={el.y2 - 5}
                        width={10}
                        height={10}
                        rx={2}
                        fill="#2563eb"
                        stroke="#ffffff"
                        strokeWidth={1.5}
                        className="pointer-events-none"
                      />
                    </g>

                    {/* Midpoint handle for moving line */}
                    <g className="cursor-move">
                      <circle
                        cx={midX}
                        cy={midY}
                        r={10}
                        fill="transparent"
                        data-element-id={el.id}
                      />
                      <circle
                        cx={midX}
                        cy={midY}
                        r={3.5}
                        fill="#f59e0b"
                        stroke="#ffffff"
                        strokeWidth={1.2}
                        className="pointer-events-none"
                      />
                    </g>
                  </>
                )}
              </g>
            );
          }

          // Dimension Line with Arrows
          if (
            el.type === 'dimension' &&
            el.x2 !== undefined &&
            el.y2 !== undefined
          ) {
            const midX = (el.x + el.x2) / 2;
            const midY = (el.y + el.y2) / 2;
            return (
              <g
                key={el.id}
                data-element-id={el.id}
                onDoubleClick={() => handleDoubleClick(el)}
                className="cursor-pointer"
              >
                <line
                  x1={el.x}
                  y1={el.y}
                  x2={el.x2}
                  y2={el.y2}
                  stroke={el.strokeColor}
                  strokeWidth={el.strokeWidth}
                  markerStart="url(#arrow-start)"
                  markerEnd="url(#arrow-end)"
                  data-element-id={el.id}
                />
                <rect
                  x={midX - 25}
                  y={midY - 10}
                  width="50"
                  height="16"
                  fill="#ffffff"
                  stroke="#dc2626"
                  strokeWidth={0.5}
                  rx={2}
                />
                <text
                  x={midX}
                  y={midY + 2}
                  textAnchor="middle"
                  className="font-bold text-[11px] fill-red-600 select-none pointer-events-none font-mono"
                >
                  {el.label}
                </text>
                {/* Interactive Dimension Grips */}
                {isSelected && (
                  <>
                    <g className="cursor-crosshair">
                      <circle
                        cx={el.x}
                        cy={el.y}
                        r={13}
                        fill="transparent"
                        data-grip-type="start"
                        data-grip-element-id={el.id}
                      />
                      <rect
                        x={el.x - 5}
                        y={el.y - 5}
                        width={10}
                        height={10}
                        rx={2}
                        fill="#dc2626"
                        stroke="#ffffff"
                        strokeWidth={1.5}
                        className="pointer-events-none"
                      />
                    </g>
                    <g className="cursor-crosshair">
                      <circle
                        cx={el.x2}
                        cy={el.y2}
                        r={13}
                        fill="transparent"
                        data-grip-type="end"
                        data-grip-element-id={el.id}
                      />
                      <rect
                        x={el.x2 - 5}
                        y={el.y2 - 5}
                        width={10}
                        height={10}
                        rx={2}
                        fill="#dc2626"
                        stroke="#ffffff"
                        strokeWidth={1.5}
                        className="pointer-events-none"
                      />
                    </g>
                  </>
                )}
              </g>
            );
          }

          // Rectangles
          if (el.type === 'rect') {
            return (
              <g
                key={el.id}
                data-element-id={el.id}
                onDoubleClick={() => handleDoubleClick(el)}
              >
                {isSelected && (
                  <rect
                    x={el.x - 3}
                    y={el.y - 3}
                    width={(el.width || 40) + 6}
                    height={(el.height || 40) + 6}
                    fill="none"
                    stroke="#3b82f6"
                    strokeWidth={2}
                    strokeDasharray="4 2"
                  />
                )}
                <rect
                  x={el.x}
                  y={el.y}
                  width={el.width || 40}
                  height={el.height || 40}
                  stroke={el.strokeColor}
                  strokeWidth={el.strokeWidth}
                  fill={el.fillColor || 'transparent'}
                  data-element-id={el.id}
                />
              </g>
            );
          }

          // Circles
          if (el.type === 'circle') {
            const r = (el.width || 40) / 2;
            return (
              <g
                key={el.id}
                data-element-id={el.id}
                onDoubleClick={() => handleDoubleClick(el)}
              >
                {isSelected && (
                  <circle
                    cx={el.x}
                    cy={el.y}
                    r={r + 3}
                    fill="none"
                    stroke="#3b82f6"
                    strokeWidth={2}
                    strokeDasharray="4 2"
                  />
                )}
                <circle
                  cx={el.x}
                  cy={el.y}
                  r={r}
                  stroke={el.strokeColor}
                  strokeWidth={el.strokeWidth}
                  fill={el.fillColor || 'transparent'}
                  data-element-id={el.id}
                />
              </g>
            );
          }

          // SP Symbol (Service Point matching exactly IMG_5554 and IMG_5555)
          if (el.symbolKind === 'sp') {
            const r = 9;
            return (
              <g
                key={el.id}
                data-element-id={el.id}
                onDoubleClick={() => handleDoubleClick(el)}
                className="cursor-pointer"
              >
                {/* SP Label in Cyan/Teal */}
                <text
                  x={el.x}
                  y={el.labelPosition === 'bottom' ? el.y + 22 : el.y - 14}
                  textAnchor="middle"
                  className="font-black text-[13px] fill-[#00a2b8] select-none font-mono tracking-wider"
                  data-element-id={el.id}
                >
                  SP
                </text>
                {/* Outer dark blue border */}
                <circle
                  cx={el.x}
                  cy={el.y}
                  r={r}
                  fill="url(#spGlow)"
                  stroke="#0022cc"
                  strokeWidth={2}
                  data-element-id={el.id}
                />
                {/* Inner shine */}
                <circle
                  cx={el.x - 2}
                  cy={el.y - 2}
                  r={3}
                  fill="#ffffff"
                  fillOpacity={0.6}
                />
                {isSelected && (
                  <circle
                    cx={el.x}
                    cy={el.y}
                    r={r + 4}
                    fill="none"
                    stroke="#3b82f6"
                    strokeWidth={1.5}
                    strokeDasharray="3 3"
                  />
                )}
              </g>
            );
          }

          // Substation C Symbol (matching IMG_5554)
          if (el.symbolKind === 'substation') {
            const w = el.width || 44;
            const h = el.height || 24;
            const halfW = w / 2;
            const halfH = h / 2;
            return (
              <g
                key={el.id}
                data-element-id={el.id}
                onDoubleClick={() => handleDoubleClick(el)}
                className="cursor-pointer"
              >
                {/* Station Box: split diagonally blue and yellow */}
                <g transform={`translate(${el.x - halfW}, ${el.y - halfH})`}>
                  {/* Outer border & yellow base */}
                  <rect
                    width={w}
                    height={h}
                    fill="#facc15"
                    stroke="#000000"
                    strokeWidth={1.5}
                    data-element-id={el.id}
                  />
                  {/* Dark Blue Triangle Half */}
                  <polygon
                    points={`0,0 ${w},0 0,${h}`}
                    fill="#0022cc"
                    data-element-id={el.id}
                  />
                  {/* Diagonal dividing line */}
                  <line
                    x1={0}
                    y1={h}
                    x2={w}
                    y2={0}
                    stroke="#000000"
                    strokeWidth={1}
                  />
                </g>
                {/* Station Code label underneath like C973018/5 */}
                {el.label && (
                  <text
                    x={el.x}
                    y={el.y + halfH + 16}
                    textAnchor="middle"
                    className="font-bold text-[13px] fill-black select-none font-mono"
                    data-element-id={el.id}
                  >
                    {el.label}
                  </text>
                )}
                {isSelected && (
                  <rect
                    x={el.x - halfW - 3}
                    y={el.y - halfH - 3}
                    width={w + 6}
                    height={h + 24}
                    fill="none"
                    stroke="#3b82f6"
                    strokeWidth={1.5}
                    strokeDasharray="3 3"
                  />
                )}
              </g>
            );
          }

          // Joint Symbol
          if (el.symbolKind === 'joint') {
            return (
              <g
                key={el.id}
                data-element-id={el.id}
                onDoubleClick={() => handleDoubleClick(el)}
                className="cursor-pointer"
              >
                <circle
                  cx={el.x}
                  cy={el.y}
                  r={7}
                  fill="#dc2626"
                  stroke="#ffffff"
                  strokeWidth={1.5}
                  data-element-id={el.id}
                />
                <line
                  x1={el.x - 10}
                  y1={el.y}
                  x2={el.x + 10}
                  y2={el.y}
                  stroke="#dc2626"
                  strokeWidth={2}
                />
                <line
                  x1={el.x}
                  y1={el.y - 10}
                  x2={el.x}
                  y2={el.y + 10}
                  stroke="#dc2626"
                  strokeWidth={2}
                />
                {el.label && (
                  <text
                    x={el.x}
                    y={el.y + 18}
                    textAnchor="middle"
                    className="font-bold text-[10px] fill-red-700"
                  >
                    {el.label}
                  </text>
                )}
              </g>
            );
          }

          // North Arrow
          if (el.symbolKind === 'north_arrow') {
            return (
              <g
                key={el.id}
                data-element-id={el.id}
                onDoubleClick={() => handleDoubleClick(el)}
                className="cursor-pointer"
              >
                <polygon
                  points={`${el.x},${el.y - 25} ${el.x - 8},${el.y + 10} ${el.x},${el.y + 5}`}
                  fill="#000000"
                  data-element-id={el.id}
                />
                <polygon
                  points={`${el.x},${el.y - 25} ${el.x + 8},${el.y + 10} ${el.x},${el.y + 5}`}
                  fill="#ffffff"
                  stroke="#000000"
                  strokeWidth={1}
                  data-element-id={el.id}
                />
                <circle
                  cx={el.x}
                  cy={el.y}
                  r={18}
                  fill="none"
                  stroke="#000000"
                  strokeWidth={1.5}
                  strokeDasharray="2 2"
                />
                <text
                  x={el.x}
                  y={el.y - 28}
                  textAnchor="middle"
                  className="font-black text-[12px] fill-black"
                >
                  N
                </text>
              </g>
            );
          }

          // Custom Symbols pinned to toolbar
          if (el.type === 'custom_symbol') {
            return (
              <g
                key={el.id}
                data-element-id={el.id}
                onDoubleClick={() => handleDoubleClick(el)}
                className="cursor-pointer"
              >
                <rect
                  x={el.x - 14}
                  y={el.y - 14}
                  width={28}
                  height={28}
                  rx={4}
                  fill={el.fillColor || '#0284c7'}
                  stroke="#ffffff"
                  strokeWidth={2}
                  data-element-id={el.id}
                />
                <text
                  x={el.x}
                  y={el.y + 4}
                  textAnchor="middle"
                  className="font-bold text-[10px] fill-white select-none pointer-events-none"
                >
                  {el.label?.slice(0, 3) || 'SYM'}
                </text>
                <text
                  x={el.x}
                  y={el.y + 24}
                  textAnchor="middle"
                  className="font-semibold text-[10px] fill-gray-800"
                >
                  {el.label || el.text}
                </text>
              </g>
            );
          }

          // Text Element
          if (el.type === 'text') {
            return (
              <g
                key={el.id}
                data-element-id={el.id}
                onDoubleClick={() => handleDoubleClick(el)}
                className="cursor-pointer"
              >
                {isSelected && (
                  <rect
                    x={el.x - 4}
                    y={el.y - (el.fontSize || 13)}
                    width={(el.text?.length || 5) * 8 + 10}
                    height={(el.fontSize || 13) + 8}
                    fill="none"
                    stroke="#3b82f6"
                    strokeWidth={1}
                    strokeDasharray="2 2"
                  />
                )}
                <text
                  x={el.x}
                  y={el.y}
                  fontSize={el.fontSize || 13}
                  className="font-['Cairo',sans-serif] font-bold fill-gray-900 select-none"
                  data-element-id={el.id}
                >
                  {el.text}
                </text>
              </g>
            );
          }

          // Image / Signature / Stamp
          if (
            (el.type === 'image' ||
              el.type === 'signature' ||
              el.type === 'stamp') &&
            el.imageUrl
          ) {
            return (
              <g
                key={el.id}
                data-element-id={el.id}
                onDoubleClick={() => handleDoubleClick(el)}
                className="cursor-pointer"
              >
                {isSelected && (
                  <rect
                    x={el.x - 2}
                    y={el.y - 2}
                    width={(el.width || 120) + 4}
                    height={(el.height || 60) + 4}
                    fill="none"
                    stroke="#3b82f6"
                    strokeWidth={2}
                    strokeDasharray="4 2"
                  />
                )}
                <image
                  href={el.imageUrl}
                  x={el.x}
                  y={el.y}
                  width={el.width || 120}
                  height={el.height || 60}
                  preserveAspectRatio="xMidYMid meet"
                  data-element-id={el.id}
                />
              </g>
            );
          }

          return null;
        })}

        {/* Live Drawing Preview */}
        {drawingStart && currentMouse && (
          <g>
            {(activeTool === 'line' ||
              activeTool === 'cable_as' ||
              activeTool === 'cable_ng' ||
              activeTool === 'cable_t') && (
              <>
                <line
                  x1={drawingStart.x}
                  y1={drawingStart.y}
                  x2={currentMouse.x}
                  y2={currentMouse.y}
                  stroke={
                    activeTool === 'cable_ng'
                      ? '#0022cc'
                      : activeTool === 'cable_t'
                      ? '#059669'
                      : '#0022cc'
                  }
                  strokeWidth={2.5}
                  strokeDasharray="6 3"
                />
                <circle
                  cx={drawingStart.x}
                  cy={drawingStart.y}
                  r={3}
                  fill="#3b82f6"
                />
                <circle
                  cx={currentMouse.x}
                  cy={currentMouse.y}
                  r={3}
                  fill="#3b82f6"
                />
                <text
                  x={(drawingStart.x + currentMouse.x) / 2}
                  y={(drawingStart.y + currentMouse.y) / 2 - 8}
                  textAnchor="middle"
                  className="font-bold text-[11px] fill-blue-700 bg-white"
                >
                  {(
                    Math.hypot(
                      currentMouse.x - drawingStart.x,
                      currentMouse.y - drawingStart.y
                    ) / PIXELS_PER_METER
                  ).toFixed(2)}
                  M
                </text>
              </>
            )}

            {activeTool === 'rect' && (
              <rect
                x={Math.min(drawingStart.x, currentMouse.x)}
                y={Math.min(drawingStart.y, currentMouse.y)}
                width={Math.abs(currentMouse.x - drawingStart.x)}
                height={Math.abs(currentMouse.y - drawingStart.y)}
                fill="#3b82f6"
                fillOpacity={0.1}
                stroke="#3b82f6"
                strokeWidth={1.5}
                strokeDasharray="4 2"
              />
            )}

            {activeTool === 'circle' && (
              <circle
                cx={drawingStart.x}
                cy={drawingStart.y}
                r={Math.hypot(
                  currentMouse.x - drawingStart.x,
                  currentMouse.y - drawingStart.y
                )}
                fill="#3b82f6"
                fillOpacity={0.1}
                stroke="#3b82f6"
                strokeWidth={1.5}
                strokeDasharray="4 2"
              />
            )}

            {activeTool === 'dimension' && (
              <line
                x1={drawingStart.x}
                y1={drawingStart.y}
                x2={currentMouse.x}
                y2={currentMouse.y}
                stroke="#dc2626"
                strokeWidth={1.5}
                strokeDasharray="4 2"
              />
            )}
          </g>
        )}

        {/* Live stretching dimension tooltip badge */}
        {liveGripCoord && liveGripLength !== null && (
          <g
            transform={`translate(${liveGripCoord.x}, ${liveGripCoord.y - 18})`}
            className="pointer-events-none select-none"
          >
            <rect
              x={-44}
              y={-14}
              width={88}
              height={24}
              rx={6}
              fill="#0f172a"
              fillOpacity={0.94}
              stroke="#3b82f6"
              strokeWidth={1.5}
            />
            <text
              x={0}
              y={2}
              textAnchor="middle"
              fill="#ffffff"
              className="font-mono font-black text-[12px] tracking-wide"
            >
              📏 {liveGripLength.toFixed(2)} م
            </text>
          </g>
        )}
      </svg>

      {/* Floating On-Canvas Quick Length Toolbar when a Line or Dimension is selected */}
      {selectedLine && selectedLineInfo && (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-slate-900/95 text-white backdrop-blur-md px-3.5 py-2 rounded-xl shadow-2xl border border-slate-700/80 flex items-center gap-2.5 z-30 font-['Cairo',sans-serif] text-xs">
          {/* Current Length display */}
          <div className="flex items-center gap-1.5 pl-2 border-l border-slate-700">
            <Ruler className="w-4 h-4 text-orange-400" />
            <div className="leading-tight">
              <div className="text-[10px] text-slate-400">طول الخط الحالي:</div>
              <div className="font-black font-mono text-amber-300 text-sm">
                {selectedLineInfo.lengthMeters} م
              </div>
            </div>
          </div>

          {/* Quick Increase / Decrease Buttons */}
          <div className="flex items-center gap-1">
            <span className="text-[10px] text-slate-400 font-bold ml-1">زيادة الطول:</span>
            <button
              onClick={() => handleQuickLengthen(1)}
              className="px-2 py-1 bg-blue-600 hover:bg-blue-500 active:scale-95 text-white font-bold rounded-md flex items-center gap-0.5 transition-all shadow-xs"
              title="زيادة طول الخط بمقدار 1 متر"
            >
              <Plus className="w-3 h-3" />
              <span>1م</span>
            </button>
            <button
              onClick={() => handleQuickLengthen(5)}
              className="px-2 py-1 bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-white font-bold rounded-md flex items-center gap-0.5 transition-all shadow-xs"
              title="زيادة طول الخط بمقدار 5 أمتار"
            >
              <Plus className="w-3 h-3" />
              <span>5م</span>
            </button>
            <button
              onClick={() => handleQuickLengthen(-1)}
              disabled={selectedLineInfo.lengthMeters <= 1}
              className="px-1.5 py-1 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 font-bold rounded-md flex items-center gap-0.5 transition-all border border-slate-700"
              title="إنقاص متر واحد"
            >
              <Minus className="w-3 h-3" />
              <span>1م</span>
            </button>
          </div>

          {/* Direct Input */}
          <div className="flex items-center gap-1 pr-1 border-r border-slate-700 mr-1">
            <input
              type="number"
              min="0.5"
              step="0.5"
              value={quickLengthInput}
              onChange={(e) => setQuickLengthInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleApplyCustomLength();
              }}
              placeholder={`${selectedLineInfo.lengthMeters}`}
              className="w-14 bg-slate-800 border border-slate-600 rounded px-1.5 py-0.5 text-center font-mono font-bold text-xs text-white focus:outline-none focus:ring-1 focus:ring-orange-400"
            />
            <span className="text-[11px] text-slate-400">م</span>
            <button
              onClick={handleApplyCustomLength}
              className="px-2 py-1 bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-bold rounded-md text-[11px] transition-all"
            >
              تطبيق
            </button>
          </div>

          {/* Anchor Direction Toggle */}
          <div className="flex items-center gap-1 bg-slate-800/80 p-0.5 rounded-lg border border-slate-700/60 text-[10px]">
            <button
              onClick={() => setAnchorMode('start')}
              className={`px-1.5 py-0.5 rounded transition-all ${
                anchorMode === 'start'
                  ? 'bg-blue-600 text-white font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
              title="تمديد للأمام (النهاية تتحرك)"
            >
              تمديد للأمام
            </button>
            <button
              onClick={() => setAnchorMode('end')}
              className={`px-1.5 py-0.5 rounded transition-all ${
                anchorMode === 'end'
                  ? 'bg-blue-600 text-white font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
              title="تمديد للخلف (البداية تتحرك)"
            >
              تمديد للخلف
            </button>
          </div>

          {/* Auto Calculate Totals button */}
          {onAutoCalculateLengths && (
            <button
              onClick={onAutoCalculateLengths}
              className="flex items-center gap-1 px-2 py-1 bg-amber-600/30 hover:bg-amber-600/50 text-amber-300 rounded-md border border-amber-500/40 text-[11px] font-bold"
              title="تحديث وحساب أطوال الحفرية وأمر العمل تلقائياً"
            >
              <Sparkles className="w-3 h-3 text-amber-400" />
              <span>تحديث أمر العمل</span>
            </button>
          )}
        </div>
      )}

      {/* Floating Inline Label / Text Editor Modal */}
      {editingLabelId && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-white/95 backdrop-blur-sm shadow-xl border border-slate-300 rounded-lg p-2.5 flex items-center gap-2 z-30 font-['Cairo',sans-serif]">
          <span className="text-xs font-bold text-slate-700">تعديل النص / القياس:</span>
          <input
            type="text"
            value={tempLabelText}
            onChange={(e) => setTempLabelText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSaveLabel(editingLabelId);
              if (e.key === 'Escape') setEditingLabelId(null);
            }}
            autoFocus
            className="border border-slate-300 rounded px-2 py-1 text-xs font-bold focus:ring-2 focus:ring-blue-500 focus:outline-none w-44 font-mono"
            placeholder="مثال: AS 6.00M أو C973018/5"
          />
          <button
            onClick={() => handleSaveLabel(editingLabelId)}
            className="bg-blue-600 hover:bg-blue-500 text-white text-xs px-2.5 py-1 rounded font-bold"
          >
            حفظ
          </button>
          <button
            onClick={() => setEditingLabelId(null)}
            className="text-slate-500 hover:text-slate-700 text-xs px-1.5 py-1"
          >
            إلغاء
          </button>
        </div>
      )}
    </div>
  );
};
