import React from 'react';
import { WorkOrderData } from '../types';
import { CompanyLogo } from './CompanyLogo';

interface HeaderTableProps {
  workOrder: WorkOrderData;
  setWorkOrder?: React.Dispatch<React.SetStateAction<WorkOrderData>>;
  interactive?: boolean;
}

export const HeaderTable: React.FC<HeaderTableProps> = ({
  workOrder,
  setWorkOrder,
  interactive = true,
}) => {
  const borderOrange = 'border-[#ea7c15]';

  const handleFieldChange = (field: keyof WorkOrderData, value: string) => {
    if (!setWorkOrder) return;
    setWorkOrder((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleNestedChange = (
    category: 'welds' | 'cables' | 'lugs' | 'terminations',
    subField: string,
    value: string
  ) => {
    if (!setWorkOrder) return;
    setWorkOrder((prev) => ({
      ...prev,
      [category]: {
        ...prev[category],
        [subField]: value,
      },
    }));
  };

  const handleQuickAdjustLength = (
    field: 'asphaltLength' | 'soilLength' | 'tileLength' | 'trenchLength',
    delta: number
  ) => {
    if (!setWorkOrder) return;
    setWorkOrder((prev) => {
      const currentStr = prev[field] || '0';
      const match = currentStr.match(/(\d+(\.\d+)?)/);
      const currentVal = match ? parseFloat(match[1]) : 0;
      const newVal = Math.max(0, Math.round((currentVal + delta) * 100) / 100);
      const formatted = `${newVal.toFixed(2)} M`;
      const updated = { ...prev, [field]: formatted };

      if (field !== 'trenchLength') {
        const getNum = (str: string) => {
          const m = str.match(/(\d+(\.\d+)?)/);
          return m ? parseFloat(m[1]) : 0;
        };
        const asVal = field === 'asphaltLength' ? newVal : getNum(prev.asphaltLength);
        const ngVal = field === 'soilLength' ? newVal : getNum(prev.soilLength);
        const tVal = field === 'tileLength' ? newVal : getNum(prev.tileLength);
        const total = asVal + ngVal + tVal;
        updated.trenchLength = `${total.toFixed(2)} M`;
        updated.trenchLengthDisplay = `${Math.round(total)}M`;
        updated.cables = {
          ...prev.cables,
          c70: `${Math.round(total)}`,
        };
      }
      return updated;
    });
  };

  const inputBaseClass =
    'w-full h-full text-center bg-transparent border-0 focus:outline-none focus:bg-orange-100/60 hover:bg-orange-50/40 rounded text-inherit font-inherit py-0.5 px-0.5 transition-colors';

  return (
    <div className="w-full bg-white text-black font-['Cairo',sans-serif] text-[11px] leading-tight select-none">
      {/* Top 3-Row Grid */}
      <table className={`w-full border-collapse border-b ${borderOrange}`}>
        <tbody>
          {/* Row 1 */}
          <tr className="h-7 text-center">
            {/* Logo spanning 3 rows */}
            <td
              rowSpan={3}
              className={`w-[17%] border-l ${borderOrange} p-0 align-middle bg-white`}
            >
              <CompanyLogo
                customLogoUrl={workOrder.companyLogoUrl}
                companyNameAr={workOrder.companyNameAr}
                companyNameEn={workOrder.companyNameEn}
                companyCode={workOrder.companyCode}
              />
            </td>

            {/* Trench Length short badge */}
            <td className={`w-[9%] border-l ${borderOrange} font-bold text-[13px] text-gray-900 p-0`}>
              <input
                type="text"
                value={workOrder.trenchLengthDisplay || '10M'}
                onChange={(e) => handleFieldChange('trenchLengthDisplay', e.target.value)}
                className={`${inputBaseClass} font-black font-mono text-[13px] text-gray-900`}
                title="تعديل طول الحفرية المختصر مباشرة (مثال: 10M أو 15M)"
              />
            </td>

            {/* Trench Length Label */}
            <td className={`w-[13%] border-l ${borderOrange} font-bold text-gray-800 bg-white`}>
              طول الحفريه
            </td>

            {/* Trench Length Value with inline editing */}
            <td className={`w-[11%] border-l ${borderOrange} font-medium text-gray-900 font-mono p-0 relative`}>
              <input
                type="text"
                value={workOrder.trenchLength || '10.00 M'}
                onChange={(e) => handleFieldChange('trenchLength', e.target.value)}
                className={`${inputBaseClass} font-mono`}
                title="تعديل طول الحفرية الإجمالي مباشرة"
              />
            </td>

            {/* Asphalt Label */}
            <td className={`w-[13%] border-l ${borderOrange} font-bold text-gray-800 bg-white`}>
              اسفلت {'{AS}'}
            </td>

            {/* Order Number Value */}
            <td className={`w-[14%] border-l ${borderOrange} font-bold text-gray-900 font-mono text-[12px] p-0`}>
              <input
                type="text"
                value={workOrder.orderNumber || '00000000'}
                onChange={(e) => handleFieldChange('orderNumber', e.target.value)}
                className={`${inputBaseClass} font-bold font-mono text-[12px]`}
                title="تعديل رقم البلاغ مباشرة"
              />
            </td>

            {/* Order Number Label */}
            <td className={`w-[13%] font-bold text-gray-800 bg-white`}>
              رقم البلاغ
            </td>
          </tr>

          {/* Row 2 */}
          <tr className="h-7 text-center">
            {/* Easting Value */}
            <td className={`border-l ${borderOrange} font-mono font-medium text-gray-800 text-[11px] p-0`}>
              <input
                type="text"
                value={workOrder.easting || '0000000'}
                onChange={(e) => handleFieldChange('easting', e.target.value)}
                className={`${inputBaseClass} font-mono text-[11px]`}
                title="تعديل إحداثيات الشرقيات مباشرة"
              />
            </td>

            {/* Easting Label */}
            <td className={`border-l ${borderOrange} font-bold text-gray-800 bg-white`}>
              شرقيات
            </td>

            {/* Soil Length Value with inline editing */}
            <td className={`border-l ${borderOrange} font-medium text-gray-900 font-mono p-0 relative`}>
              <input
                type="text"
                value={workOrder.soilLength || '0.00M'}
                onChange={(e) => handleFieldChange('soilLength', e.target.value)}
                className={`${inputBaseClass} font-mono text-amber-700 font-bold`}
                title="تعديل طول التربة الترابية مباشرة"
              />
            </td>

            {/* Soil Label */}
            <td className={`border-l ${borderOrange} font-bold text-gray-800 bg-white`}>
              ترابية {'{NG}'}
            </td>

            {/* Station Number Value */}
            <td className={`border-l ${borderOrange} font-bold text-gray-900 font-mono text-[12px] p-0`}>
              <input
                type="text"
                value={workOrder.stationNumber || '0000'}
                onChange={(e) => handleFieldChange('stationNumber', e.target.value)}
                className={`${inputBaseClass} font-bold font-mono text-[12px]`}
                title="تعديل رقم المحطة مباشرة"
              />
            </td>

            {/* Station Number Label */}
            <td className={`font-bold text-gray-800 bg-white`}>
              رقم محطة
            </td>
          </tr>

          {/* Row 3 */}
          <tr className="h-7 text-center">
            {/* Northing Value */}
            <td className={`border-l ${borderOrange} font-mono font-medium text-gray-800 text-[11px] p-0`}>
              <input
                type="text"
                value={workOrder.northing || '0000000'}
                onChange={(e) => handleFieldChange('northing', e.target.value)}
                className={`${inputBaseClass} font-mono text-[11px]`}
                title="تعديل إحداثيات الشماليات مباشرة"
              />
            </td>

            {/* Northing Label */}
            <td className={`border-l ${borderOrange} font-bold text-gray-800 bg-white`}>
              شماليات
            </td>

            {/* Tile Length Value with inline editing */}
            <td className={`border-l ${borderOrange} font-medium text-gray-900 font-mono p-0 relative`}>
              <input
                type="text"
                value={workOrder.tileLength || '0.00M'}
                onChange={(e) => handleFieldChange('tileLength', e.target.value)}
                className={`${inputBaseClass} font-mono text-emerald-700 font-bold`}
                title="تعديل طول البلاط مباشرة"
              />
            </td>

            {/* Tile Label */}
            <td className={`border-l ${borderOrange} font-bold text-gray-800 bg-white`}>
              بلاط {'{T}'}
            </td>

            {/* District Value */}
            <td className={`border-l ${borderOrange} font-bold text-gray-900 p-0`}>
              <input
                type="text"
                value={workOrder.district || 'الحرازات'}
                onChange={(e) => handleFieldChange('district', e.target.value)}
                className={`${inputBaseClass} font-bold`}
                title="تعديل اسم المنطقة مباشرة"
              />
            </td>

            {/* District Label */}
            <td className={`font-bold text-gray-800 bg-white`}>
              المنطقه
            </td>
          </tr>
        </tbody>
      </table>

      {/* Breakdown Row: Welds, Cables, Station, Lugs, Terminations, Date, Temp Cable */}
      <table className="w-full border-collapse text-center">
        <thead>
          {/* Main Category Header Row */}
          <tr className={`h-6 border-b ${borderOrange}`}>
            {/* لحام (3 sub-columns) */}
            <th colSpan={3} className={`border-l ${borderOrange} font-bold text-gray-800`}>
              لحام
            </th>

            {/* كيبل (4 sub-columns) */}
            <th colSpan={4} className={`border-l ${borderOrange} font-bold text-gray-800`}>
              كيبل
            </th>

            {/* محطة */}
            <th className={`border-l ${borderOrange} font-bold text-gray-800 w-[4.5%]`}>
              محطة
            </th>

            {/* لقز (4 sub-columns) */}
            <th colSpan={4} className={`border-l ${borderOrange} font-bold text-gray-800`}>
              لقز
            </th>

            {/* نهاية (4 sub-columns) */}
            <th colSpan={4} className={`border-l ${borderOrange} font-bold text-gray-800`}>
              نهاية
            </th>

            {/* تاريخ تسليم Value & Label Container (ColSpan 2) */}
            <th colSpan={2} className="p-0 border-collapse">
              <div className="flex h-full items-center">
                <div className={`w-1/2 border-l ${borderOrange} font-mono font-medium text-gray-900 text-[10px] p-0`}>
                  <input
                    type="text"
                    value={workOrder.deliveryDate || '30/5/2026'}
                    onChange={(e) => handleFieldChange('deliveryDate', e.target.value)}
                    className={`${inputBaseClass} font-mono text-[10px]`}
                    title="تعديل تاريخ التسليم مباشرة"
                  />
                </div>
                <span className="w-1/2 font-bold text-gray-800 text-[10px]">
                  تاريخ تسليم
                </span>
              </div>
            </th>
          </tr>

          {/* Sub-header sizes row */}
          <tr className={`h-6 border-b ${borderOrange} text-[10px] text-gray-800 font-mono font-bold`}>
            {/* لحام: 500, 300, 70 */}
            <th className={`border-l ${borderOrange} w-[4.2%]`}>500</th>
            <th className={`border-l ${borderOrange} w-[4.2%]`}>300</th>
            <th className={`border-l ${borderOrange} w-[4.2%]`}>70</th>

            {/* كيبل: 500, 300, 185, 70 */}
            <th className={`border-l ${borderOrange} w-[4.2%]`}>500</th>
            <th className={`border-l ${borderOrange} w-[4.2%]`}>300</th>
            <th className={`border-l ${borderOrange} w-[4.2%]`}>185</th>
            <th className={`border-l ${borderOrange} w-[4.2%]`}>70</th>

            {/* محطة */}
            <th className={`border-l ${borderOrange} w-[4.5%]`}>محطة</th>

            {/* لقز: 500, 300, 185, 70 */}
            <th className={`border-l ${borderOrange} w-[4.2%]`}>500</th>
            <th className={`border-l ${borderOrange} w-[4.2%]`}>300</th>
            <th className={`border-l ${borderOrange} w-[4.2%]`}>185</th>
            <th className={`border-l ${borderOrange} w-[4.2%]`}>70</th>

            {/* نهاية: 500, 300, 185, 70 */}
            <th className={`border-l ${borderOrange} w-[4.2%]`}>500</th>
            <th className={`border-l ${borderOrange} w-[4.2%]`}>300</th>
            <th className={`border-l ${borderOrange} w-[4.2%]`}>185</th>
            <th className={`border-l ${borderOrange} w-[4.2%]`}>70</th>

            {/* كيبل مؤقت Value & Label */}
            <th colSpan={2} className="p-0 border-collapse">
              <div className="flex h-full items-center">
                <div className={`w-1/2 border-l ${borderOrange} font-mono font-medium text-gray-900 text-[10px] p-0`}>
                  <input
                    type="text"
                    value={workOrder.tempCable || '0000'}
                    onChange={(e) => handleFieldChange('tempCable', e.target.value)}
                    className={`${inputBaseClass} font-mono text-[10px]`}
                    title="تعديل كيبل مؤقت مباشرة"
                  />
                </div>
                <span className="w-1/2 font-bold text-gray-800 text-[10px] font-['Cairo']">
                  كيبل مؤقت
                </span>
              </div>
            </th>
          </tr>
        </thead>

        {/* Quantities Values Row */}
        <tbody>
          <tr className="h-6 font-mono font-bold text-[11px] text-gray-900">
            {/* لحام values */}
            <td className={`border-l ${borderOrange} p-0`}>
              <input
                type="text"
                value={workOrder.welds.w500}
                onChange={(e) => handleNestedChange('welds', 'w500', e.target.value)}
                className={inputBaseClass}
              />
            </td>
            <td className={`border-l ${borderOrange} p-0`}>
              <input
                type="text"
                value={workOrder.welds.w300}
                onChange={(e) => handleNestedChange('welds', 'w300', e.target.value)}
                className={inputBaseClass}
              />
            </td>
            <td className={`border-l ${borderOrange} p-0`}>
              <input
                type="text"
                value={workOrder.welds.w70}
                onChange={(e) => handleNestedChange('welds', 'w70', e.target.value)}
                className={inputBaseClass}
              />
            </td>

            {/* كيبل values */}
            <td className={`border-l ${borderOrange} p-0`}>
              <input
                type="text"
                value={workOrder.cables.c500}
                onChange={(e) => handleNestedChange('cables', 'c500', e.target.value)}
                className={inputBaseClass}
              />
            </td>
            <td className={`border-l ${borderOrange} p-0`}>
              <input
                type="text"
                value={workOrder.cables.c300}
                onChange={(e) => handleNestedChange('cables', 'c300', e.target.value)}
                className={inputBaseClass}
              />
            </td>
            <td className={`border-l ${borderOrange} p-0`}>
              <input
                type="text"
                value={workOrder.cables.c185}
                onChange={(e) => handleNestedChange('cables', 'c185', e.target.value)}
                className={inputBaseClass}
              />
            </td>
            <td className={`border-l ${borderOrange} p-0`}>
              <input
                type="text"
                value={workOrder.cables.c70}
                onChange={(e) => handleNestedChange('cables', 'c70', e.target.value)}
                className={inputBaseClass}
              />
            </td>

            {/* محطة value */}
            <td className={`border-l ${borderOrange} p-0`}>
              <input
                type="text"
                value={workOrder.stationCount}
                onChange={(e) => handleFieldChange('stationCount', e.target.value)}
                className={inputBaseClass}
              />
            </td>

            {/* لقز values */}
            <td className={`border-l ${borderOrange} p-0`}>
              <input
                type="text"
                value={workOrder.lugs.l500}
                onChange={(e) => handleNestedChange('lugs', 'l500', e.target.value)}
                className={inputBaseClass}
              />
            </td>
            <td className={`border-l ${borderOrange} p-0`}>
              <input
                type="text"
                value={workOrder.lugs.l300}
                onChange={(e) => handleNestedChange('lugs', 'l300', e.target.value)}
                className={inputBaseClass}
              />
            </td>
            <td className={`border-l ${borderOrange} p-0`}>
              <input
                type="text"
                value={workOrder.lugs.l185}
                onChange={(e) => handleNestedChange('lugs', 'l185', e.target.value)}
                className={inputBaseClass}
              />
            </td>
            <td className={`border-l ${borderOrange} p-0`}>
              <input
                type="text"
                value={workOrder.lugs.l70}
                onChange={(e) => handleNestedChange('lugs', 'l70', e.target.value)}
                className={inputBaseClass}
              />
            </td>

            {/* نهاية values */}
            <td className={`border-l ${borderOrange} p-0`}>
              <input
                type="text"
                value={workOrder.terminations.t500}
                onChange={(e) => handleNestedChange('terminations', 't500', e.target.value)}
                className={inputBaseClass}
              />
            </td>
            <td className={`border-l ${borderOrange} p-0`}>
              <input
                type="text"
                value={workOrder.terminations.t300}
                onChange={(e) => handleNestedChange('terminations', 't300', e.target.value)}
                className={inputBaseClass}
              />
            </td>
            <td className={`border-l ${borderOrange} p-0`}>
              <input
                type="text"
                value={workOrder.terminations.t185}
                onChange={(e) => handleNestedChange('terminations', 't185', e.target.value)}
                className={inputBaseClass}
              />
            </td>
            <td className={`border-l ${borderOrange} p-0`}>
              <input
                type="text"
                value={workOrder.terminations.t70}
                onChange={(e) => handleNestedChange('terminations', 't70', e.target.value)}
                className={inputBaseClass}
              />
            </td>

            {/* Empty balance cells matching the template */}
            <td className={`border-l ${borderOrange} w-[10%]`}></td>
            <td className="w-[10%]"></td>
          </tr>
        </tbody>
      </table>
    </div>
  );
};
